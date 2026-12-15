"use client";

import {
  memo,
  type RefObject,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  type Finger,
  fingerForKey,
  fingerParts,
  HOME_KEYS,
} from "@/lib/keyboard";

interface Props {
  boardRef: RefObject<HTMLElement | null>;
  targets: ReadonlyMap<Finger, string>;
}

interface Point {
  x: number;
  y: number;
}

interface Layout {
  width: number;
  height: number;
  keys: Map<string, Point>;
  at: (key: string) => Point;
}

// One unit is the measured key pitch. Mirror the same anatomy about F and J.
function measure(board: HTMLElement): Layout | null {
  const bounds = board.getBoundingClientRect();
  const keys = new Map<string, Point>();
  for (const key of board.querySelectorAll<HTMLElement>("[data-key]")) {
    const rect = key.getBoundingClientRect();
    const transform = getComputedStyle(key).transform;
    keys.set(key.dataset.key as string, {
      // Land just inside the near edge of a wide modifier.
      x:
        rect.left -
        bounds.left +
        (key.dataset.key === "SHIFTL"
          ? rect.width - rect.height * 0.6
          : key.dataset.key === "SHIFTR" || key.dataset.key === "ENTER"
            ? rect.height * 0.6
            : rect.width / 2),
      // Ignore the transient key-down translation when resizing.
      y:
        rect.top -
        bounds.top +
        rect.height / 2 -
        (transform === "none" ? 0 : new DOMMatrixReadOnly(transform).m42),
    });
  }
  function at(key: string) {
    const point = keys.get(key);
    if (!point) throw new Error(`Missing keyboard anchor ${key}`);
    return point;
  }
  const pitch = (at("J").x - at("F").x) / 3;
  if (!pitch) return null;
  for (const point of keys.values()) {
    point.x /= pitch;
    point.y /= pitch;
  }
  return {
    keys,
    at,
    width: bounds.width / pitch,
    height: bounds.height / pitch,
  };
}

interface Digit {
  id: Finger;
  base: Point;
  home: Point;
  radius: number;
  length: number;
}

const anatomy = {
  pinky: [-3.04, 1.67, 0.29, 2.49],
  ring: [-2.29, 1.84, 0.32, 2.88],
  middle: [-1.5, 1.98, 0.34, 3.13],
  index: [-0.68, 1.96, 0.33, 2.93],
  thumb: [-0.19, 3.32, 0.36, 2.24],
} as const;

const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const wrist = { x: -2.36, y: 4.2 };

function rotate(p: Point, angle: number): Point {
  const x = p.x - wrist.x;
  const y = p.y - wrist.y;
  return {
    x: wrist.x + x * Math.cos(angle) - y * Math.sin(angle),
    y: wrist.y + x * Math.sin(angle) + y * Math.cos(angle),
  };
}

interface Pose {
  shift: Point;
  turn: number;
  tips: Point[];
  active: number;
}

// Move the wrist only for the excess reach beyond comfortable extension,
// flexion or lateral spread. Keep the other fingertips planted where possible.
function solve(digits: Digit[], active: number, target?: Point): Pose {
  const shift = { x: 0, y: 0 };
  let turn = 0;
  if (target && digits[active].id !== "thumb") {
    const { base, length } = digits[active];
    const dx = target.x - base.x;
    const dy = base.y - target.y;
    const spread = Math.atan2(dx, dy);
    turn =
      clamp((spread - 0.34) * 0.24, -0.14, 0.14) *
      clamp(distance(digits[active].home, target) - 1, 0, 1);
    const angle = clamp(
      spread,
      turn - 0.43,
      turn +
        (target.y > 0.5 && !digits[active].id.endsWith("-index") ? 0.55 : 0.73),
    );
    const reach = clamp(Math.hypot(dx, dy), length * 0.34, length * 0.96);
    const pivot = rotate(base, turn);
    shift.x = target.x - pivot.x - reach * Math.sin(angle);
    shift.y = target.y - pivot.y + reach * Math.cos(angle);
  }
  const tips = digits.map(({ base, home, length, id }, i) => {
    if (i === active && target) return target;
    const pivot = rotate(base, turn);
    const dx = pivot.x + shift.x - base.x;
    const dy = pivot.y + shift.y - base.y;
    const slack = id === "thumb" ? 0.36 : 0.24;
    // Let the index pass above the thumb on a low inward reach.
    const tuck =
      id === "thumb" && target && digits[active].id.endsWith("-index")
        ? clamp(target.x - 0.85, 0, 0.46) * clamp(target.y, 0, 1)
        : 0;
    return {
      x: Math.min(
        id === "thumb" ? 1.03 : Infinity,
        home.x + dx - clamp(dx, -slack, slack),
      ),
      y:
        home.y +
        tuck +
        dy -
        clamp(
          dy,
          base.y - home.y - length * 0.86,
          Math.min(
            id === "thumb" ? 0.23 : 0.32,
            base.y - home.y - length * 0.41,
          ),
        ),
    };
  });
  const pose = { shift, turn, tips, active };
  separate(digits, pose);
  return pose;
}

