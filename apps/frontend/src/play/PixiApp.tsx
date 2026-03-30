import React, { useRef, useEffect } from "react";
import { PlayApp, signal } from "@bitcove/game-engine";
import { RealmData } from "@bitcove/game-engine";
import { useModal } from "@/hooks/useModal";
import { api } from "@/utils/api";
import { videoChat } from "@/utils/video-chat/video-chat";

const AGORA_APP_ID = import.meta.env.VITE_AGORA_APP_ID ?? "";

type PixiAppProps = {
  className?: string;
  mapData: RealmData;
  username: string;
  realmId: string;
  uid: string;
  shareId: string;
  initialSkin: string;
};

const PixiApp: React.FC<PixiAppProps> = ({
  className,
  mapData,
  username,
  realmId,
  uid,
  shareId: _shareId,
  initialSkin,
}) => {
  const appRef = useRef<PlayApp | null>(null);
  const { setModal, setLoadingText, setFailedConnectionMessage, setErrorModal } = useModal();

  useEffect(() => {
    const mount = async () => {
      setModal("Loading");
      setLoadingText("Connecting to server...");

      // Fetch Agora RTM token from backend
      const { data: tokenData, error: tokenError } = await api<{ token: string }>(
        "POST",
        "/token/rtm",
        { userId: uid },
      );

      if (tokenError || !tokenData?.token) {
        setErrorModal("Failed To Connect");
        setFailedConnectionMessage(tokenError ?? "Failed to get RTM token");
        return;
      }

      const app = new PlayApp(uid, realmId, mapData, username, initialSkin, {
        appId: AGORA_APP_ID,
        token: tokenData.token,
      });
      appRef.current = app;

      setLoadingText("Loading game...");
      await app.init();
      setModal("None");
      const pixiApp = app.getApp();

      document.getElementById("app-container")!.appendChild(pixiApp.canvas);
    };

    if (!appRef.current) {
      void mount();
    }

    const onJoinVideoChannel = (data: { channelId: string; uid: string; realmId: string }) => {
      void videoChat.joinChannel(data.channelId, data.uid, data.realmId);
    };
    const onLeaveVideoChannel = () => {
      void videoChat.leaveChannel();
    };

    signal.on("joinVideoChannel", onJoinVideoChannel);
    signal.on("leaveVideoChannel", onLeaveVideoChannel);

    return () => {
      signal.off("joinVideoChannel", onJoinVideoChannel);
      signal.off("leaveVideoChannel", onLeaveVideoChannel);
      if (appRef.current) {
        appRef.current.destroy();
      }
    };
  }, []);

  return <div id="app-container" className={`overflow-hidden ${className}`}></div>;
};

export default PixiApp;
