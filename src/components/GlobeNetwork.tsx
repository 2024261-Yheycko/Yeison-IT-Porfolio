import { useEffect, useRef } from "react";
import { REDUCED_MOTION_QUERY } from "@/hooks/usePrefersReducedMotion";

/** Props for {@link GlobeNetwork}. */
export interface GlobeNetworkProps {
  /** Colour of the points and lines. */
  color?: string;
  /** How many points to place on the sphere. */
  pointCount?: number;
  /** Rotation multiplier: 1 completes one turn in 60 seconds. */
  speed?: number;
  className?: string;
  /** Draw one still frame instead of animating (low-power devices). */
  staticScene?: boolean;
}

interface Point { x: number; y: number; z: number }
interface ProjectedPoint extends Point { depth: number; scale: number }
type Edge = [number, number];

const normalize = ({ x, y, z }: Point): Point => {
  const length = Math.hypot(x, y, z);
  return { x: x / length, y: y / length, z: z / length };
};

/** Share of points spread evenly over the sphere; the rest form three denser clusters. */
const UNIFORM_SHARE = 0.82;
/** Globe radius as a fraction of the smaller canvas side, leaving room for perspective and glow. */
const RADIUS_RATIO = 0.405;
/** Default number of points on the globe. */
const DEFAULT_POINT_COUNT = 450;

const buildNetwork = (count: number): { points: Point[]; edges: Edge[] } => {
  const points: Point[] = [];
  const uniformCount = Math.round(count * UNIFORM_SHARE);
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const jitter = () => (Math.random() - 0.5) * 0.085;
  for (let i = 0; i < uniformCount; i++) {
    const y = 1 - (2 * (i + 0.5)) / uniformCount;
    const radius = Math.sqrt(1 - y * y);
    const angle = i * goldenAngle;
    points.push(normalize({
      x: Math.cos(angle) * radius + jitter(),
      y: y + jitter(),
      z: Math.sin(angle) * radius + jitter(),
    }));
  }
  const clusters = [
    normalize({ x: 0.75, y: 0.4, z: 0.6 }),
    normalize({ x: -0.6, y: -0.5, z: 0.7 }),
    normalize({ x: 0.3, y: -0.7, z: -0.6 }),
  ];
  for (let i = uniformCount; i < count; i++) {
    const center = clusters[i % clusters.length];
    const spread = () => (Math.random() + Math.random() - 1) * 0.3;
    points.push(normalize({ x: center.x + spread(), y: center.y + spread(), z: center.z + spread() }));
  }
  const edges: Edge[] = [];
  const seen = new Set<string>();
  points.forEach((point, index) => {
    const neighbours = points
      .map((other, otherIndex) => ({
        index: otherIndex,
        distance: (point.x - other.x) ** 2 + (point.y - other.y) ** 2 + (point.z - other.z) ** 2,
      }))
      .filter(other => other.index !== index)
      .sort((a, b) => a.distance - b.distance)
      .slice(0, index % 3 === 0 ? 2 : 3);
    neighbours.forEach(other => {
      const a = Math.min(index, other.index);
      const b = Math.max(index, other.index);
      const key = `${a}:${b}`;
      if (!seen.has(key)) { seen.add(key); edges.push([a, b]); }
    });
  });
  return { points, edges };
};

/**
 * A slowly rotating globe of connected points, drawn on a 2D canvas. Each point links to its two
 * or three nearest neighbours, and the globe tilts a little towards the mouse.
 * It stops when off screen, when the tab is hidden, or with reduced motion.
 */
