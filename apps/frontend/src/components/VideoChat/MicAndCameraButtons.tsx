import React from "react";
import { VideoCameraSlash, MicrophoneSlash, VideoCamera, Microphone } from "@phosphor-icons/react";
import { useVideoChat } from "@/hooks/useVideoChat";

type MicAndCameraButtonsProps = {
  compact?: boolean;
};

const MicAndCameraButtons: React.FC<MicAndCameraButtonsProps> = ({ compact }) => {
  const { isCameraMuted, isMicMuted, toggleCamera, toggleMicrophone } = useVideoChat();
  const size = compact ? "w-3.5 h-3.5" : "w-5 h-5";
  const padding = compact ? "p-1" : "p-2";

  return (
    <section className="flex flex-row gap-1.5">
      <button
        className={`border-2 ${padding} transition-colors outline-none ${
          !isMicMuted
            ? "border-white/30 bg-white/10 hover:border-white hover:bg-white/20 text-white"
            : "border-red-500 bg-red-500/20 text-red-400 hover:bg-red-500/30"
        }`}
        onClick={toggleMicrophone}
        title={isMicMuted ? "Unmute mic" : "Mute mic"}
      >
        {isMicMuted ? <MicrophoneSlash className={size} /> : <Microphone className={size} />}
      </button>
      <button
        className={`border-2 ${padding} transition-colors outline-none ${
          !isCameraMuted
            ? "border-white/30 bg-white/10 hover:border-white hover:bg-white/20 text-white"
            : "border-red-500 bg-red-500/20 text-red-400 hover:bg-red-500/30"
        }`}
        onClick={toggleCamera}
        title={isCameraMuted ? "Turn on camera" : "Turn off camera"}
      >
        {isCameraMuted ? <VideoCameraSlash className={size} /> : <VideoCamera className={size} />}
      </button>
    </section>
  );
};

export default MicAndCameraButtons;
