import React from "react";

type BasicInputProps = {
  label?: string;
  className?: string;
  value?: string | number;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  type?: "number" | "text";
  maxLength?: number;
};

const BasicInput: React.FC<BasicInputProps> = ({
  label,
  className,
  value,
  onChange,
  type,
  maxLength,
}) => {
  if (!type) {
    type = "text";
  }

  return (
    <div>
      {label && (
        <label className="block text-xs font-bold font-mono tracking-widest mb-1">{label}</label>
      )}
      <div>
        <input
          type={type}
          className={`border-2 border-black px-3 py-2 font-mono text-sm bg-white text-black focus:outline-none focus:border-orange-600 w-full ${className ?? ""}`}
          autoComplete="off"
          placeholder=""
          value={value}
          onChange={onChange}
          maxLength={maxLength}
        />
      </div>
    </div>
  );
};

export default BasicInput;
