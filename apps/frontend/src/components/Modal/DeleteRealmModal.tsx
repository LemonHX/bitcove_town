import React, { useState, useEffect } from "react";
import Modal from "./Modal";
import { useModal } from "@/hooks/useModal";
import { toast } from "react-toastify";
import BasicInput from "@/components/BasicInput";
import { removeExtraSpaces } from "@/utils/removeExtraSpaces";
import { api } from "@/utils/api";

const DeleteRealmModal: React.FC = () => {
  const { modal, realmToDelete } = useModal();
  const [loading, setLoading] = useState<boolean>(false);
  const [input, setInput] = useState<string>("");

  const onClickDelete = async () => {
    setLoading(true);

    const { error } = await api("DELETE", `/realms/${realmToDelete.id}`);

    if (error) {
      setLoading(false);
      toast.error(error);
      return;
    }

    window.location.reload();
  };

  function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const value = removeExtraSpaces(e.currentTarget.value);
    setInput(value);
  }

  function getDisabled() {
    return input.trim() !== realmToDelete.name.trim();
  }

  useEffect(() => {
    setInput("");
  }, [modal]);

  return (
    <Modal open={modal === "Delete Realm"} closeOnOutsideClick>
      <div className="bg-white border-4 border-black">
        <div className="bg-black px-4 py-3 flex items-center gap-2">
          <div className="w-3 h-3 bg-red-600 border border-red-400"></div>
          <span className="text-white font-mono text-xs font-bold tracking-widest">
            DELETE_SPACE
          </span>
        </div>
        <div className="p-6 flex flex-col gap-4">
          <p className="font-mono text-sm">
            DELETE <span className="font-bold text-red-600">{realmToDelete.name}</span>? THIS CANNOT
            BE UNDONE.
          </p>
          <p className="font-mono text-xs text-gray-600">
            TYPE <span className="font-bold text-black">{realmToDelete.name}</span> TO CONFIRM.
          </p>
          <BasicInput className="w-full" onChange={onChange} value={input} />
          <button
            className={`border-2 border-red-600 bg-red-600 text-white font-bold font-mono text-xs tracking-widest px-4 py-3 hover:bg-red-700 transition-colors outline-none w-full ${
              loading || getDisabled() ? "opacity-40 pointer-events-none" : ""
            }`}
            disabled={getDisabled()}
            onClick={onClickDelete}
          >
            {loading ? "DELETING..." : "[ CONFIRM DELETE ]"}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default DeleteRealmModal;
