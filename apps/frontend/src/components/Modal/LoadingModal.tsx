import React from "react";
import Modal from "./Modal";
import { useModal } from "@/hooks/useModal";
import LoadingSpinner from "@/components/LoadingSpinner";

const LoadingModal: React.FC = () => {
  const { modal, loadingText } = useModal();

  return (
    <Modal open={modal === "Loading"} className="!border-none !bg-transparent">
      <div className="flex flex-col items-center gap-4">
        <div className="border-4 border-white p-6 bg-black">
          <LoadingSpinner />
        </div>
        <p className="font-mono text-xs tracking-widest text-white font-bold bg-black border-2 border-white px-4 py-2">
          {loadingText?.toUpperCase() ?? "LOADING..."}
        </p>
      </div>
    </Modal>
  );
};

export default LoadingModal;
