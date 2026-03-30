import { createMiddleware } from "hono/factory";
import { getCookie } from "hono/cookie";
import { verifyToken } from "../lib/jwt";
import type { Env } from "../db/index";

type Variables = {
  userId: string;
  userEmail: string;
};

export const authMiddleware = createMiddleware<{ Bindings: Env; Variables: Variables }>(
  async (c, next) => {
    const token = getCookie(c, "access_token");
    if (!token) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const payload = await verifyToken(token, c.env.JWT_SECRET).catch(() => null);
    if (!payload || payload.type !== "access") {
      return c.json({ error: "Unauthorized" }, 401);
    }

    c.set("userId", payload.sub as string);
    c.set("userEmail", payload.email as string);
    await next();
  },
);
