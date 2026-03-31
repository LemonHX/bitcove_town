import React, { useState } from "react";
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
      <div className="flex flex-col p-4 gap-2 sm:hidden pb-24">
        {realms.length === 0 && (
          <div className="border-2 border-black p-6">
            <p className="font-mono text-sm text-center">
              NO SPACES FOUND. Create one on desktop to get started!
            </p>
          </div>
        )}
        {realms.map((realm) => {
          function selectRealm() {
            setSelectedRealm(realm);
          }
          return (
            <button
              key={realm.id}
              className={`w-full h-14 border-2 font-mono font-bold text-left px-4 transition-colors ${
                selectedRealm?.id === realm.id
                  ? "border-orange-600 bg-orange-50 text-orange-700"
                  : "border-black bg-white hover:bg-gray-50"
              }`}
              onClick={selectRealm}
            >
              {realm.name.toUpperCase()}
            </button>
          );
        })}
        <div className="fixed bottom-0 left-0 w-full bg-black border-t-4 border-black p-3">
          <button
            className="w-full bg-orange-600 border-2 border-white text-white font-bold font-mono py-3 tracking-widest disabled:opacity-40 disabled:cursor-not-allowed hover:bg-orange-700 transition-colors"
            disabled={selectedRealm === null}
            onClick={() => navigate(getLink())}
          >
            [ JOIN SPACE ]
          </button>
        </div>
      </div>

      {/* Desktop View */}
      <div className="w-full px-6 sm:px-10 pb-10 hidden sm:block">
        {realms.length === 0 && (
          <div className="border-2 border-black p-8">
            <p className="font-mono text-sm">NO SPACES YET. Create a space to get started!</p>
          </div>
        )}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6 w-full">
          {realms.map((realm) => (
            <DesktopRealmItem
              key={realm.id}
              name={realm.name}
              id={realm.id}
              shareId={realm.shareId}
              shared={realm.shared}
            />
          ))}
        </div>
      </div>
    </>
  );
};

export default RealmsMenu;
