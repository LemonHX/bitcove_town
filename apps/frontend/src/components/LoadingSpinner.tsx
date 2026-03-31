import React from "react";

type LoadingSpinnerProps = {
  small?: boolean;
};

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ small }) => {
  function getDimensions() {
    if (small) {
      return "h-4 w-4";
    } else {
      return "h-8 w-8";
    }
  }

  return (
    <div
      className={`${getDimensions()} border-4 border-white/20 border-t-white animate-spin`}
    ></div>
  );
};

export default LoadingSpinner;