const GlobeNetwork = ({ color = "hsl(197 100% 50%)", pointCount = DEFAULT_POINT_COUNT, speed = 1, className = "", staticScene = false }: GlobeNetworkProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motion = window.matchMedia(REDUCED_MOTION_QUERY);
    const mobile = window.matchMedia("(max-width: 767px)");
    let network = buildNetwork(Math.max(4, Math.round(mobile.matches ? Math.min(pointCount, 150) : pointCount)));
    let width = 1;
    let height = 1;
    let angle = 0.35;
    let tiltX = 0;
    let tiltY = 0;
    let targetX = 0;
    let targetY = 0;
    let frame: number | null = null;
    let last = 0;
    let alive = true;
    let visible = typeof IntersectionObserver === "undefined";
    const hero = container.closest("section") ?? container;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const cosY = Math.cos(angle + tiltY);
      const sinY = Math.sin(angle + tiltY);
      const cosX = Math.cos(-0.18 + tiltX);
      const sinX = Math.sin(-0.18 + tiltX);
      const radius = Math.min(width, height) * RADIUS_RATIO;
      const projected: ProjectedPoint[] = network.points.map(point => {
        const x = point.x * cosY + point.z * sinY;
        const rotatedZ = point.z * cosY - point.x * sinY;
        const y = point.y * cosX - rotatedZ * sinX;
        const z = point.y * sinX + rotatedZ * cosX;
        const perspective = 3.5 / (3.5 - z);
        return { x: width / 2 + x * radius * perspective, y: height / 2 + y * radius * perspective,
          z, depth: (z + 1) / 2, scale: perspective };
      });
      ctx.strokeStyle = color;
      // Paint distant connections first so the front remains crisp.
      const orderedEdges = network.edges.map(([a, b]) => ({ a: projected[a], b: projected[b] }))
        .sort((a, b) => (a.a.z + a.b.z) - (b.a.z + b.b.z));
      orderedEdges.forEach(({ a, b }) => {
        const depth = (a.depth + b.depth) / 2;
        ctx.globalAlpha = 0.15 + Math.pow(depth, 2) * 0.5;
        ctx.lineWidth = 0.45 + depth * 0.55;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      });
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      projected.sort((a, b) => a.z - b.z).forEach(point => {
        ctx.globalAlpha = 0.15 + Math.pow(point.depth, 1.7) * 0.85;
        ctx.shadowBlur = point.depth > 0.82 ? 5 : 0;
        ctx.beginPath();
        ctx.arc(point.x, point.y, (0.65 + point.depth * 0.85) * point.scale, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(1, rect.width); height = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };
    const shouldAnimate = () => alive && visible && !document.hidden && !motion.matches && !staticScene;
    const stop = () => {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
    };
    const animate = (now: number) => {
      frame = null;
      if (!shouldAnimate()) return;
      if (now - last < 1000 / 30 - 0.1) { frame = requestAnimationFrame(animate); return; }
      const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
      last = now;
      angle = (angle + dt * speed * Math.PI * 2 / 60) % (Math.PI * 2);
      const ease = 1 - Math.exp(-dt * 4);
      tiltX += (targetX - tiltX) * ease;
      tiltY += (targetY - tiltY) * ease;
      draw();
      frame = requestAnimationFrame(animate);
    };
    const sync = () => {
      if (!shouldAnimate()) stop();
      else if (frame === null) { last = performance.now(); frame = requestAnimationFrame(animate); }
    };
    const onPointerMove = (event: PointerEvent) => {
      if (motion.matches || staticScene || event.pointerType === "touch") return;
      const rect = hero.getBoundingClientRect();
      const x = Math.max(-1, Math.min(1, (event.clientX - rect.left) / Math.max(1, rect.width) * 2 - 1));
      const y = Math.max(-1, Math.min(1, (event.clientY - rect.top) / Math.max(1, rect.height) * 2 - 1));
      targetX = -y * 0.09; targetY = x * 0.09;
    };
    const onPointerLeave = () => { targetX = 0; targetY = 0; };
    const onMobileChange = () => {
      network = buildNetwork(Math.max(4, Math.round(mobile.matches ? Math.min(pointCount, 150) : pointCount)));
      draw();
    };
    const onMotionChange = () => {
      if (motion.matches) { targetX = 0; targetY = 0; tiltX = 0; tiltY = 0; draw(); }
      sync();
    };
    const intersection = typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }) : null;
    const resizeObserver = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    resize();
    intersection?.observe(container);
    resizeObserver?.observe(container);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", onMotionChange);
    mobile.addEventListener("change", onMobileChange);
    hero.addEventListener("pointermove", onPointerMove as EventListener, { passive: true });
    hero.addEventListener("pointerleave", onPointerLeave);
    sync();

    return () => {
      alive = false; stop();
      intersection?.disconnect(); resizeObserver?.disconnect();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", onMotionChange);
      mobile.removeEventListener("change", onMobileChange);
      hero.removeEventListener("pointermove", onPointerMove as EventListener);
      hero.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [color, pointCount, speed, staticScene]);

  return <div ref={containerRef} aria-hidden="true" className={`relative w-full h-full ${className}`}>
    <canvas ref={canvasRef} className="block w-full h-full" />
  </div>;
};

export default GlobeNetwork;
