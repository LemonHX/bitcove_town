import React from "react";
import { SheetName, sprites } from "@bitcove/game-engine";

type TileGridItemProps = {
  sheetName: SheetName;
  spriteName: string;
  selected: boolean;
  onClick: () => void;
};

const TileGridItem: React.FC<TileGridItemProps> = ({
  sheetName,
  spriteName,
  selected,
  onClick,
}) => {
  const Tile = () => {
    const src = sprites.spriteSheetDataSet[sheetName].url;
    const { x, y, width, height } = sprites.spriteSheetDataSet[sheetName].sprites[spriteName];
    const sheetWidth = sprites.spriteSheetDataSet[sheetName].width;
    const sheetHeight = sprites.spriteSheetDataSet[sheetName].height;

    const higherDimension = Math.max(width, height);
    const scale = 64 / higherDimension;

    return (
      <div
        style={{
          backgroundImage: `url(${src})`,
          backgroundPosition: `-${x * scale}px -${y * scale}px`,
          backgroundSize: `${sheetWidth * scale}px ${sheetHeight * scale}px`,
          width: `${width * scale}px`,
          height: `${height * scale}px`,
          imageRendering: "pixelated",
        }}
      ></div>
    );
  };

  const TileOrEmpty = () => {
    if (spriteName === "empty") {
      return <div className="w-full h-full"></div>;
    } else {
      return <Tile />;
    }
  };

  return (
    <div
      className={`${spriteName === "empty" ? "pointer-events-none" : ""} w-full aspect-square hover:bg-light-secondary cursor-pointer rounded-lg flex flex-col items-center justify-between animate-colors ${selected ? "bg-light-secondary" : ""}`}
      onClick={onClick}
    >
      <div className="w-full grow grid place-items-center">
        <TileOrEmpty />
      </div>
    </div>
  );
};

export default TileGridItem;
