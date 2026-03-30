import { useEffect, useState } from "react";
import { useLocation } from "wouter-preact";
import { authUser, authLoading } from "@/store/auth";
import { api } from "@/utils/api";
import { Navbar } from "@/components/Navbar/Navbar";
import RealmsMenu from "./RealmsMenu/RealmsMenu";

type Realm = { id: string; name: string; shareId: string; shared?: boolean };

export function AppPage() {
  const [, navigate] = useLocation();
  const [realms, setRealms] = useState<Realm[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading.value) return;
    if (!authUser.value) {
      navigate("/signin");
      return;
    }
    async function load() {
      const { data } = await api<Realm[]>("GET", "/realms");
      setRealms(data ?? []);
      setLoading(false);
    }
    void load();
  }, [authLoading.value, authUser.value]);

  if (loading || authLoading.value)
    return (
      <div className="w-full h-screen grid place-items-center">
        <p>Loading...</p>
      </div>
    );
  return (
    <div>
      <Navbar />
      <h1 className="text-3xl pl-4 sm:pl-8 pt-8">Your Spaces</h1>
      <RealmsMenu realms={realms} />
    </div>
  );
}
