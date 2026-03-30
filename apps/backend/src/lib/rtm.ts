import { RtmTokenBuilder } from "agora-token";

export function buildRtmToken(
  appId: string,
  appCertificate: string,
  userId: string,
  expireSeconds: number = 3600,
): string {
  const expireTs = Math.floor(Date.now() / 1000) + expireSeconds;
  return RtmTokenBuilder.buildToken(appId, appCertificate, userId, expireTs);
}
