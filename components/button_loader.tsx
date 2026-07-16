import type { CSSProperties } from "react";

type ButtonLoaderProps = {
  size?: number;
  color?: string;
};

type ButtonLoaderStyle = CSSProperties & {
  "--spinner-size"?: string;
  "--spinner-color"?: string;
};

const ButtonLoader = ({ size, color }: ButtonLoaderProps) => {
  const style: ButtonLoaderStyle = {
    "--spinner-size": size ? `${size}px` : undefined,
    "--spinner-color": color,
  };
  return (
    <div className="spinner center" style={style}>
      <div className="spinner-blade"></div>
      <div className="spinner-blade"></div>
      <div className="spinner-blade"></div>
      <div className="spinner-blade"></div>
      <div className="spinner-blade"></div>
      <div className="spinner-blade"></div>
      <div className="spinner-blade"></div>
      <div className="spinner-blade"></div>
      <div className="spinner-blade"></div>
      <div className="spinner-blade"></div>
      <div className="spinner-blade"></div>
      <div className="spinner-blade"></div>
    </div>
  );
};

export default ButtonLoader;
