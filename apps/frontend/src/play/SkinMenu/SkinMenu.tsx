import React, { useState, useEffect } from "react";
import Modal from "@/components/Modal/Modal";
import { useModal } from "@/hooks/useModal";
import AnimatedCharacter from "./AnimatedCharacter";
import { ArrowFatLeft, ArrowFatRight } from "@phosphor-icons/react";
import BasicLoadingButton from "@/components/BasicLoadingButton";
import { skins, defaultSkin } from "@bitcove/game-engine";
import { signal } from "@bitcove/game-engine";
import { toast } from "react-toastify";
import { api } from "@/utils/api";
import { authUser } from "@/store/auth";

const SkinMenu: React.FC = () => {
  const { modal, setModal } = useModal();

  const [skinIndex, setSkinIndex] = useState<number>(skins.indexOf(defaultSkin));
  const [loading, setLoading] = useState(false);

  function decrement() {
    setSkinIndex((prevIndex) => (prevIndex - 1 + skins.length) % skins.length);
  }

  function increment() {
    setSkinIndex((prevIndex) => (prevIndex + 1) % skins.length);
  }

  useEffect(() => {
    const onGotSkin = (skin: string) => {
      setSkinIndex(skins.indexOf(skin));
    };

    signal.on("skin", onGotSkin);

    return () => {
      signal.off("skin", onGotSkin);
    };
  }, []);

  async function switchSkins() {
    const newSkin = skins[skinIndex];

    const { error } = await api("PATCH", "/auth/me/skin", { skin: newSkin });

    if (error) {
      toast.error(error);
      return;
    }

    signal.emit("switchSkin", newSkin);
    if (authUser.value) {
      authUser.value = { ...authUser.value, skin: newSkin };
    }
    setModal("None");
  }

  async function handleSwitchSkinsClick() {
    setLoading(true);
    await switchSkins();
    setLoading(false);
  }

  return (
    <Modal open={modal === "Skin"} closeOnOutsideClick>
      {/* Header */}
      <div className="bg-black px-6 py-3 flex items-center gap-3">
        <div className="w-3 h-3 bg-orange-600 border border-orange-400"></div>
        <h2 className="text-white font-bold font-mono text-sm tracking-widest">CHANGE_CHARACTER</h2>
      </div>

      <div className="flex flex-col items-center px-10 py-6 gap-6">
        {/* Counter */}
        <p className="font-mono text-xs tracking-widest text-gray-500">
          [{skinIndex + 1} / {skins.length}]
        </p>

        {/* Character preview */}
        <div className="border-4 border-black bg-gray-100 p-6 w-40 h-40 flex items-center justify-center">
          <AnimatedCharacter
            src={`/sprites/characters/Character_${skins[skinIndex]}.png`}
            className="w-24"
          />
        </div>

        {/* Controls */}
        <div className="flex flex-row items-center justify-center gap-3 w-full">
          <button
            className="border-2 border-black bg-white hover:bg-black hover:text-white p-3 transition-colors outline-none"
            onClick={decrement}
          >
            <ArrowFatLeft className="h-6 w-6" />
          </button>
          <BasicLoadingButton onClick={handleSwitchSkinsClick} loading={loading} className="flex-1">
            [ CONFIRM ]
          </BasicLoadingButton>
          <button
            className="border-2 border-black bg-white hover:bg-black hover:text-white p-3 transition-colors outline-none"
            onClick={increment}
          >
            <ArrowFatRight className="h-6 w-6" />
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default SkinMenu;
