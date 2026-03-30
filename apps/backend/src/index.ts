import { Hono } from "hono";
import { cors } from "hono/cors";
import type { Env } from "./db/index";
import authRoutes from "./routes/auth";
import realmsRoutes from "./routes/realms";
import tokenRoutes from "./routes/token";

const requiredEnvKeys: (keyof Env)[] = [
  "DATABASE_URL",
  "JWT_SECRET",
  "AGORA_APP_ID",
  "AGORA_APP_CERTIFICATE",
  "FRONTEND_URL",
];

const app = new Hono<{ Bindings: Env }>();

app.use("*", (c, next) => {
  const missing = requiredEnvKeys.filter((k) => !c.env[k]);
  if (missing.length > 0) {
    throw new Error(`Missing required env vars: ${missing.join(", ")}`);
  }
  return cors({
    origin: c.env.FRONTEND_URL,
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type"],
    credentials: true,
  })(c, next);
});

app.route("/auth", authRoutes);
app.route("/realms", realmsRoutes);
app.route("/token", tokenRoutes);

app.get("/health", (c) => c.json({ ok: true }));

export default app;
