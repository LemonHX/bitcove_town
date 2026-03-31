import React, { useState, useEffect, useRef } from "react";
import { IAgoraRTCRemoteUser } from "agora-rtc-sdk-ng";
import { signal } from "@bitcove/game-engine";
import { MicrophoneSlash, PaperPlaneRight, ChatCircleDots } from "@phosphor-icons/react";
import AnimatedCharacter from "./SkinMenu/AnimatedCharacter";
import MicAndCameraButtons from "@/components/VideoChat/MicAndCameraButtons";
import { useVideoChat } from "@/hooks/useVideoChat";
import { videoChat } from "@/utils/video-chat/video-chat";

interface RemoteUser {
  uid: string;
  micEnabled: boolean;
  cameraEnabled: boolean;
  user: IAgoraRTCRemoteUser;
}

type Message = {
  content: string;
  username: string;
  color?:
    | "red"
    | "blue"
    | "green"
    | "yellow"
    | "purple"
    | "pink"
    | "orange"
    | "cyan"
    | "white"
    | "black";
};

function getColorClass(color: Message["color"]) {
  switch (color) {
    case "red":
      return "text-red-500";
    case "blue":
      return "text-blue-500";
    case "green":
      return "text-green-500";
    case "yellow":
      return "text-yellow-500";
    case "purple":
      return "text-purple-500";
    case "pink":
      return "text-pink-500";
    case "orange":
      return "text-orange-500";
    case "cyan":
      return "text-cyan-500";
    case "white":
      return "text-white";
    case "black":
      return "text-black";
    default:
      return "text-white";
  }
}

type RightSidePanelProps = {
  username: string;
  skin: string;
};

const RightSidePanel: React.FC<RightSidePanelProps> = ({ username, skin }) => {
  const [open, setOpen] = useState(false);
  const [remoteUsers, setRemoteUsers] = useState<{ [uid: string]: RemoteUser }>({});
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const messagesRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { isCameraMuted } = useVideoChat();

  // Remote user tracking
  useEffect(() => {
    const onUserInfoUpdated = (user: IAgoraRTCRemoteUser) => {
      setRemoteUsers((prev) => ({
        ...prev,
        [user.uid]: {
          uid: user.uid.toString(),
          micEnabled: user.hasAudio,
          cameraEnabled: user.hasVideo,
          user,
        },
      }));
    };
    const onResetUsers = () => setRemoteUsers({});
    const onUserLeft = (user: IAgoraRTCRemoteUser) => {
      setRemoteUsers((prev) => {
        const next = { ...prev };
        delete next[user.uid];
        return next;
      });
    };

    signal.on("user-info-updated", onUserInfoUpdated);
    signal.on("reset-users", onResetUsers);
    signal.on("user-left", onUserLeft);
    return () => {
      signal.off("user-info-updated", onUserInfoUpdated);
      signal.off("reset-users", onResetUsers);
      signal.off("user-left", onUserLeft);
    };
  }, []);

  // Chat messages
  useEffect(() => {
    const onNewMessage = (message: Message) => {
      setMessages((prev) => [message, ...prev]);
    };
    const onNewRoomChat = (data: { name: string; channelId: string }) => {
      setMessages([
        {
          content: `Joined room ${data.name}.${data.channelId ? " Chat: #" + data.channelId : ""}`,
          username: "",
          color: "green",
        },
      ]);
    };

    signal.on("newMessage", onNewMessage);
    signal.on("newRoomChat", onNewRoomChat);
    return () => {
      signal.off("newMessage", onNewMessage);
      signal.off("newRoomChat", onNewRoomChat);
    };
  }, []);

  // Local video
  useEffect(() => {
    videoChat.playVideoTrackAtElementId("local-video-panel");
  }, [open]);

  const onInputFocus = () => signal.emit("disableInput", true);
  const onInputBlur = () => signal.emit("disableInput", false);

  const sendMessage = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    signal.emit("message", trimmed);
    setInput("");
    inputRef.current?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") sendMessage();
    if (e.key === "Escape") inputRef.current?.blur();
  };

  const totalOnline = Object.keys(remoteUsers).length + 1; // +1 for self

  return (
    <>
      {/* Toggle button — always visible, right edge */}
      <button
        onClick={() => setOpen((v) => !v)}
        className={`fixed right-0 top-1/2 -translate-y-1/2 z-50 w-9 h-9 flex items-center justify-center border-l-2 border-t-2 border-b-2 transition-colors ${
          open
            ? "bg-white/20 border-white/50 text-white"
            : "bg-black/80 border-white/20 text-white/60 hover:text-white hover:border-white/50"
        }`}
        title={open ? "Hide panel" : "Show panel"}
      >
        <ChatCircleDots className="w-5 h-5" />
      </button>

      {/* Panel */}
      <div
        className={`fixed top-0 right-0 h-full z-40 flex flex-col bg-black/95 border-l-2 border-white/20 transition-transform duration-200 ${
          open ? "translate-x-0" : "translate-x-full"
        } w-72`}
      >
        {/* ── Section: ONLINE USERS ── */}
        <div className="border-b-2 border-white/20 px-3 py-2 flex flex-row items-center justify-between">
          <span className="font-mono text-[10px] tracking-widest text-white/60 uppercase">
            Online
          </span>
          <span className="font-mono text-[10px] font-bold text-orange-500">{totalOnline}</span>
        </div>

        {/* Self card */}
        <div className="border-b border-white/10 px-3 py-2 flex flex-row items-center gap-2">
          <div className="w-8 h-8 border border-white/20 relative grid place-items-center bg-white/5 overflow-hidden flex-shrink-0">
            <AnimatedCharacter
              src={`/sprites/characters/Character_${skin}.png`}
              noAnimation
              className="w-7 h-7 absolute bottom-0"
            />
            <div
              id="local-video-panel"
              className={`w-full h-full absolute ${!isCameraMuted ? "block" : "hidden"}`}
            />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-mono text-xs font-bold text-white truncate">
              {username.toUpperCase()}
            </p>
            <p className="font-mono text-[10px] text-white/40">YOU</p>
          </div>
          <MicAndCameraButtons compact />
        </div>

        {/* Remote users */}
        <div className="max-h-40 overflow-y-auto transparent-scrollbar">
          {Object.values(remoteUsers).map((user) => (
            <RemoteUserRow key={user.uid} user={user} />
          ))}
          {Object.keys(remoteUsers).length === 0 && (
            <p className="font-mono text-[10px] text-white/30 px-3 py-2">No other users online</p>
          )}
        </div>

        {/* ── Section: CHAT ── */}
        <div className="border-t-2 border-white/20 px-3 py-1.5">
          <span className="font-mono text-[10px] tracking-widest text-white/60 uppercase">
            Chat
          </span>
        </div>
        <div
          ref={messagesRef}
          className="flex-1 flex flex-col-reverse overflow-y-auto transparent-scrollbar px-3 py-2 gap-0.5"
        >
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`font-mono text-xs leading-relaxed ${getColorClass(msg.color)}`}
            >
              {msg.username && <span className="font-bold text-white/80">{msg.username}: </span>}
              {msg.content}
            </div>
          ))}
          {messages.length === 0 && (
            <p className="font-mono text-[10px] text-white/20">No messages yet</p>
          )}
        </div>

        {/* Input */}
        <div className="border-t-2 border-white/20 flex flex-row items-center">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput((e.target as HTMLInputElement).value)}
            onKeyDown={onKeyDown}
            onFocus={onInputFocus}
            onBlur={onInputBlur}
            placeholder="send a message..."
            maxLength={200}
            className="flex-1 bg-transparent text-white font-mono text-xs px-3 py-2.5 outline-none placeholder:text-white/30"
          />
          <button
            className="border-l border-white/20 px-3 py-2.5 hover:bg-white/10 transition-colors text-white/60 hover:text-white"
            onClick={sendMessage}
            title="Send"
          >
            <PaperPlaneRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </>
  );
};

