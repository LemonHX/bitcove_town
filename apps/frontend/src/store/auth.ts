import { signal } from "@preact/signals";
import { api } from "@/utils/api";

export type AuthUser = {
  userId: string;
  email: string;
  username: string;
  skin: string;
};

export const authUser = signal<AuthUser | null>(null);
export const authLoading = signal(true);

export async function initAuth() {
  const { data } = await api<AuthUser>("GET", "/auth/me");
  authUser.value = data;
  authLoading.value = false;
}
