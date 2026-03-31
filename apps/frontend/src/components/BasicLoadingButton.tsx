import React from "react";
import LoadingSpinner from "./LoadingSpinner";

type BasicLoadingButtonProps = {
  onClick?: () => void;
  loading: boolean;
  children?: React.ReactNode;
  className?: string;
};

const BasicLoadingButton: React.FC<BasicLoadingButtonProps> = ({
  onClick,
  loading,
  children,
  className,
}) => {
  return (
    <button
      className={`bg-orange-600 hover:bg-orange-700 border-2 border-black text-white font-bold font-mono text-sm py-3 px-5 transition-colors relative ${className ?? ""} ${loading ? "pointer-events-none opacity-70" : ""}`}
      onClick={onClick}
    >
      <div className={`${loading ? "opacity-0" : ""}`}>{children}</div>
      {loading && (
        <div className="grid place-items-center absolute w-full h-full top-0 left-0">
          <LoadingSpinner small />
        </div>
      )}
    </button>
  );
};

export default BasicLoadingButton;
