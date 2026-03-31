import React, { Fragment } from "react";
import { useModal } from "@/hooks/useModal";
import { Dialog, Transition } from "@headlessui/react";
import { api } from "@/utils/api";
import { authUser } from "@/store/auth";
import { useLocation } from "wouter-preact";

const AccountDropdown: React.FC = () => {
  const { modal, setModal } = useModal();
  const [, navigate] = useLocation();

  async function handleSignOut() {
    setModal("None");
    await api("POST", "/auth/logout");
    authUser.value = null;
    navigate("/signin");
  }

  return (
    <Transition.Root show={modal === "Account Dropdown"} as={Fragment}>
      <Dialog as="div" className="relative z-10" onClose={() => setModal("None")}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 transition-opacity" />
        </Transition.Child>

        <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
          <div className="flex min-h-full justify-center text-center items-center p-0 relative">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 translate-y-4 translate-y-0 scale-95"
              enterTo="opacity-100 translate-y-0 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 translate-y-0 scale-100"
              leaveTo="opacity-0 translate-y-4 translate-y-0 scale-95"
            >
              <Dialog.Panel className="absolute top-[62px] right-[8px] border-2 border-black bg-white flex flex-col overflow-hidden shadow-none transition-all">
                <button
                  className="w-44 text-left px-4 py-3 font-mono text-xs font-bold tracking-widest hover:bg-orange-50 border-b border-black transition-colors outline-none"
                  onClick={() => setModal("Skin")}
                >
                  CHANGE CHARACTER
                </button>
                <button
                  className="w-44 text-left px-4 py-3 font-mono text-xs font-bold tracking-widest hover:bg-red-500 hover:text-white transition-colors outline-none"
                  onClick={handleSignOut}
                >
                  SIGN OUT
                </button>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
};

export default AccountDropdown;
