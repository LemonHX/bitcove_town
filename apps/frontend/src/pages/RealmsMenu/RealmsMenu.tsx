import React, { useState } from "react";
import BasicButton from "@/components/BasicButton";
import DesktopRealmItem from "./DesktopRealmItem";
import { useLocation } from "wouter-preact";

type Realm = {
  id: string;
  name: string;
  shareId: string;
  shared?: boolean;
};

type RealmsMenuProps = {
  realms: Realm[];
};

const RealmsMenu: React.FC<RealmsMenuProps> = ({ realms }) => {
  const [selectedRealm, setSelectedRealm] = useState<Realm | null>(null);
  const [, navigate] = useLocation();

  function getLink() {
    if (selectedRealm?.shareId) {
      return `/play/${selectedRealm.id}?shareId=${selectedRealm.shareId}`;
    } else {
      return `/play/${selectedRealm?.id}`;
    }
  }

  return (
    <>
      {/* Mobile View */}
      <div className="flex flex-col items-center p-4 gap-2 sm:hidden">
        {realms.length === 0 && (
          <p className="text-center">
            You have no spaces you can join. Create one on desktop to get started!
          </p>
        )}
        {realms.map((realm) => {
          function selectRealm() {
            setSelectedRealm(realm);
          }

          return (
            <BasicButton
              key={realm.id}
              className={`w-full h-12 border-4 border-transparent flex flex-row items-center justify-between ${selectedRealm?.id === realm.id ? "border-white" : ""}`}
              onClick={selectRealm}
            >
              <p className="text-button text-xl text-left">{realm.name}</p>
            </BasicButton>
          );
        })}
        <div className="fixed bottom-0 w-full bg-primary grid place-items-center p-2">
          <BasicButton
            className="w-[90%] text-xl px-0 py-0"
            disabled={selectedRealm === null}
            onClick={() => navigate(getLink())}
          >
            Join Space
          </BasicButton>
        </div>
      </div>

      {/* Desktop View */}
      <div className="flex-col items-center w-full p-8 hidden sm:flex">
        {realms.length === 0 && (
          <p className="text-center">
            You have no spaces you can join. Create a space to get started!
          </p>
        )}
        <div className="hidden sm:grid grid-cols-2 md:grid-cols-3 gap-8 w-full">
          {realms.map((realm) => {
            return (
              <DesktopRealmItem
                key={realm.id}
                name={realm.name}
                id={realm.id}
                shareId={realm.shareId}
                shared={realm.shared}
              />
            );
          })}
        </div>
      </div>
    </>
  );
};

export default RealmsMenu;
