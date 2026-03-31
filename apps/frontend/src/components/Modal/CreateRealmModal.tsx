import React, { useState } from "react";
import Modal from "./Modal";
import { useModal } from "@/hooks/useModal";
import BasicButton from "@/components/BasicButton";
import BasicInput from "@/components/BasicInput";
import { toast } from "react-toastify";
import { useLocation } from "wouter-preact";
import { removeExtraSpaces } from "@/utils/removeExtraSpaces";
import { api } from "@/utils/api";
import defaultMap from "@/utils/defaultmap.json";

const emptyMap = {
  spawnpoint: { roomIndex: 0, x: 0, y: 0 },
  rooms: [{ name: "Main Room", tilemap: {} }],
};

const CreateRealmModal: React.FC = () => {
  const { modal, setModal } = useModal();
  const [realmName, setRealmName] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [useDefaultMap, setUseDefaultMap] = useState<boolean>(true);
  const [, navigate] = useLocation();

  async function createRealm() {
    setLoading(true);

    const { data, error } = await api<{ id: string; shareId: string; name: string }>(
      "POST",
      "/realms",
      {
        name: realmName,
        mapData: useDefaultMap ? defaultMap : emptyMap,
      },
    );

    if (error) {
      toast.error(error);
    }

    if (data) {
      setRealmName("");
      setModal("None");
      toast.success("Your space has been created!");
      navigate(`/editor/${data.id}`);
    }

    setLoading(false);
  }

  function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const value = removeExtraSpaces(e.currentTarget.value);
    setRealmName(value);
  }

  return (
    <Modal open={modal === "Create Realm"} closeOnOutsideClick>
      <div className="bg-white border-4 border-black">
        <div className="bg-black px-4 py-3 flex items-center gap-2">
          <div className="w-3 h-3 bg-orange-600 border border-orange-400"></div>
          <span className="text-white font-mono text-xs font-bold tracking-widest">NEW_SPACE</span>
        </div>
        <div className="p-6 flex flex-col gap-4">
          <BasicInput
            label="SPACE NAME"
            className="w-full"
            value={realmName}
            onChange={onChange}
            maxLength={32}
          />
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="useDefaultMap"
              checked={useDefaultMap}
              onChange={(e) => setUseDefaultMap(e.currentTarget.checked)}
              className="w-4 h-4 border-2 border-black accent-orange-600"
            />
            <label htmlFor="useDefaultMap" className="font-mono text-sm font-bold cursor-pointer">
              USE STARTER MAP
            </label>
          </div>
          <BasicButton
            disabled={realmName.length <= 0 || loading}
            onClick={createRealm}
            className="w-full text-sm"
          >
            {loading ? "CREATING..." : "[ CREATE SPACE ]"}
          </BasicButton>
        </div>
      </div>
    </Modal>
  );
};

export default CreateRealmModal;
