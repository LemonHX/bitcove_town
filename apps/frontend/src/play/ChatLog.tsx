import { signal } from "@bitcove/game-engine";
import React, { useState, useEffect, useRef } from "react";
import { Chat, ArrowUpLeft, PaperPlaneRight } from "@phosphor-icons/react";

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

const ChatLog: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [expanded, setExpanded] = useState(true);
  const [input, setInput] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onNewMessage = (message: Message) => {
      setMessages((prevMessages) => [message, ...prevMessages]);
      containerRef.current?.scrollTo(0, containerRef.current.scrollHeight);
    };

    const onNewRoomChat = (data: { name: string; channelId: string }) => {
      setMessages([
        {
          content: `Joined room ${data.name}. ${data.channelId ? "Chat will be sent to channel: #" + data.channelId : ""}`,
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

  const expand = () => {
    setExpanded(true);
  };

  const collapse = () => {
    setExpanded(false);
  };

  const focusInput = () => {
    inputRef.current?.focus();
  };

  const onInputFocus = () => {
    signal.emit("disableInput", true);
  };

  const onInputBlur = () => {
    signal.emit("disableInput", false);
  };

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

  return (
    <div className="absolute top-0 left-0 hidden sm:flex flex-col">
      {!expanded && (
        <div
          className="bg-black/80 border-r-2 border-b-2 border-white/20 hover:border-white/50 p-2 grid place-items-center cursor-pointer transition-colors"
          onClick={() => {
            expand();
            setTimeout(focusInput, 50);
          }}
        >
          <Chat className="h-5 w-5 text-white" />
        </div>
      )}
      {expanded && (
        <div className="bg-black/85 border-r-2 border-b-2 border-white/20 w-[420px] flex flex-col">
          {/* Messages */}
          <div
            ref={containerRef}
            className="h-[150px] flex flex-col-reverse overflow-y-scroll transparent-scrollbar p-2 pr-6"
          >
            {messages.map((message, index) => (
              <div
                key={index}
                className={`font-mono text-xs leading-relaxed ${getColorClass(message.color)}`}
              >
                {message.username && (
                  <span className="font-bold text-white/80">{message.username}:</span>
                )}{" "}
                {message.content}
              </div>
            ))}
          </div>

          {/* Input bar */}
          <div className="border-t border-white/20 flex flex-row items-center">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput((e.target as HTMLInputElement).value)}
              onKeyDown={onKeyDown}
              onFocus={onInputFocus}
              onBlur={onInputBlur}
              placeholder="press enter to send..."
              maxLength={200}
              className="flex-1 bg-transparent text-white font-mono text-xs px-3 py-2 outline-none placeholder:text-white/30"
            />
            <button
              className="border-l border-white/20 px-3 py-2 hover:bg-white/10 transition-colors text-white/60 hover:text-white"
              onClick={sendMessage}
              title="Send"
            >
              <PaperPlaneRight className="h-4 w-4" />
            </button>
            <button
              className="border-l border-white/20 px-2 py-2 hover:bg-white/10 transition-colors"
              onClick={collapse}
              title="Collapse"
            >
              <ArrowUpLeft className="h-3 w-3 text-white/40" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatLog;
