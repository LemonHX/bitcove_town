import React, { useEffect } from "react";
import { TShirt } from "@phosphor-icons/react";
import { useModal } from "@/hooks/useModal";
import { signal } from "@bitcove/game-engine";
import { ArrowLeftEndOnRectangleIcon } from "@heroicons/react/24/outline";
import { Link } from "wouter-preact";
import MicAndCameraButtons from "@/components/VideoChat/MicAndCameraButtons";
import { useVideoChat } from "@/hooks/useVideoChat";
import AnimatedCharacter from "./SkinMenu/AnimatedCharacter";
import { videoChat } from "@/utils/video-chat/video-chat";

type PlayNavbarProps = {
  username: string;
  skin: string;
};

const PlayNavbar: React.FC<PlayNavbarProps> = ({ username, skin }) => {
  const { setModal } = useModal();
  const { isCameraMuted } = useVideoChat();

  function onClickSkinButton() {
    setModal("Skin");
    signal.emit("requestSkin");
  }

  useEffect(() => {
    videoChat.playVideoTrackAtElementId("local-video");
  }, []);

  return (
    <div className="bg-black border-t-2 border-white/20 w-full h-14 absolute bottom-0 flex flex-row items-center px-3 gap-3 select-none">
      {/* Back button */}
      <Link
        href="/app"
        className="h-10 w-10 grid place-items-center border-2 border-white/30 hover:border-white hover:bg-white/10 transition-colors outline-none"
        title="Back to spaces"
      >
        <ArrowLeftEndOnRectangleIcon className="h-5 w-5 text-white" />
      </Link>

      {/* User card */}
      <div className="h-10 w-[180px] border-2 border-white/30 overflow-hidden flex flex-row">
        <div className="w-[40px] h-full border-r border-white/20 relative grid place-items-center bg-white/5">
          <AnimatedCharacter
            src={"/sprites/characters/Character_" + skin + ".png"}
            noAnimation
            className="w-7 h-7 absolute bottom-0"
          />
          <div
            id="local-video"
            className={`w-full h-full absolute ${!isCameraMuted ? "block" : "hidden"}`}
          ></div>
        </div>
        <div className="flex flex-col justify-center px-2">
          <p className="text-white font-mono text-xs font-bold tracking-widest truncate">
            {username.toUpperCase()}
          </p>
          <p className="text-white/40 font-mono text-[10px]">ONLINE</p>
        </div>
      </div>

      {/* Mic/Cam */}
      <MicAndCameraButtons />

      {/* Skin button */}
      <button
        className="ml-auto h-10 w-10 grid place-items-center border-2 border-white/30 hover:border-white hover:bg-white/10 transition-colors outline-none"
        onClick={onClickSkinButton}
        title="Change character"
      >
        <TShirt className="h-5 w-5 text-white" />
      </button>
    </div>
  );
};

export default PlayNavbar;
