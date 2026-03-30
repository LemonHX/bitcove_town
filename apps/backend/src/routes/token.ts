import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { RtcTokenBuilder, RtcRole } from "agora-token";
import { buildRtmToken } from "../lib/rtm";
import { authMiddleware } from "../middleware/auth";
import type { Env } from "../db/index";

type Variables = { userId: string; userEmail: string };

const app = new Hono<{ Bindings: Env; Variables: Variables }>();
app.use("*", authMiddleware);

const rtmSchema = z.object({
  userId: z.string().min(1).max(64),
});

const rtcSchema = z.object({
  channelName: z.string().min(1).max(128),
  uid: z.number().int().nonnegative(),
});

// POST /token/rtm — Agora RTM 2.x token
app.post("/rtm", zValidator("json", rtmSchema), (c) => {
  const { userId } = c.req.valid("json");

  // Only allow users to get a token for their own userId
  if (userId !== c.get("userId")) {
    return c.json({ error: "Forbidden" }, 403);
  }

  const token = buildRtmToken(c.env.AGORA_APP_ID, c.env.AGORA_APP_CERTIFICATE, userId, 3600);

  return c.json({ token });
});

// POST /token/rtc — Agora RTC token (for voice/video)
app.post("/rtc", zValidator("json", rtcSchema), (c) => {
  const { channelName, uid } = c.req.valid("json");
  const expireTs = Math.floor(Date.now() / 1000) + 3600;

  const token = RtcTokenBuilder.buildTokenWithUid(
    c.env.AGORA_APP_ID,
    c.env.AGORA_APP_CERTIFICATE,
    channelName,
    uid,
    RtcRole.PUBLISHER,
    expireTs,
    expireTs,
  );

  return c.json({ token });
});

export default app;