function jointBase(d: Digit, pose: Pose) {
  const pivot = rotate(d.base, pose.turn);
  return { x: pivot.x + pose.shift.x, y: pivot.y + pose.shift.y };
}

// Work outwards from the reaching finger. A fingertip may be clear of its
// neighbour's tip but still intersect the shaft of a longer finger.
function separate(digits: Digit[], pose: Pose) {
  const order = digits
    .map((_, i) => i)
    .filter((i) => digits[i].id !== "thumb")
    .sort((a, b) => digits[a].base.x - digits[b].base.x);
  const focus = order.indexOf(pose.active);
  if (focus < 0) return;
  const bases = digits.map((d) => jointBase(d, pose));
  for (const direction of [-1, 1]) {
    for (let j = focus; order[j + direction] !== undefined; j += direction) {
      const a = order[j],
        b = order[j + direction];
      const gap = Math.max(0.71, digits[a].radius + digits[b].radius + 0.065);
      // The closest point of two non-crossing segments is at an endpoint.
      for (const [tip, line] of [
        [a, b],
        [b, a],
      ]) {
        const p = pose.tips[tip],
          start = bases[line],
          end = pose.tips[line];
        const dx = end.x - start.x,
          dy = end.y - start.y;
        const t = clamp(
          ((p.x - start.x) * dx + (p.y - start.y) * dy) / (dx * dx + dy * dy),
          0,
          1,
        );
        const q = mix(start, end, t);
        const needed = Math.sqrt(Math.max(0, gap * gap - (p.y - q.y) ** 2));
        const space = direction * (tip === a ? q.x - p.x : p.x - q.x);
        if (needed > 0 && space < needed) {
          pose.tips[b].x +=
            (direction * (needed - space)) /
            (line === b ? Math.max(0.45, t) : 1);
        }
      }
    }
  }
}

function hand(layout: Layout, side: "l" | "r", targets: Props["targets"]) {
  const sign = side === "l" ? 1 : -1;
  const origin = layout.at(side === "l" ? "F" : "J");
  function local(key: string) {
    const p = layout.at(key);
    return { x: (p.x - origin.x) * sign, y: p.y - origin.y };
  }
  const digits: Digit[] = [];
  for (const key of HOME_KEYS) {
    const id = fingerForKey(key);
    if (!id?.startsWith(side)) continue;
    const [x, y, radius, length] = anatomy[fingerParts(id).column];
    digits.push({ id, base: { x, y }, home: local(key), radius, length });
  }
  const [x, y, radius, length] = anatomy.thumb;
  digits.push({
    id: "thumb",
    base: { x, y },
    home: { x: 0.82, y: local("SPACE").y },
    radius,
    length,
  });
  const active = digits.findIndex(
    ({ id }) => targets.has(id) && (id !== "thumb" || side === "r"),
  );
  const key = active < 0 ? undefined : targets.get(digits[active].id);
  const target = key && layout.keys.has(key) ? local(key) : undefined;
  if (target && key === "SPACE") target.x = 1.05;
  return {
    digits,
    transform: `translate(${origin.x} ${origin.y}) scale(${sign} 1)`,
    pose: solve(digits, active, target),
  };
}

