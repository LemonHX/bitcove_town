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
      <div className="w-full h-screen grid place-items-center bg-white">
        <p className="font-mono text-sm tracking-widest">LOADING...</p>
      </div>
    );
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <div className="px-6 sm:px-10 pt-10">
        <div className="flex items-end gap-4 mb-2">
          <h1 className="text-4xl font-bold tracking-tight font-mono">YOUR SPACES</h1>
          <div className="w-4 h-4 bg-orange-600 border-2 border-black mb-1"></div>
        </div>
        <div className="w-32 h-1 bg-black mb-8"></div>
      </div>
      <RealmsMenu realms={realms} />
    </div>
  );
}
