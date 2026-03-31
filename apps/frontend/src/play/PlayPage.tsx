import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter-preact";
import { authUser, authLoading } from "@/store/auth";
import { api } from "@/utils/api";
import PlayClient from "./PlayClient";
import { formatEmailToName } from "@/utils/formatEmailToName";
import NotFound from "@/pages/NotFound";
import { RealmData } from "@bitcove/game-engine";

export function PlayPage() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const shareId = new URLSearchParams(window.location.search).get("shareId") ?? "";
  const [realmData, setRealmData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading.value) return;
    if (!authUser.value) {
      navigate(
        "/signin?returnTo=" + encodeURIComponent(window.location.pathname + window.location.search),
      );
      return;
    }
    async function load() {
      const endpoint = shareId ? `/realms/share/${shareId}` : `/realms/${id}`;
      const { data, error } = await api<any>("GET", endpoint);
      if (error || !data) {
        setError(error ?? "Not found");
      } else {
        setRealmData(data);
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
  if (error || !realmData) return <NotFound specialMessage={error ?? undefined} />;

  const user = authUser.value!;
  return (
    <PlayClient
      mapData={JSON.parse(realmData.mapData) as RealmData}
      username={formatEmailToName(user.email)}
      realmId={id!}
      uid={user.userId}
      shareId={shareId}
      initialSkin={user.skin}
      name={realmData.name}
    />
  );
}
