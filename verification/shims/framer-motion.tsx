/**
 * Offline stand-in for the subset of the framer-motion API used by the Falaha site.
 * Used ONLY by the local verification harness (framer-motion can't be installed offline).
 * Supports: motion.<el>, variants (+ propagation), initial/animate/exit, whileInView/whileHover/whileTap,
 * keyframes, repeat, cubic-bezier easing, AnimatePresence, MotionConfig, useScroll, useTransform,
 * useReducedMotion, MotionValue styles, SVG pathLength.
 */
import React, { createContext, forwardRef, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

const isBrowser = typeof window !== "undefined";
const useIsoLayoutEffect = isBrowser ? useLayoutEffect : useEffect;

/* ----------------------------- MotionValue ----------------------------- */
export class MotionValue<T = number> {
  private v: T;
  private subs = new Set<(v: T) => void>();
  constructor(v: T) {
    this.v = v;
  }
  get() {
    return this.v;
  }
  set(v: T) {
    this.v = v;
    this.subs.forEach((s) => s(v));
  }
  on(_e: "change", cb: (v: T) => void) {
    this.subs.add(cb);
    return () => this.subs.delete(cb);
  }
}
const isMV = (v: unknown): v is MotionValue<any> => v instanceof MotionValue;

export function useMotionValue<T>(v: T) {
  return useState(() => new MotionValue(v))[0];
}

export function useTransform(mv: MotionValue<number>, input: number[], output: number[]) {
  const map = (x: number) => {
    if (x <= input[0]) return output[0];
    if (x >= input[input.length - 1]) return output[output.length - 1];
    for (let i = 0; i < input.length - 1; i++) {
      if (x >= input[i] && x <= input[i + 1]) {
        const t = (x - input[i]) / (input[i + 1] - input[i] || 1);
        return output[i] + (output[i + 1] - output[i]) * t;
      }
    }
    return output[0];
  };
  const out = useState(() => new MotionValue(map(mv.get())))[0];
  const key = input.join() + "|" + output.join();
  useEffect(() => {
    out.set(map(mv.get()));
    return mv.on("change", (v) => out.set(map(v)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mv, key]);
  return out;
}

function parseEdge(s: string, size: number) {
  if (s === "start") return 0;
  if (s === "end") return size;
  if (s === "center") return size / 2;
  if (s.endsWith("%")) return (parseFloat(s) / 100) * size;
  if (s.endsWith("px")) return parseFloat(s);
  return parseFloat(s) * size;
}

export function useScroll(opts: { target?: React.RefObject<HTMLElement | null>; offset?: string[] } = {}) {
  const scrollYProgress = useMotionValue(0);
  const scrollY = useMotionValue(0);
  useEffect(() => {
    const offset = opts.offset ?? ["start end", "end start"];
    const update = () => {
      scrollY.set(window.scrollY);
      const el = opts.target?.current;
      if (!el) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        scrollYProgress.set(max > 0 ? window.scrollY / max : 0);
        return;
      }
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const [a, b] = offset.map((o) => o.split(" "));
      const topA = parseEdge(a[1], vh) - parseEdge(a[0], r.height);
      const topB = parseEdge(b[1], vh) - parseEdge(b[0], r.height);
      const p = (topA - r.top) / (topA - topB || 1);
      scrollYProgress.set(Math.max(0, Math.min(1, p)));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return { scrollYProgress, scrollY };
}

/* ---------------------------- Reduced motion --------------------------- */
const ConfigContext = createContext<{ reducedMotion: "user" | "always" | "never" }>({ reducedMotion: "never" });

export function MotionConfig({ reducedMotion = "never", children }: { reducedMotion?: "user" | "always" | "never"; children: React.ReactNode; transition?: unknown }) {
  return <ConfigContext.Provider value={{ reducedMotion }}>{children}</ConfigContext.Provider>;
}

function prefersReduced() {
  return isBrowser && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function useReducedMotion() {
  const [r, setR] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setR(mq.matches);
    const on = () => setR(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return r;
}

/* ------------------------------- Easing -------------------------------- */
function bezier(x1: number, y1: number, x2: number, y2: number) {
  const A = (a: number, b: number) => 1 - 3 * b + 3 * a;
  const B = (a: number, b: number) => 3 * b - 6 * a;
  const Cc = (a: number) => 3 * a;
  const calc = (t: number, a: number, b: number) => ((A(a, b) * t + B(a, b)) * t + Cc(a)) * t;
  const slope = (t: number, a: number, b: number) => 3 * A(a, b) * t * t + 2 * B(a, b) * t + Cc(a);
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const s = slope(t, x1, x2);
      if (Math.abs(s) < 1e-6) break;
      t -= (calc(t, x1, x2) - x) / s;
    }
    return calc(Math.max(0, Math.min(1, t)), y1, y2);
  };
}
const EASES: Record<string, (t: number) => number> = {
  linear: (t) => t,
  easeIn: bezier(0.42, 0, 1, 1),
  easeOut: bezier(0, 0, 0.58, 1),
  easeInOut: bezier(0.42, 0, 0.58, 1),
};
const easeFn = (e: unknown) => (Array.isArray(e) ? bezier(e[0], e[1], e[2], e[3]) : EASES[e as string] ?? EASES.easeOut);

/* ------------------------------- Values -------------------------------- */
type Target = Record<string, any>;
const TRANSFORM_KEYS = ["x", "y", "scale", "scaleX", "scaleY", "rotate", "skewX"];

function parseVal(v: any): { n: number[]; tpl: string } {
  if (typeof v === "number") return { n: [v], tpl: "#" };
  const n: number[] = [];
  const tpl = String(v).replace(/-?\d*\.?\d+(e-?\d+)?/g, (m) => {
    n.push(parseFloat(m));
    return "#";
  });
  return { n, tpl };
}
function fmt(p: { n: number[]; tpl: string }, nums: number[]) {
  if (p.tpl === "#") return nums[0];
  let i = 0;
  return p.tpl.replace(/#/g, () => String(+nums[i++].toFixed(4)));
}
function mix(a: any, b: any, t: number) {
  const pa = parseVal(a);
  const pb = parseVal(b);
  if (pa.tpl !== pb.tpl) {
    // allow 0 <-> "x%" etc.
    if (pa.tpl === "#" && pb.n.length === 1) return fmt(pb, [pa.n[0] + (pb.n[0] - pa.n[0]) * t]);
    if (pb.tpl === "#" && pa.n.length === 1) return fmt(pa, [pa.n[0] + (pb.n[0] - pa.n[0]) * t]);
    return t < 1 ? a : b;
  }
  return fmt(pb, pb.n.map((nb, i) => (pa.n[i] ?? 0) + (nb - (pa.n[i] ?? 0)) * t));
}
const DEFAULTS: Target = { x: 0, y: 0, scale: 1, scaleX: 1, scaleY: 1, rotate: 0, skewX: 0, opacity: 1, pathLength: 1 };
const unit = (v: any, u: string) => (typeof v === "number" ? `${v}${u}` : v);

function stateToStyle(s: Target, isPath: boolean): Record<string, any> {
  const st: Record<string, any> = {};
  const parts: string[] = [];
  if (s.x !== undefined && s.x !== 0 && s.x !== "0%") parts.push(`translateX(${unit(s.x, "px")})`);
  if (s.y !== undefined && s.y !== 0 && s.y !== "0%") parts.push(`translateY(${unit(s.y, "px")})`);
  if (s.scale !== undefined && s.scale !== 1) parts.push(`scale(${s.scale})`);
  if (s.scaleX !== undefined && s.scaleX !== 1) parts.push(`scaleX(${s.scaleX})`);
  if (s.scaleY !== undefined && s.scaleY !== 1) parts.push(`scaleY(${s.scaleY})`);
  if (s.rotate !== undefined && s.rotate !== 0) parts.push(`rotate(${unit(s.rotate, "deg")})`);
  if (s.skewX !== undefined && s.skewX !== 0) parts.push(`skewX(${unit(s.skewX, "deg")})`);
  if (TRANSFORM_KEYS.some((k) => k in s)) st.transform = parts.length ? parts.join(" ") : "none";
  if (s.opacity !== undefined) st.opacity = s.opacity;
  if (s.filter !== undefined) st.filter = s.filter;
  if (s.height !== undefined) st.height = unit(s.height, "px");
  if (s.width !== undefined) st.width = unit(s.width, "px");
  if (isPath && s.pathLength !== undefined) {
    st.strokeDasharray = "1 1";
    st.strokeDashoffset = String(1 - s.pathLength);
  }
  return st;
}

function resolveDef(def: any, variants: any, custom: any): Target | undefined {
  if (def === undefined || def === false || def === null) return undefined;
  if (typeof def === "string") {
    const v = variants?.[def];
    return typeof v === "function" ? v(custom) : v;
  }
  return def;
}

/* --------------------------- Animation engine -------------------------- */
type Running = { cancel: () => void };

function animate(
  el: HTMLElement | SVGElement,
  state: Target,
  target: Target,
  baseTransition: any,
  isPath: boolean,
  reduced: boolean,
  onDone?: () => void,
): Running {
  const { transition: tOverride, ...values } = target;
  const trans = { ...(baseTransition || {}), ...(tOverride || {}) };
  const keys = Object.keys(values);
  let cancelled = false;
  let pending = keys.length;
  const timers: number[] = [];
  const frames: number[] = [];
  if (!keys.length) {
    onDone?.();
    return { cancel() {} };
  }
  const finishOne = () => {
    pending--;
    if (pending === 0 && !cancelled) onDone?.();
  };
  for (const key of keys) {
    const kt = { ...trans, ...(trans[key] || {}) };
    const duration = reduced ? 0 : (kt.duration ?? 0.4) * 1000;
    const delay = reduced ? 0 : (kt.delay ?? 0) * 1000;
    const ease = easeFn(kt.ease);
    const repeat = reduced ? 0 : kt.repeat ?? 0;
    let to = values[key];
    let frames0: any[];
    let from = state[key] ?? DEFAULTS[key] ?? 0;
    const autoTo = to === "auto" && key === "height";
    if (autoTo) to = (el as HTMLElement).scrollHeight;
    if (from === "auto" && key === "height") from = (el as HTMLElement).offsetHeight;
    frames0 = Array.isArray(to) ? to : [from, to];
    const run = () => {
      const start = performance.now();
      const tick = (now: number) => {
        if (cancelled) return;
        const raw = duration === 0 ? 1 : Math.min(1, (now - start) / duration);
        const e = ease(raw);
        const segs = frames0.length - 1;
        const pos = e * segs;
        const i = Math.min(segs - 1, Math.floor(pos));
        state[key] = mix(frames0[i], frames0[i + 1], pos - i);
        Object.assign((el as HTMLElement).style, stateToStyle(state, isPath));
        if (raw < 1) frames.push(requestAnimationFrame(tick));
        else if (repeat === Infinity || repeat > 0) frames.push(requestAnimationFrame(() => run()));
        else {
          if (autoTo) {
            state[key] = "auto";
            Object.assign((el as HTMLElement).style, stateToStyle(state, isPath));
          }
          finishOne();
        }
      };
      frames.push(requestAnimationFrame(tick));
    };
    if (delay) timers.push(window.setTimeout(run, delay));
    else run();
  }
  return {
    cancel() {
      cancelled = true;
      timers.forEach(clearTimeout);
      frames.forEach(cancelAnimationFrame);
    },
  };
}

/* ------------------------------ Contexts ------------------------------- */
type VariantCtx = { label?: string; initialLabel?: string | false; custom?: any; skipInitial?: boolean } | null;
const VariantContext = createContext<VariantCtx>(null);
type Presence = { isPresent: boolean; onExitComplete: () => void; initial: boolean } | null;
const PresenceContext = createContext<Presence>(null);

/* --------------------------- Motion component -------------------------- */
const MOTION_PROPS = new Set([
  "initial", "animate", "exit", "variants", "transition", "whileInView", "whileHover", "whileTap", "viewport",
  "custom", "layoutId", "layout", "onAnimationComplete",
]);

function makeMotion(tag: string) {
  const isPath = tag === "path" || tag === "circle" || tag === "line" || tag === "polyline";
  const Comp = forwardRef<any, any>(function Motion(props, fwdRef) {
    const parent = useContext(VariantContext);
    const presence = useContext(PresenceContext);
    const config = useContext(ConfigContext);
    const ref = useRef<any>(null);
    const {
      initial, animate: animateProp, exit, variants, transition, whileInView, whileHover, whileTap,
      viewport, custom, style, children, ...rest
    } = props;
    for (const k of Object.keys(rest)) if (MOTION_PROPS.has(k)) delete rest[k];

    const followsParent = !!variants && animateProp === undefined && initial === undefined && whileInView === undefined && !!parent;
    const customVal = custom ?? parent?.custom;
    const skipInitial = initial === false || (presence ? !presence.initial : false) || (followsParent && parent?.skipInitial);

    // Base (animate) definition.
    const baseDef = followsParent ? parent!.label : animateProp;
    const initialDef = followsParent ? parent!.initialLabel : initial;

    // Split style into static + motion values.
    const { mvStyle, staticStyle, motionStatic } = useMemo(() => {
      const mvStyle: Record<string, MotionValue<any>> = {};
      const staticStyle: Record<string, any> = {};
      const motionStatic: Target = {};
      for (const [k, v] of Object.entries(style || {})) {
        if (isMV(v)) mvStyle[k] = v;
        else if (TRANSFORM_KEYS.includes(k)) motionStatic[k] = v;
        else staticStyle[k] = v;
      }
      return { mvStyle, staticStyle, motionStatic };
    }, [style]);

    // Initial state (shared by SSR and the first client render).
    const stateRef = useRef<Target | null>(null);
    if (!stateRef.current) {
      const startDef = skipInitial ? baseDef : initialDef ?? baseDef;
      const t = resolveDef(startDef, variants, customVal) || {};
      const { transition: _t, ...vals } = t;
      const s: Target = { ...motionStatic };
      for (const [k, v] of Object.entries(vals)) s[k] = Array.isArray(v) ? v[0] : v;
      for (const [k, mv] of Object.entries(mvStyle)) s[k] = mv.get();
      stateRef.current = s;
    }
    const [initialStyle] = useState(() => ({ ...staticStyle, ...stateToStyle(stateRef.current!, isPath) }));

    const [inView, setInView] = useState(false);
    const [hover, setHover] = useState(false);
    const [tap, setTap] = useState(false);

    const currentLabelOrDef = (() => {
      if (presence && !presence.isPresent && exit !== undefined) return exit;
      if (whileTap && tap) return { __merge: true, def: whileTap };
      if (whileHover && hover) return whileHover;
      if (whileInView && inView) return whileInView;
      return baseDef;
    })();

    const running = useRef<Running | null>(null);
    const mounted = useRef(false);
    const reduced = config.reducedMotion === "always" || (config.reducedMotion === "user" && prefersReduced());

    const targetKey = JSON.stringify([currentLabelOrDef, customVal, presence?.isPresent]);
    useIsoLayoutEffect(() => {
      const el = ref.current;
      if (!el) return;
      if (isPath && !el.getAttribute("pathLength")) el.setAttribute("pathLength", "1");
      const first = !mounted.current;
      mounted.current = true;
      let def: any = currentLabelOrDef;
      let target: Target | undefined;
      if (def && def.__merge) {
        target = resolveDef(def.def, variants, customVal);
      } else {
        target = resolveDef(def, variants, customVal);
      }
      if (!target) {
        // Leaving a tap state with no base: restore defaults for tapped keys.
        if (whileTap && !tap) target = Object.fromEntries(Object.keys(resolveDef(whileTap, variants, customVal) || {}).map((k) => [k, DEFAULTS[k] ?? 0]));
        else return;
      } else if (whileTap && !tap && !whileHover) {
        const tk = Object.keys(resolveDef(whileTap, variants, customVal) || {});
        target = { ...Object.fromEntries(tk.map((k) => [k, DEFAULTS[k] ?? 0])), ...target };
      }
      if (first && skipInitial && !(presence && !presence.isPresent)) {
        const { transition: _t, ...vals } = target;
        for (const [k, v] of Object.entries(vals)) stateRef.current![k] = Array.isArray(v) ? v[v.length - 1] : v;
        if (!Object.values(vals).some(Array.isArray)) {
          Object.assign(el.style, stateToStyle(stateRef.current!, isPath));
          return;
        }
      }
      running.current?.cancel();
      const exiting = presence && !presence.isPresent && exit !== undefined;
      running.current = animate(el, stateRef.current!, target, transition, isPath, reduced, () => {
        if (exiting) presence!.onExitComplete();
        props.onAnimationComplete?.();
      });
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [targetKey]);

    useEffect(() => () => running.current?.cancel(), []);

    // Exit with no exit animation.
    useEffect(() => {
      if (presence && !presence.isPresent && exit === undefined) presence.onExitComplete();
    }, [presence, exit]);

    // MotionValue styles.
    useEffect(() => {
      const el = ref.current;
      if (!el) return;
      const unsubs = Object.entries(mvStyle).map(([k, mv]) =>
        mv.on("change", (v) => {
          stateRef.current![k] = v;
          Object.assign(el.style, stateToStyle(stateRef.current!, isPath));
        }),
      );
      for (const [k, mv] of Object.entries(mvStyle)) stateRef.current![k] = mv.get();
      Object.assign(el.style, stateToStyle(stateRef.current!, isPath));
      return () => unsubs.forEach((u) => u());
    }, [mvStyle]);

    // whileInView.
    useEffect(() => {
      if (!whileInView) return;
      const el = ref.current;
      const amount = viewport?.amount ?? 0;
      const io = new IntersectionObserver(
        ([e]) => {
          if (e.isIntersecting) {
            setInView(true);
            if (viewport?.once) io.disconnect();
          } else if (!viewport?.once) setInView(false);
        },
        { threshold: typeof amount === "number" ? amount : amount === "all" ? 1 : 0.5 },
      );
      io.observe(el);
      return () => io.disconnect();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [!!whileInView]);

    const handlers: Record<string, any> = {};
    if (whileHover) {
      handlers.onPointerEnter = (e: any) => {
        if (e.pointerType !== "touch") setHover(true);
        rest.onPointerEnter?.(e);
      };
      handlers.onPointerLeave = (e: any) => {
        setHover(false);
        rest.onPointerLeave?.(e);
      };
    }
    if (whileTap) {
      handlers.onPointerDown = (e: any) => {
        setTap(true);
        rest.onPointerDown?.(e);
      };
      const up = () => setTap(false);
      handlers.onPointerUp = up;
      handlers.onPointerLeave = (e: any) => {
        up();
        if (whileHover) setHover(false);
        rest.onPointerLeave?.(e);
      };
    }

    const setRefs = (node: any) => {
      ref.current = node;
      if (typeof fwdRef === "function") fwdRef(node);
      else if (fwdRef) (fwdRef as any).current = node;
    };

    // Label for children.
    const childLabel = (() => {
      const d = currentLabelOrDef && (currentLabelOrDef as any).__merge ? (currentLabelOrDef as any).def : currentLabelOrDef;
      return typeof d === "string" ? d : followsParent ? parent!.label : undefined;
    })();
    const childInitial = typeof initialDef === "string" || initialDef === false ? initialDef : followsParent ? parent!.initialLabel : undefined;
    const ctxValue = useMemo<VariantCtx>(
      () => (childLabel !== undefined ? { label: childLabel, initialLabel: childInitial, custom: customVal, skipInitial } : parent),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [childLabel, childInitial, customVal, skipInitial, parent],
    );

    const extraAttrs = isPath ? { pathLength: 1 } : {};
    return (
      <VariantContext.Provider value={ctxValue}>
        <PresenceContext.Provider value={null}>
          {React.createElement(tag, { ...rest, ...handlers, ...extraAttrs, ref: setRefs, style: initialStyle }, children)}
        </PresenceContext.Provider>
      </VariantContext.Provider>
    );
  });
  Comp.displayName = `motion.${tag}`;
  return Comp;
}

const cache: Record<string, any> = {};
export const motion: any = new Proxy(
  {},
  {
    get(_t, tag: string) {
      return (cache[tag] ??= makeMotion(tag));
    },
  },
);

/* --------------------------- AnimatePresence --------------------------- */
export function AnimatePresence({ children, initial = true }: { children?: React.ReactNode; initial?: boolean; mode?: string }) {
  const firstRender = useRef(true);
  const current = React.Children.toArray(children).filter(React.isValidElement) as React.ReactElement[];
  const [exiting, setExiting] = useState<Map<string, React.ReactElement>>(new Map());
  const prevRef = useRef<React.ReactElement[]>(current);

  const currentKeys = new Set(current.map((c) => String(c.key)));
  const removed = prevRef.current.filter((c) => !currentKeys.has(String(c.key)));
  useIsoLayoutEffect(() => {
    if (removed.length) {
      setExiting((m) => {
        const n = new Map(m);
        removed.forEach((r) => n.set(String(r.key), r));
        return n;
      });
    }
    prevRef.current = current;
    firstRender.current = false;
  });

  const all: React.ReactElement[] = [...current];
  const exitList = [...exiting.values(), ...removed].filter((e, i, arr) => !currentKeys.has(String(e.key)) && arr.findIndex((x) => x.key === e.key) === i);
  exitList.forEach((e) => all.push(e));

  return (
    <>
      {all.map((child) => {
        const key = String(child.key);
        const isPresent = currentKeys.has(key);
        return (
          <PresenceContext.Provider
            key={key}
            value={{
              isPresent,
              initial: firstRender.current ? initial : true,
              onExitComplete: () =>
                setExiting((m) => {
                  if (!m.has(key)) {
                    // finished before state registered
                    const n = new Map(m);
                    n.delete(key);
                    prevRef.current = prevRef.current.filter((c) => String(c.key) !== key);
                    return n;
                  }
                  const n = new Map(m);
                  n.delete(key);
                  return n;
                }),
            }}
          >
            {child}
          </PresenceContext.Provider>
        );
      })}
    </>
  );
}
