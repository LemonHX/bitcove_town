import React, { useEffect, useState } from "react";
import PixiApp from "./PixiApp";
import { RealmData } from "@bitcove/game-engine";
import PlayNavbar from "./PlayNavbar";
import { useModal } from "@/hooks/useModal";
import { signal } from "@bitcove/game-engine";
import IntroScreen from "./IntroScreen";
import VideoBar from "@/components/VideoChat/VideoBar";
import { AgoraVideoChatProvider } from "@/hooks/useVideoChat";
import VirtualDpad from "./VirtualDpad";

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

  // Force landscape on mobile when game is active
  useEffect(() => {
    if (showIntroScreen) return;
    const lock = (screen.orientation as any)?.lock;
    if (lock) {
      (screen.orientation as any).lock("landscape").catch(() => {
        // Not supported or not fullscreen — ignore
      });
    }
    return () => {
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
        <div className="relative w-full h-screen flex flex-col-reverse sm:flex-col">
          <VideoBar />
          <PixiApp
            mapData={mapData}
            className="w-full grow sm:h-full sm:flex-grow-0"
            username={username}
            realmId={realmId}
            uid={uid}
            shareId={shareId}
            initialSkin={skin}
          />
          <PlayNavbar username={username} skin={skin} />
          <VirtualDpad />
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
