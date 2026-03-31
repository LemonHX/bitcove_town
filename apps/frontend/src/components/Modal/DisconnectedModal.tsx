import React from "react";
import Modal from "./Modal";
import { useModal } from "@/hooks/useModal";
import { Link } from "wouter-preact";

const DisconnectedModal: React.FC = () => {
  const { errorModal, disconnectedMessage } = useModal();

  return (
    <Modal open={errorModal === "Disconnected"}>
      <div className="bg-black border-4 border-yellow-500">
        <div className="bg-yellow-500 px-4 py-2 flex items-center gap-2">
          <div className="w-3 h-3 bg-black border border-yellow-300"></div>
          <span className="text-black font-mono text-xs font-bold tracking-widest">
            DISCONNECTED
          </span>
        </div>
        <div className="p-6 flex flex-col gap-4">
          <p className="font-mono text-sm text-white font-bold">YOU HAVE BEEN DISCONNECTED.</p>
          {disconnectedMessage && (
            <p className="font-mono text-xs text-yellow-300 border border-yellow-500/40 bg-yellow-500/10 px-3 py-2">
              {disconnectedMessage}
            </p>
          )}
          <Link href="/app">
            <button className="border-2 border-white text-white font-bold font-mono text-xs tracking-widest px-6 py-3 hover:bg-white hover:text-black transition-colors outline-none w-full">
              [ BACK TO HOME ]
            </button>
          </Link>
        </div>
      </div>
    </Modal>
  );
};

export default DisconnectedModal;
