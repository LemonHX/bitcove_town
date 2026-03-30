import React, { useState, useEffect } from "react";
import { signal } from "@bitcove/game-engine";

const Coords: React.FC = () => {
  const [coords, setCoords] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const setCoordinates = (data: any) => {
      setCoords(data);
    };

    signal.on("coordinates", setCoordinates);

    return () => {
      signal.off("coordinates", setCoordinates);
    };
  }, []);

  return (
    <div className="absolute bg-black rounded-lg text-white bottom-[12px] right-[420px] px-1 bg-opacity-50 pointer-events-none select-none">
      x:{coords.x} y:{coords.y}
    </div>
  );
};

export default Coords;
