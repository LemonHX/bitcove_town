import React from "react";
import AnimatedCharacter from "./SkinMenu/AnimatedCharacter";
import { useVideoChat } from "@/hooks/useVideoChat";
import MicAndCameraButtons from "@/components/VideoChat/MicAndCameraButtons";
import ThemeSwitcher from "@/components/ThemeSwitcher";

type IntroScreenProps = {
  realmName: string;
  skin: string;
  username: string;
  setShowIntroScreen: (show: boolean) => void;
};

const IntroScreen: React.FC<IntroScreenProps> = ({
  realmName,
  skin,
  username,
  setShowIntroScreen,
}) => {
  const src = "/sprites/characters/Character_" + skin + ".png";

  return (
    <main className="w-full h-screen bg-white flex flex-col">
      {/* Top bar */}
      <div className="bg-black border-b-4 border-black px-8 py-4 flex items-center gap-3">
        <div className="w-3 h-3 bg-orange-600 border border-orange-400"></div>
        <span className="text-white font-mono text-xs tracking-widest font-bold">
          ENTERING_REALM
        </span>
        <span className="text-orange-600 font-mono text-xs tracking-widest font-bold ml-2">
          {realmName.toUpperCase()}
        </span>
        <div className="ml-auto">
          <ThemeSwitcher />
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col md:flex-row items-center justify-center gap-10 px-8 py-10">
        {/* Camera preview */}
        <div className="flex flex-col gap-4 items-center">
          <p className="font-mono text-xs tracking-widest font-bold self-start">CAMERA_PREVIEW</p>
          <div className="w-[320px] h-[200px] border-4 border-black bg-black overflow-hidden relative">
            <LocalVideo />
          </div>
          <MicAndCameraButtons />
        </div>

        {/* Divider */}
        <div className="hidden md:block w-px h-48 bg-black"></div>

        {/* Character + join */}
        <div className="flex flex-col items-center gap-6">
          <p className="font-mono text-xs tracking-widest font-bold">YOUR_CHARACTER</p>
          <div className="border-4 border-black bg-gray-100 p-6 flex flex-col items-center gap-2">
            <AnimatedCharacter src={src} noAnimation className="w-20" />
            <p className="font-mono text-sm font-bold tracking-widest">{username.toUpperCase()}</p>
          </div>
          <button
            className="w-full bg-orange-600 border-4 border-black text-white font-bold font-mono text-sm py-4 px-16 tracking-widest hover:bg-orange-700 active:translate-y-px transition-colors"
            onClick={() => setShowIntroScreen(false)}
          >
            [ JOIN SPACE ]
          </button>
        </div>
      </div>
    </main>
  );
};

export default IntroScreen;

function LocalVideo() {
  const { isCameraMuted, isMicMuted } = useVideoChat();

  return (
    <div className="w-full h-full bg-black grid place-items-center relative">
      <div id="local-video" className="w-full h-full"></div>
      <div className="absolute select-none items-center flex flex-col gap-1 pointer-events-none">
        {isMicMuted && isCameraMuted && (
          <p className="font-mono text-xs text-white tracking-widest">MIC + CAM OFF</p>
        )}
        {!isMicMuted && isCameraMuted && (
          <p className="font-mono text-xs text-white tracking-widest">CAM OFF</p>
        )}
      </div>
      {isMicMuted && !isCameraMuted && (
        <p className="absolute bottom-2 right-2 select-none font-mono text-xs text-white bg-black border border-white px-2 py-1">
          MIC OFF
        </p>
      )}
    </div>
  );
}
