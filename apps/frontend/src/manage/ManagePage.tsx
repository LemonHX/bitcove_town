import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter-preact";
import { authUser, authLoading } from "@/store/auth";
import { api } from "@/utils/api";
import ManageChild from "./ManageChild";
import NotFound from "@/pages/NotFound";
import { Navbar } from "@/components/Navbar/Navbar";

export function ManagePage() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const [realm, setRealm] = useState<any>(null);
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
        setRealm(data);
      }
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
  if (error || !realm) return <NotFound />;
  return (
    <div>
      <Navbar />
      <ManageChild
        realmId={realm.id}
        startingShareId={realm.shareId}
        startingOnlyOwner={realm.onlyOwner}
        startingName={realm.name}
      />
    </div>
  );
}
