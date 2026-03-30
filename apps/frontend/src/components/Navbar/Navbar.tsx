import React from "react";
import { useModal } from "@/hooks/useModal";
import { authUser } from "@/store/auth";
import { PlusCircleIcon } from "@heroicons/react/24/outline";
import BasicButton from "@/components/BasicButton";

export const Navbar: React.FC = () => {
  const { setModal } = useModal();
  const user = authUser.value;

  if (!user) return null;

  return (
    <div className="h-16">
      <div className="w-full fixed bg-secondary flex flex-row items-center p-2 pl-8 justify-end sm:justify-between z-10">
        <BasicButton
          onClick={() => setModal("Create Realm")}
          className="hidden sm:flex flex-row items-center gap-2 py-[10px]"
        >
          Create Space <PlusCircleIcon className="h-5" />
        </BasicButton>
        <div
          className="flex flex-row items-center gap-4 hover:bg-light-secondary animate-colors rounded-full cursor-pointer py-1 px-1 select-none"
          onClick={() => setModal("Account Dropdown")}
        >
          <p className="text-white">{user.username}</p>
          <img
            alt="avatar"
            src={`https://api.dicebear.com/9.x/adventurer/svg?seed=${user.username}`}
            width={48}
            height={48}
            className="aspect-square rounded-full"
          />
        </div>
      </div>
    </div>
  );
};
