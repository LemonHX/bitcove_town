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
      <div className="flex flex-col items-center p-4 w-[400px] gap-4">
        <h1 className="text-2xl">Create a Space</h1>
        <BasicInput
          label="Space Name"
          className="w-[280px]"
          value={realmName}
          onChange={onChange}
          maxLength={32}
        />
        <div className="flex items-center gap-2 w-[280px]">
          <input
            type="checkbox"
            id="useDefaultMap"
            checked={useDefaultMap}
            onChange={(e) => setUseDefaultMap(e.currentTarget.checked)}
          />
          <label htmlFor="useDefaultMap">Use starter map</label>
        </div>
        <BasicButton
          disabled={realmName.length <= 0 || loading}
          onClick={createRealm}
          className="text-lg"
        >
          Create
        </BasicButton>
      </div>
    </Modal>
  );
};

export default CreateRealmModal;
