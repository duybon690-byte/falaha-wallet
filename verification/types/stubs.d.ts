// Minimal declaration stubs so `tsc --strict` can check the project's own code offline.
// They deliberately type library surfaces loosely; real types come from npm install.
declare module "react" {
  export type ReactNode = any;
  export type ReactElement = any;
  export type ElementType = any;
  export type FormEvent<T = any> = { preventDefault(): void; currentTarget: T };
  export type KeyboardEvent<T = any> = { key: string; preventDefault(): void; currentTarget: T };
  export type RefObject<T> = { current: T };
  export type SetStateAction<S> = S | ((prev: S) => S);
  export function useState<S>(init: S | (() => S)): [S, (v: SetStateAction<S>) => void];
  export function useState<S = undefined>(): [S | undefined, (v: SetStateAction<S | undefined>) => void];
  export function useEffect(fn: () => void | (() => void), deps?: readonly unknown[]): void;
  export function useLayoutEffect(fn: () => void | (() => void), deps?: readonly unknown[]): void;
  export function useRef<T>(init: T): { current: T };
  export function useRef<T>(init: T | null): RefObject<T | null>;
  export function useId(): string;
  export function useCallback<T extends (...a: any[]) => any>(fn: T, deps: readonly unknown[]): T;
  export function useMemo<T>(fn: () => T, deps: readonly unknown[]): T;
}
declare module "next" {
  export type Metadata = {
    metadataBase?: URL; title?: string | { default: string; template: string }; description?: string;
    applicationName?: string; keywords?: string[]; authors?: { name: string; url?: string }[];
    creator?: string; publisher?: string; alternates?: { canonical?: string };
    openGraph?: Record<string, unknown>; twitter?: Record<string, unknown>;
    robots?: { index?: boolean; follow?: boolean }; formatDetection?: Record<string, boolean>;
  };
  export type Viewport = { themeColor?: string; colorScheme?: string; width?: string; initialScale?: number };
  export type NextConfig = { output?: "export" | "standalone"; trailingSlash?: boolean; images?: { unoptimized?: boolean }; poweredByHeader?: boolean; reactStrictMode?: boolean };
  export namespace MetadataRoute {
    type Robots = { rules: { userAgent: string; allow?: string; disallow?: string }[]; sitemap?: string; host?: string };
    type Sitemap = { url: string; lastModified?: Date; changeFrequency?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never"; priority?: number }[];
  }
}
declare module "next/font/local" {
  type Src = { path: string; weight?: string; style?: string };
  export default function localFont(o: { src: Src[] | string; variable?: string; display?: string; preload?: boolean }): { className: string; variable: string };
}
declare module "framer-motion" {
  export class MotionValue<T = number> { get(): T; set(v: T): void }
  export const motion: Record<string, any>;
  export function AnimatePresence(p: { children?: any; initial?: boolean; mode?: "sync" | "wait" | "popLayout" }): any;
  export function MotionConfig(p: { children?: any; reducedMotion?: "user" | "always" | "never" }): any;
  export function useScroll(o?: { target?: { current: HTMLElement | null }; offset?: string[] }): { scrollYProgress: MotionValue<number>; scrollY: MotionValue<number> };
  export function useTransform(v: MotionValue<number>, input: number[], output: number[]): MotionValue<number>;
  export function useReducedMotion(): boolean | null;
}
declare module "lucide-react" {
  type Icon = (p: { size?: number; strokeWidth?: number; className?: string; "aria-hidden"?: boolean }) => any;
  export const Menu: Icon, X: Icon, Plus: Icon, Info: Icon, CircleAlert: Icon, Check: Icon;
}
declare module "*.css";
