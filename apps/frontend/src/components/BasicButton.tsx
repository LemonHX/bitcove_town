import React from "react";

type BasicButtonProps = {
  children?: React.ReactNode;
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
};

const BasicButton: React.FC<BasicButtonProps> = ({ children, className, onClick, disabled }) => {
  return (
    <button
      className={`bg-orange-600 hover:bg-orange-700 border-2 border-black text-white font-bold font-mono text-sm py-3 px-5 transition-colors ${disabled ? "pointer-events-none opacity-50" : ""} ${className ?? ""}`}
      onClick={onClick}
    >
      {children}
    </button>
  );
};

export default BasicButton;
