import React from "react";
import Modal from "./Modal";
import { useModal } from "@/hooks/useModal";

const FailedToConnectModal: React.FC = () => {
  const { errorModal, failedConnectionMessage } = useModal();

  const onRetry = () => {
    window.location.reload();
  };

  return (
    <Modal open={errorModal === "Failed To Connect"}>
      <div className="bg-black border-4 border-red-500">
        <div className="bg-red-500 px-4 py-2 flex items-center gap-2">
          <div className="w-3 h-3 bg-white border border-red-300"></div>
          <span className="text-white font-mono text-xs font-bold tracking-widest">
            CONNECTION_ERROR
          </span>
        </div>
        <div className="p-6 flex flex-col gap-4">
          <p className="font-mono text-sm text-white font-bold">FAILED TO CONNECT TO SERVER.</p>
          {failedConnectionMessage && (
            <p className="font-mono text-xs text-red-400 border border-red-500/40 bg-red-500/10 px-3 py-2">
              {failedConnectionMessage}
            </p>
          )}
          <button
            className="border-2 border-white text-white font-bold font-mono text-xs tracking-widest px-6 py-3 hover:bg-white hover:text-black transition-colors outline-none w-full"
            onClick={onRetry}
          >
            [ RETRY ]
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default FailedToConnectModal;
