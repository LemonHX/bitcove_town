import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { setCookie, deleteCookie, getCookie } from "hono/cookie";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { createDb, type Env } from "../db/index";
import { users, profiles } from "../db/schema";
import { hashPassword, verifyPassword } from "../lib/password";
import { signAccessToken, signRefreshToken, verifyToken } from "../lib/jwt";
import { authMiddleware } from "../middleware/auth";

const app = new Hono<{ Bindings: Env }>();

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  username: z
    .string()
    .min(2)
    .max(32)
    .regex(/^[a-zA-Z0-9_-]+$/),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

function setAuthCookies(c: any, accessToken: string, refreshToken: string) {
  const isProd = c.env.ENVIRONMENT === "production";
  setCookie(c, "access_token", accessToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: "Strict",
    maxAge: 15 * 60,
    path: "/",
  });
  setCookie(c, "refresh_token", refreshToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: "Strict",
    maxAge: 7 * 24 * 60 * 60,
    path: "/auth/refresh",
  });
}

app.post("/register", zValidator("json", registerSchema), async (c) => {
  const { email, password, username } = c.req.valid("json");
  const db = createDb(c.env);

  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);
  if (existing.length > 0) {
    return c.json({ error: "Email already registered" }, 409);
  }

  const passwordHash = await hashPassword(password);
  const userId = crypto.randomUUID();

  await db.insert(users).values({ id: userId, email, passwordHash });
  await db.insert(profiles).values({ userId, username, skin: "009" });

  const [accessToken, refreshToken] = await Promise.all([
    signAccessToken(userId, email, c.env.JWT_SECRET),
    signRefreshToken(userId, email, c.env.JWT_SECRET),
  ]);

  setAuthCookies(c, accessToken, refreshToken);
  return c.json({ userId, email, username }, 201);
});

app.post("/login", zValidator("json", loginSchema), async (c) => {
  const { email, password } = c.req.valid("json");
  const db = createDb(c.env);

  const [user] = await db
    .select({ id: users.id, email: users.email, passwordHash: users.passwordHash })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (!user) {
    return c.json({ error: "Invalid credentials" }, 401);
  }

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    return c.json({ error: "Invalid credentials" }, 401);
  }

  const [profile] = await db
    .select({ username: profiles.username, skin: profiles.skin })
    .from(profiles)
    .where(eq(profiles.userId, user.id))
    .limit(1);

  const [accessToken, refreshToken] = await Promise.all([
    signAccessToken(user.id, user.email, c.env.JWT_SECRET),
    signRefreshToken(user.id, user.email, c.env.JWT_SECRET),
  ]);

  setAuthCookies(c, accessToken, refreshToken);
  return c.json({ userId: user.id, email: user.email, username: profile?.username ?? null });
});

app.post("/refresh", async (c) => {
  const token = getCookie(c, "refresh_token");
  if (!token) return c.json({ error: "Missing refresh token" }, 401);

  const payload = await verifyToken(token, c.env.JWT_SECRET).catch(() => null);
  if (!payload || payload.type !== "refresh") {
    return c.json({ error: "Invalid refresh token" }, 401);
  }

  const userId = payload.sub as string;
  const db = createDb(c.env);
  const [user] = await db
    .select({ id: users.id, email: users.email })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!user) return c.json({ error: "User not found" }, 401);

  const accessToken = await signAccessToken(user.id, user.email, c.env.JWT_SECRET);
  const isProd = c.env.ENVIRONMENT === "production";
  setCookie(c, "access_token", accessToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: "Strict",
    maxAge: 15 * 60,
    path: "/",
  });

  return c.json({ ok: true });
});

app.post("/logout", (c) => {
  deleteCookie(c, "access_token", { path: "/" });
  deleteCookie(c, "refresh_token", { path: "/auth/refresh" });
  return c.json({ ok: true });
});

app.get("/me", authMiddleware, async (c) => {
  const db = createDb(c.env);
  const userId = c.get("userId");
  const [profile] = await db
    .select({ username: profiles.username, skin: profiles.skin })
    .from(profiles)
    .where(eq(profiles.userId, userId))
    .limit(1);
  return c.json({
    userId,
    email: c.get("userEmail"),
    username: profile?.username ?? null,
    skin: profile?.skin ?? "009",
  });
});

app.patch("/me/skin", authMiddleware, async (c) => {
  const body = await c.req.json<{ skin: string }>();
  if (!body.skin) return c.json({ error: "Missing skin" }, 400);
  const db = createDb(c.env);
  await db
    .update(profiles)
    .set({ skin: body.skin })
    .where(eq(profiles.userId, c.get("userId")));
  return c.json({ ok: true });
});

export default app;
