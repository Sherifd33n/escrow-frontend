import {
  Children,
  cloneElement,
  createContext,
  isValidElement,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

/* ==========================================================================
   Animate.jsx  –  one component to animate everything.
   No dependencies, no Tailwind config. Works with React 17+.

   <Animate variant="fade-up" delay={100}>…</Animate>
   <AnimateGroup stagger={100}> <Animate/> <Animate/> </AnimateGroup>
   ========================================================================== */

/* --------------------------------------------------------------------------
   1. VARIANTS  – add / edit animations here.
   Each variant is a function: (distance) => [hiddenStyle, visibleStyle]
   -------------------------------------------------------------------------- */
const SHOWN = { opacity: 1, transform: "none", filter: "none" };

export const variants = {
  none: () => [{}, {}],

  // Fades
  fade: () => [{ opacity: 0 }, { opacity: 1 }],
  "fade-up": (d) => [
    { opacity: 0, transform: `translate3d(0, ${d}px, 0)` },
    SHOWN,
  ],
  "fade-down": (d) => [
    { opacity: 0, transform: `translate3d(0, ${-d}px, 0)` },
    SHOWN,
  ],
  "from-left": (d) => [
    { opacity: 0, transform: `translate3d(${-d}px, 0, 0)` },
    SHOWN,
  ],
  "from-right": (d) => [
    { opacity: 0, transform: `translate3d(${d}px, 0, 0)` },
    SHOWN,
  ],

  // Scale
  "zoom-in": () => [{ opacity: 0, transform: "scale(0.92)" }, SHOWN],
  "zoom-out": () => [{ opacity: 0, transform: "scale(1.08)" }, SHOWN],
  pop: () => [{ opacity: 0, transform: "scale(0.85)" }, SHOWN], // pair with easing="spring"

  // Soft / premium
  "blur-in": (d) => [
    {
      opacity: 0,
      filter: "blur(12px)",
      transform: `translate3d(0, ${d / 2}px, 0)`,
    },
    SHOWN,
  ],
  "rotate-in": (d) => [
    {
      opacity: 0,
      transform: `translate3d(0, ${d}px, 0) rotate(-3deg)`,
      transformOrigin: "left bottom",
    },
    { ...SHOWN, transformOrigin: "left bottom" },
  ],

  // Line / divider grow
  "scale-x": () => [
    { transform: "scaleX(0)", transformOrigin: "left center" },
    { transform: "none", transformOrigin: "left center" },
  ],

  // Mask reveals (great for images / cards)
  "reveal-up": () => [
    { clipPath: "inset(100% 0% 0% 0%)" },
    { clipPath: "inset(-24px -24px -24px -24px)" },
  ],
  "reveal-left": () => [
    { clipPath: "inset(0% 100% 0% 0%)" },
    { clipPath: "inset(-24px -24px -24px -24px)" },
  ],
};

/* --------------------------------------------------------------------------
   2. EASINGS – pass a key (easing="spring") or any raw CSS easing string.
   -------------------------------------------------------------------------- */
export const EASE = {
  smooth: "cubic-bezier(0.22, 1, 0.36, 1)", // default, calm and premium
  soft: "cubic-bezier(0.25, 0.46, 0.45, 0.94)",
  spring: "cubic-bezier(0.34, 1.56, 0.64, 1)", // slight overshoot
  linear: "linear",
};

const PROPS = "opacity, transform, filter, clip-path";

/* --------------------------------------------------------------------------
   3. HELPERS
   -------------------------------------------------------------------------- */
function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = (e) => setReduced(e.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);
  return reduced;
}

// Returns [ref, visible]. trigger: "scroll" (when in view) | "load" (on mount)
function useReveal({ trigger, threshold, rootMargin, once, disabled }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (disabled) return;

    if (trigger === "load") {
      let id2;
      const id1 = requestAnimationFrame(() => {
        id2 = requestAnimationFrame(() => setVisible(true));
      });
      return () => {
        cancelAnimationFrame(id1);
        cancelAnimationFrame(id2);
      };
    }

    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          if (once) io.disconnect();
        } else if (!once) {
          setVisible(false);
        }
      },
      { threshold, rootMargin }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [trigger, threshold, rootMargin, once, disabled]);

  return [ref, visible];
}

const GroupContext = createContext(null);

/* --------------------------------------------------------------------------
   4. <Animate />
   Props
     variant   key from `variants`                      (default "fade-up")
     trigger   "scroll" | "load"                        (default "scroll")
     delay     ms                                       (default 0)
     duration  ms                                       (default 700)
     easing    key from EASE or CSS string              (default "smooth")
     distance  px travelled by fade / slide variants    (default 24)
     once      animate only the first time              (default true)
     threshold 0–1 of element that must be visible      (default 0.15)
     as        any tag or component                     (default "div")
   -------------------------------------------------------------------------- */
export function Animate({
  as: Tag = "div",
  variant,
  trigger = "scroll",
  delay = 0,
  duration,
  easing,
  distance,
  once = true,
  threshold = 0.15,
  rootMargin = "0px 0px -8% 0px",
  className,
  style,
  children,
  ...rest
}) {
  const group = useContext(GroupContext);
  const reduced = usePrefersReducedMotion();

  const [ref, ownVisible] = useReveal({
    trigger,
    threshold,
    rootMargin,
    once,
    disabled: !!group, // inside a group, the group decides when to reveal
  });

  const visible = reduced ? true : group ? group.visible : ownVisible;

  const v = variant ?? group?.variant ?? "fade-up";
  const d = distance ?? group?.distance ?? 24;
  const ms = duration ?? group?.duration ?? 700;
  const ease = easing ?? group?.easing ?? "smooth";

  const build = variants[v] ?? variants["fade-up"];
  const [hidden, shown] = build(d);

  return (
    <Tag
      ref={group ? undefined : ref}
      className={className}
      style={{
        ...(visible ? shown : hidden),
        transitionProperty: PROPS,
        transitionDuration: reduced ? "0ms" : `${ms}ms`,
        transitionTimingFunction: EASE[ease] ?? ease,
        transitionDelay: reduced ? "0ms" : `${delay}ms`,
        willChange: visible ? "auto" : "opacity, transform",
        ...style,
      }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/* --------------------------------------------------------------------------
   5. <AnimateGroup />  – staggers every direct <Animate> child.
   Props: stagger (ms between children), delay (ms before first child),
          plus defaults for variant / duration / easing / distance,
          trigger, once, threshold, as, className.
   -------------------------------------------------------------------------- */
export function AnimateGroup({
  as: Tag = "div",
  variant,
  trigger = "scroll",
  stagger = 100,
  delay = 0,
  duration,
  easing,
  distance,
  once = true,
  threshold = 0.15,
  rootMargin = "0px 0px -8% 0px",
  className,
  children,
  ...rest
}) {
  const [ref, visible] = useReveal({
    trigger,
    threshold,
    rootMargin,
    once,
    disabled: false,
  });

  let index = 0;
  const staggered = Children.map(children, (child) => {
    if (isValidElement(child) && child.type === Animate) {
      const i = index++;
      return cloneElement(child, {
        delay: delay + i * stagger + (child.props.delay ?? 0),
      });
    }
    return child;
  });

  return (
    <GroupContext.Provider
      value={{ visible, variant, duration, easing, distance }}
    >
      <Tag ref={ref} className={className} {...rest}>
        {staggered}
      </Tag>
    </GroupContext.Provider>
  );
}

export default Animate;
