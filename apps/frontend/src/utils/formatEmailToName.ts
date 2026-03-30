export function formatEmailToName(email: string): string {
  if (typeof email !== "string") return "";
  return email.split("@")[0];
}