export default RightSidePanel;

// ── Remote user row ──
function RemoteUserRow({ user }: { user: RemoteUser }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [skin, setSkin] = useState("");

  useEffect(() => {
    const onVideoSkin = (data: { skin: string; uid: string }) => {
      if (data.uid === user.user.uid.toString().slice(0, 36)) {
        setSkin(data.skin);
      }
    };
    signal.on("video-skin", onVideoSkin);
    signal.emit("getSkinForUid", user.user.uid.toString().slice(0, 36));
    return () => signal.off("video-skin", onVideoSkin);
  }, []);

  useEffect(() => {
    if (user.cameraEnabled) {
      if (containerRef.current?.firstChild) {
        containerRef.current.removeChild(containerRef.current.firstChild);
      }
      user.user.videoTrack?.play(`panel-remote-user-${user.uid}`);
    }
  }, [user]);

  return (
    <div className="border-b border-white/10 px-3 py-2 flex flex-row items-center gap-2">
      <div className="w-8 h-8 border border-white/20 relative grid place-items-center bg-white/5 overflow-hidden flex-shrink-0">
        {skin && (
          <AnimatedCharacter
            src={`/sprites/characters/Character_${skin}.png`}
            noAnimation
            className="w-7 h-7 absolute bottom-0"
          />
        )}
        <div
          ref={containerRef}
          id={`panel-remote-user-${user.uid}`}
          className="w-full h-full absolute"
        />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-mono text-xs font-bold text-white truncate">
          {user.uid.slice(36).toUpperCase() || user.uid.slice(0, 8).toUpperCase()}
        </p>
        <p className="font-mono text-[10px] text-white/40">
          {!user.micEnabled && <MicrophoneSlash className="inline w-3 h-3 text-red-400 mr-1" />}
          {user.cameraEnabled ? "CAM ON" : "CAM OFF"}
        </p>
      </div>
    </div>
  );
}
