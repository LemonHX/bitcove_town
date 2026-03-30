import { sign, verify } from "hono/jwt";

export interface AccessPayload {
  sub: string;
  email: string;
  type: "access";
  exp: number;
}

export interface RefreshPayload {
  sub: string;
  email: string;
  type: "refresh";
  exp: number;
}

export async function signAccessToken(
  userId: string,
  email: string,
  secret: string,
): Promise<string> {
  return sign(
    { sub: userId, email, type: "access", exp: Math.floor(Date.now() / 1000) + 60 * 15 },
    secret,
  );
}

export async function signRefreshToken(
  userId: string,
  email: string,
  secret: string,
): Promise<string> {
  return sign(
    { sub: userId, email, type: "refresh", exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7 },
    secret,
  );
}

export async function verifyToken(
  token: string,
  secret: string,
): Promise<AccessPayload | RefreshPayload | null> {
  try {
    return (await verify(token, secret, "HS256")) as unknown as AccessPayload | RefreshPayload;
  } catch {
    return null;
  }
}
