import React, { useCallback, useRef, useEffect } from "react";

const KEYS: Record<string, string> = {
  up: "ArrowUp",
  down: "ArrowDown",
  left: "ArrowLeft",
  right: "ArrowRight",
};

function fireKey(type: "keydown" | "keyup", key: string) {
  document.dispatchEvent(new KeyboardEvent(type, { key, bubbles: true }));
}

const DpadButton: React.FC<{
  direction: string;
  label: string;
  className?: string;
}> = ({ direction, label, className }) => {
  const pressed = useRef(false);

  const onDown = useCallback(
    (e: React.TouchEvent<any> | React.PointerEvent<any>) => {
      e.preventDefault();
      if (!pressed.current) {
        pressed.current = true;
        fireKey("keydown", KEYS[direction]);
      }
    },
    [direction],
  );

  const onUp = useCallback(
    (e: React.TouchEvent<any> | React.PointerEvent<any>) => {
      e.preventDefault();
      if (pressed.current) {
        pressed.current = false;
        fireKey("keyup", KEYS[direction]);
      }
    },
    [direction],
  );

  // Safety: release key if component unmounts while pressed
  useEffect(() => {
    return () => {
      if (pressed.current) {
        fireKey("keyup", KEYS[direction]);
      }
    };
  }, [direction]);

  return (
    <button
      className={`w-14 h-14 bg-white/20 active:bg-white/40 rounded-xl flex items-center justify-center text-white text-2xl select-none touch-none ${className ?? ""}`}
      onTouchStart={onDown}
      onTouchEnd={onUp}
      onTouchCancel={onUp}
      onPointerDown={onDown}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onPointerLeave={onUp}
      onContextMenu={(e) => e.preventDefault()}
    >
      {label}
    </button>
  );
};

const VirtualDpad: React.FC = () => {
  return (
    <div className="fixed bottom-20 left-4 z-50">
      <div className="grid grid-cols-3 grid-rows-3 gap-1 w-[11.5rem] h-[11.5rem]">
        {/* Row 1: center = up */}
        <div />
        <DpadButton direction="up" label="▲" />
        <div />

        {/* Row 2: left, center, right */}
        <DpadButton direction="left" label="◀" />
        <div />
        <DpadButton direction="right" label="▶" />

        {/* Row 3: center = down */}
        <div />
        <DpadButton direction="down" label="▼" />
        <div />
      </div>
    </div>
  );
};

export default VirtualDpad;
