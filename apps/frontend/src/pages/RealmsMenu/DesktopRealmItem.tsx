import { DotsThreeVertical, Link as LinkIcon, SignIn } from "@phosphor-icons/react";
import React, { useEffect, useRef, useState } from "react";
import { useLocation, Link } from "wouter-preact";
import { useModal } from "@/hooks/useModal";
import { toast } from "react-toastify";

type DesktopRealmItemProps = {
  name: string;
  id: string;
  shareId: string;
  shared?: boolean;
  playerCount?: number;
};

const DesktopRealmItem: React.FC<DesktopRealmItemProps> = ({
  name,
  id,
  shareId,
  shared,
  playerCount,
}) => {
  const [showMenu, setShowMenu] = useState<boolean>(false);
  const [, navigate] = useLocation();
  const menuRef = useRef<HTMLDivElement>(null);
  const dotsRef = useRef<HTMLDivElement>(null);
  const { setRealmToDelete, setModal } = useModal();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node) &&
        dotsRef.current &&
        !dotsRef.current.contains(event.target as Node)
      ) {
        setShowMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  function handleDotsClick() {
    setShowMenu(!showMenu);
  }

  function handleDelete() {
    setRealmToDelete({ name, id });
    setModal("Delete Realm");
  }

  function getLink() {
    if (shared) {
      return `/play/${id}?shareId=${shareId}`;
    } else {
      return `/play/${id}`;
    }
  }

  function copyShareLink() {
    const base = import.meta.env.VITE_BASE_URL ?? window.location.origin;
    void navigator.clipboard.writeText(`${base}/play/${id}?shareId=${shareId}`);
    toast.success("Link copied!");
  }

  return (
    <div className="relative select-none">
      <Link href={getLink()}>
        <div className="w-full aspect-video relative border-4 border-black hover:border-orange-600 overflow-hidden transition-colors group">
          {/* Background */}
          <div className="bg-gray-100 absolute inset-0" />

          {/* Thumbnail image */}
          <img
            src="/thumbnail.png"
            className="absolute z-10 w-full h-full object-cover"
            style={{ imageRendering: "pixelated" }}
          />

          {/* Hover overlay */}
          <div className="absolute inset-0 grid place-items-center z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-black bg-opacity-50">
            <div className="bg-orange-600 border-2 border-white px-4 py-2 flex items-center gap-2">
              <SignIn className="w-5 h-5 text-white" />
              <span className="text-white font-mono font-bold text-sm tracking-widest">JOIN</span>
            </div>
          </div>

          {/* Player count indicator */}
          {playerCount != null && (
            <div className="pointer-events-none absolute top-2 left-2 px-2 py-1 flex items-center gap-2 bg-black border-2 border-green-500 max-w-max z-30">
              <div className="bg-green-500 w-2 h-2" />
              <p className="text-white text-xs font-mono">{playerCount}</p>
            </div>
          )}
        </div>
      </Link>

      <div className="border-l-4 border-r-4 border-b-4 border-black px-3 py-2 flex flex-row justify-between items-center bg-white">
        <p className="text-sm font-bold font-mono tracking-wide">{name.toUpperCase()}</p>
        {!shared && (
          <div className="flex flex-row gap-1">
            <button
              className="h-7 w-7 cursor-pointer border-2 border-black hover:bg-orange-600 hover:border-orange-600 hover:text-white grid place-items-center transition-colors"
              onClick={copyShareLink}
              title="Copy share link"
            >
              <LinkIcon className="h-4 w-4" />
            </button>
            <div ref={dotsRef}>
              <button
                className="h-7 w-7 cursor-pointer border-2 border-black hover:bg-black hover:text-white grid place-items-center transition-colors"
                onClick={handleDotsClick}
                title="More options"
              >
                <DotsThreeVertical weight="bold" className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {showMenu && (
        <div
          className="absolute w-40 border-2 border-black bg-white right-0 flex flex-col z-10 shadow-none"
          ref={menuRef}
        >
          <button
            className="w-full font-mono text-xs font-bold text-left px-4 py-3 hover:bg-orange-50 border-b border-black transition-colors"
            onClick={() => navigate(`/editor/${id}`)}
          >
            EDIT MAP
          </button>
          <button
            className="w-full font-mono text-xs font-bold text-left px-4 py-3 hover:bg-orange-50 border-b border-black transition-colors"
            onClick={() => navigate(`/manage/${id}`)}
          >
            MANAGE
          </button>
          <button
            className="w-full font-mono text-xs font-bold text-left px-4 py-3 hover:bg-red-500 hover:text-white transition-colors"
            onClick={handleDelete}
          >
            DELETE
          </button>
        </div>
      )}
    </div>
  );
};

export default DesktopRealmItem;
