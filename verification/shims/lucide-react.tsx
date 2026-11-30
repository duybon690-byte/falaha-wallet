/** Offline stand-in for lucide-react, backed by the Lucide set bundled in react-icons (lu). */
import React from "react";
import { LuMenu, LuX, LuPlus, LuInfo, LuCircleAlert, LuCheck } from "react-icons/lu";

type P = { size?: number; strokeWidth?: number; className?: string; "aria-hidden"?: boolean | "true" | "false" };
const wrap = (I: any) => {
  const C = ({ size = 24, strokeWidth = 2, ...rest }: P) => <I size={size} strokeWidth={strokeWidth} {...rest} />;
  return C;
};
export const Menu = wrap(LuMenu);
export const X = wrap(LuX);
export const Plus = wrap(LuPlus);
export const Info = wrap(LuInfo);
export const CircleAlert = wrap(LuCircleAlert);
export const Check = wrap(LuCheck);
