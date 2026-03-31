import React, { useEffect, useState } from "react";
import PixiApp from "./PixiApp";
import { RealmData } from "@bitcove/game-engine";
import PlayNavbar from "./PlayNavbar";
import { useModal } from "@/hooks/useModal";
import { signal } from "@bitcove/game-engine";
import IntroScreen from "./IntroScreen";
import { AgoraVideoChatProvider } from "@/hooks/useVideoChat";
import VirtualDpad from "./VirtualDpad";
import RightSidePanel from "./RightSidePanel";

type PlayClientProps = {
  mapData: RealmData;
  username: string;
  realmId: string;
  uid: string;
  shareId: string;
  initialSkin: string;
  name: string;
};

const PlayClient: React.FC<PlayClientProps> = ({
  mapData,
  username,
  realmId,
  uid,
  shareId,
  initialSkin,
  name,
}) => {
  const { setErrorModal, setDisconnectedMessage } = useModal();

  const [showIntroScreen, setShowIntroScreen] = useState(true);
  const [skin, setSkin] = useState(initialSkin);

  // Fullscreen + landscape on mobile when game is active
  useEffect(() => {
    if (showIntroScreen) return;
    const el = document.documentElement;
    const requestFs =
      el.requestFullscreen?.bind(el) ??
      (el as any).webkitRequestFullscreen?.bind(el) ??
      (el as any).msRequestFullscreen?.bind(el);
    if (requestFs) {
      requestFs()
        .then(() => {
          (screen.orientation as any)?.lock?.("landscape").catch(() => {});
        })
        .catch(() => {});
    }
    return () => {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
      (screen.orientation as any)?.unlock?.();
    };
  }, [showIntroScreen]);

  useEffect(() => {
    const onShowKickedModal = (message: string) => {
      setErrorModal("Disconnected");
      setDisconnectedMessage(message);
    };

    const onShowDisconnectModal = () => {
      setErrorModal("Disconnected");
      setDisconnectedMessage("You have been disconnected from the server.");
    };

    const onSwitchSkin = (skin: string) => {
      setSkin(skin);
    };

    signal.on("showKickedModal", onShowKickedModal);
    signal.on("showDisconnectModal", onShowDisconnectModal);
    signal.on("switchSkin", onSwitchSkin);

    return () => {
      signal.off("showKickedModal", onShowDisconnectModal);
      signal.off("showDisconnectModal", onShowDisconnectModal);
      signal.off("switchSkin", onSwitchSkin);
    };
  }, []);

  return (
    <AgoraVideoChatProvider uid={uid}>
      {!showIntroScreen && (
        <div className="relative w-full h-screen flex flex-col">
          <PixiApp
            mapData={mapData}
            className="w-full h-full absolute inset-0"
            username={username}
            realmId={realmId}
            uid={uid}
            shareId={shareId}
            initialSkin={skin}
          />
          <PlayNavbar username={username} skin={skin} />
          <VirtualDpad />
          <RightSidePanel username={username} skin={skin} />
        </div>
      )}
      {showIntroScreen && (
        <IntroScreen
          realmName={name}
          skin={skin}
          username={username}
          setShowIntroScreen={setShowIntroScreen}
        />
      )}
    </AgoraVideoChatProvider>
  );
};

export default PlayClient;
