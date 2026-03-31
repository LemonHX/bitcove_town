import React from "react";
import { useModal } from "@/hooks/useModal";
import { authUser } from "@/store/auth";
import { PlusCircleIcon } from "@heroicons/react/24/outline";
import ThemeSwitcher from "@/components/ThemeSwitcher";

export const Navbar: React.FC = () => {
  const { setModal } = useModal();
  const user = authUser.value;

  if (!user) return null;

  return (
    <div className="h-14">
      <div className="w-full fixed bg-black border-b-4 border-black flex flex-row items-center px-6 h-14 justify-end sm:justify-between z-10">
        <button
          onClick={() => setModal("Create Realm")}
          className="hidden sm:flex flex-row items-center gap-2 bg-orange-600 border-2 border-white text-white font-bold font-mono text-xs tracking-widest px-4 py-2 hover:bg-orange-700 transition-colors"
        >
          <PlusCircleIcon className="h-4" /> NEW SPACE
        </button>
        <div className="flex flex-row items-center gap-2">
          <ThemeSwitcher />
          <div
            className="flex flex-row items-center gap-3 border-2 border-white hover:border-orange-600 cursor-pointer py-1 px-3 select-none transition-colors"
            onClick={() => setModal("Account Dropdown")}
          >
            <p className="text-white font-mono text-sm font-bold tracking-widest">
              {user.username.toUpperCase()}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