function mix(a: Point, b: Point, t: number) {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

function interpolate(from: Pose, to: Pose, elapsed: number): Pose {
  const ease = (ms: number) => 1 - (1 - Math.min(1, elapsed / ms)) ** 3;
  const t = ease(180);
  const tips = to.tips.map((end, i) => {
    const start = from.tips[i];
    const tip = mix(start, end, t);
    // A lifting fingertip curls in slightly before settling on the cap.
    tip.y +=
      Math.sin(t * Math.PI) * Math.min(0.14, distance(start, end) * 0.09);
    return tip;
  });
  return {
    shift: mix(from.shift, to.shift, t),
    turn: from.turn + (to.turn - from.turn) * t,
    tips,
    active: to.active,
  };
}

// Project the fixed-length phalanges into the keyboard plane. Increasing
// joint flexion foreshortens the distal segments first.
function joints(digit: Digit, span: number) {
  const bones = [0.46, 0.3, 0.24];
  const angles = [0.48, 1.32, 1.85];
  let lo = 0,
    hi = 1.35;
  for (let step = 0; step < 12; step++) {
    const curl = (lo + hi) / 2;
    const projection = bones.reduce(
      (sum, b, i) => sum + b * Math.cos(angles[i] * curl),
      0,
    );
    if (projection * digit.length > span) lo = curl;
    else hi = curl;
  }
  const first = digit.length * bones[0] * Math.cos(angles[0] * lo);
  const second = first + digit.length * bones[1] * Math.cos(angles[1] * lo);
  return { first, second };
}

// Draw the thumb and palm as a single contour. Work in palm coordinates
// so the web and the heel stay smooth as the fingertip moves over Space.
function palmPath(thumb: Digit, tip: Point, pose: Pose) {
  const local = rotate(
    { x: tip.x - pose.shift.x, y: tip.y - pose.shift.y },
    -pose.turn,
  );
  const span = distance(thumb.base, local);
  const dx = (local.x - thumb.base.x) / span;
  const dy = (local.y - thumb.base.y) / span;
  const radius = thumb.radius * 0.84;
  // Offsets along and across the thumb, relative to the contact point.
  function point(along: number, across: number) {
    return `${local.x + along * dx - across * dy} ${local.y + along * dy + across * dx}`;
  }
  const bend = Math.min(0.52, span * 0.32);
  return `M-3.36 1.63 Q-3.08 1.43 -2.71 1.77 Q-2.37 1.49 -1.92 1.86 Q-1.57 1.56 -1.1 1.89 Q-.73 1.62 -.33 1.89
    C-.39 2.42 -.57 2.98 -.36 2.98
    S${point(-bend, -radius * 1.25)} ${point(0, -radius)}
    C${point(radius * 1.45, -radius * 0.72)} ${point(radius * 1.45, radius * 0.72)} ${point(0, radius)}
    C${point(-bend, radius * 1.28)} .28 3.34 -.22 3.73
    S-1.34 5.14 -2.35 7.5 H-5.28 C-3.17 4.24 -3.66 4.12 -3.36 1.63Z`;
}

function drawDigit(d: Digit, tip: Point, pose: Pose) {
  const base = jointBase(d, pose);
  const span = distance(base, tip);
  const angle = (Math.atan2(tip.x - base.x, base.y - tip.y) * 180) / Math.PI;
  const { first, second } = joints(d, span);
  const r = d.radius;
  const mid = Math.min(first, span * 0.67);
  const end = Math.min(second, span * 0.86);
  // Curled fingers bow outward at the middle joint.
  const bow =
    -0.095 * clamp(2 * (1 - span / d.length), 0, 1) * clamp(span / 1.65, 0, 1);
  const edge = (side: number) => {
    const x = r * side;
    return `M${x * 1.08} .12
      C${x} ${-mid * 0.4} ${bow + x} ${-mid * 0.7} ${bow + x} ${-mid}
      Q${bow + x} ${-end} ${x * 0.83} ${-span}
      C${x * 0.6} ${-span - r * 0.85} ${x * 0.35} ${-span - r * 0.91} 0 ${-span - r * 0.91}`;
  };
  return {
    id: d.id,
    left: edge(-1),
    right: edge(1),
    transform: `translate(${base.x} ${base.y}) rotate(${angle})`,
  };
}

const FingerShape = memo(function FingerShape(
  f: Omit<ReturnType<typeof drawDigit>, "id">,
) {
  return (
    <g transform={f.transform}>
      <path d={`${f.left} L0 .35 Z ${f.right} L0 .35 Z`} />
    </g>
  );
});

type Hands = ReturnType<typeof hand>[];

function Illustration({ hands }: { hands: Hands }) {
  const uid = useId();
  const current = useRef(hands);
  const [frame, setFrame] = useState(hands);
  useLayoutEffect(() => {
    const from = current.current;
    if (from === hands) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let request = 0;
    const start = performance.now();
    function tick() {
      const elapsed = performance.now() - start;
      const done = motion.matches || elapsed >= 180;
      current.current = done
        ? hands
        : hands.map((h, i) => {
            const pose = interpolate(from[i].pose, h.pose, elapsed);
            separate(h.digits, pose);
            return { ...h, pose };
          });
      setFrame(current.current);
      if (!done) request = requestAnimationFrame(tick);
    }
    if (motion.matches) tick();
    else request = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(request);
  }, [hands]);

  return (
    <>
      {frame.map(({ digits, pose, transform }) => {
        const shape = `${uid}-${digits[0].id}`;
        const thumb = digits.findIndex((d) => d.id === "thumb");
        const fingers = digits.flatMap((d, i) =>
          i === thumb ? [] : [drawDigit(d, pose.tips[i], pose)],
        );
        const active = pose.tips[pose.active];
        return (
          <g key={digits[0].id} transform={transform}>
            <defs>
              <g id={shape} className="mt-hand-skin">
                {fingers.map((f) => (
                  <FingerShape
                    key={f.id}
                    left={f.left}
                    right={f.right}
                    transform={f.transform}
                  />
                ))}
                <g
                  transform={`translate(${pose.shift.x} ${pose.shift.y}) rotate(${(pose.turn * 180) / Math.PI} ${wrist.x} ${wrist.y})`}
                >
                  <path d={palmPath(digits[thumb], pose.tips[thumb], pose)} />
                </g>
              </g>
              {/* Stroke just the outer silhouette so the palm and fingers share one contour. */}
              <mask
                id={`${shape}-outside`}
                maskUnits="userSpaceOnUse"
                x="-10"
                y="-6"
                width="20"
                height="18"
              >
                <rect x="-10" y="-6" width="20" height="18" fill="white" />
                <use href={`#${shape}`} fill="black" />
              </mask>
            </defs>
            <use href={`#${shape}`} className="mt-hand-fill" />
            <use
              href={`#${shape}`}
              mask={`url(#${shape}-outside)`}
              className="mt-hand-outline"
            />
            {active && (
              <circle
                className="mt-hand-pad"
                cx={active.x}
                cy={active.y}
                r={0.375}
              />
            )}
          </g>
        );
      })}
    </>
  );
}

export function HandOverlay({ boardRef, targets }: Props) {
  const [layout, setLayout] = useState<Layout | null>(null);
  // The ancestor board ref is attached after its children's layout effects.
  useEffect(() => {
    const board = boardRef.current;
    if (!board) return;
    const observer = new ResizeObserver(() => setLayout(measure(board)));
    observer.observe(board);
    return () => observer.disconnect();
  }, [boardRef]);
  const hands = useMemo(
    () =>
      layout ? [hand(layout, "l", targets), hand(layout, "r", targets)] : [],
    [layout, targets],
  );
  if (!layout) return null;
  return (
    <svg
      aria-hidden="true"
      className="mt-hands"
      viewBox={`0 0 ${layout.width} ${layout.height * 1.4}`}
      preserveAspectRatio="none"
    >
      <Illustration hands={hands} />
    </svg>
  );
}
