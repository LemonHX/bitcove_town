import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter-preact";
import { authUser, authLoading } from "@/store/auth";
import { api } from "@/utils/api";
import Editor from "./Editor";
import NotFound from "@/pages/NotFound";
import { RealmData } from "@bitcove/game-engine";

export function EditorPage() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const [realmData, setRealmData] = useState<RealmData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading.value) return;
    if (!authUser.value) {
      navigate("/signin");
      return;
    }
    async function load() {
      const { data, error } = await api<any>("GET", `/realms/${id}`);
      if (error || !data) {
        setError(error ?? "Not found");
      } else {
        setRealmData(JSON.parse(data.mapData) as RealmData);
      }
      setLoading(false);
    }
    void load();
  }, [authLoading.value, authUser.value]);

  if (loading || authLoading.value)
    return (
      <div className="dark-gradient w-full h-screen grid place-items-center">
        <p>Loading...</p>
      </div>
    );
  if (error || !realmData) return <NotFound />;
  return <Editor realmData={realmData} />;
}
