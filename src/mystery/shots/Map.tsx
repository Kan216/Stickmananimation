import { useMemo } from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { geoMercator, geoPath, type GeoProjection } from "d3-geo";
import { feature } from "topojson-client";
import land50 from "world-atlas/countries-50m.json";
import land10 from "world-atlas/countries-10m.json";
import { C, F } from "../theme";
import { INOUT, mix, ramp, useShot } from "../lib";
import type { MapShot } from "../types";

type Box = [number, number, number, number];
const VIEW = { w: 1920, h: 1080 };
const STEPS = 8; // stretches of the zoom that share one set of outlines

/** SVG path of a country with points closer than `gap` to the last one left out. */
const outline = (projection: GeoProjection, shape: any, gap: number) => {
  let d = "";
  let [px, py] = [0, 0];
  const put = (cmd: string, x: number, y: number) => {
    d += `${cmd}${x.toFixed(3)},${y.toFixed(3)}`;
    [px, py] = [x, y];
  };
  const pen = {
    beginPath: () => undefined,
    arc: () => undefined,
    moveTo: (x: number, y: number) => put("M", x, y),
    lineTo: (x: number, y: number) => { if (Math.hypot(x - px, y - py) >= gap) put("L", x, y); },
    closePath: () => { d += "Z"; },
  };
  geoPath(projection, pen)(shape);
  return d;
};

/** Engraved chart: rings of shoreline, gold coast, and a red route drawn as it is told. */
export const MapView = ({ shot }: { shot: MapShot }) => {
  const { t, dur } = useShot();
  const { projection, near, zoom0 } = useMemo(() => {
    const ring = ([a, b, c, d]: Box) => ({ type: "MultiPoint" as const, coordinates: [[a, b], [c, d]] });
    const projection = geoMercator().fitExtent([[160, 90], [VIEW.w - 160, VIEW.h - 90]], ring(shot.to));
    const topo = (shot.detail === "10m" ? land10 : land50) as any;
    const all = (feature(topo, topo.objects.countries) as any).features as any[];
    const pad = Math.max(6, (shot.from[2] - shot.from[0]) * 0.8);
    const box: Box = [shot.from[0] - pad, shot.from[1] - pad, shot.from[2] + pad, shot.from[3] + pad];
    const hit = (f: any) => {
      let inside = false;
      const walk = (c: any): void => {
        if (inside) return;
        if (typeof c[0] === "number") inside = c[0] > box[0] && c[0] < box[2] && c[1] > box[1] && c[1] < box[3];
        else c.forEach(walk);
      };
      walk(f.geometry.coordinates);
      return inside;
    };
    const [x0, y0] = projection([shot.from[0], shot.from[3]])!;
    const [x1, y1] = projection([shot.from[2], shot.from[1]])!;
    const s = Math.min((VIEW.w - 320) / (x1 - x0), (VIEW.h - 180) / (y1 - y0));
    return { projection, near: all.filter(hit), zoom0: { s, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 } };
  }, [shot]);

  const firstCue = Math.min(...[...(shot.pins ?? []).map((p) => p.at), shot.route?.at ?? 99, dur * 0.6]);
  const k = ramp(t, 0.15, Math.max(1.1, firstCue - 0.1), INOUT);
  const zoomAt = (q: number) => Math.exp(mix(Math.log(zoom0.s), 0, q));
  const s = zoomAt(k) * (1 + 0.03 * (t / dur));
  const cx = mix(zoom0.cx, VIEW.w / 2, k);
  const cy = mix(zoom0.cy, VIEW.h / 2, k);
  // Coastlines are cut to what this stretch of the zoom can show and thinned to its scale:
  // drawing whole countries at full detail took four times as long as any other shot.
  const step = Math.min(STEPS - 1, Math.floor(k * STEPS));
  const coast = useMemo(() => {
    const at = (q: number) => ({ s: zoomAt(q), cx: mix(zoom0.cx, VIEW.w / 2, q), cy: mix(zoom0.cy, VIEW.h / 2, q) });
    const ends = [at(step / STEPS), at((step + 1) / STEPS)];
    const edge = (sign: 1 | -1, c: "cx" | "cy", size: number) => {
      const v = ends.map((e) => e[c] + (sign * (size / 2 + 80)) / e.s);
      return sign > 0 ? Math.max(...v) : Math.min(...v);
    };
    const cut = geoMercator().scale(projection.scale()).translate(projection.translate())
      .clipExtent([[edge(-1, "cx", VIEW.w), edge(-1, "cy", VIEW.h)], [edge(1, "cx", VIEW.w), edge(1, "cy", VIEW.h)]]);
    const finest = Math.max(ends[0].s, ends[1].s) * 1.03;
    return near.map((f) => ({ d: outline(cut, f, 0.35 / finest), ring: outline(cut, f, 2.5 / finest), home: f.properties.name === "Myanmar" })).filter((f) => f.d);
  }, [projection, near, zoom0, step]);
  const place = ([lon, lat]: [number, number]) => {
    const [x, y] = projection([lon, lat])!;
    return [VIEW.w / 2 + (x - cx) * s, VIEW.h / 2 + (y - cy) * s] as const;
  };
  const line = (pts: [number, number][]) => pts.map((p, i) => `${i ? "L" : "M"}${place(p).map((v) => v.toFixed(1)).join(",")}`).join("");
  const curve = (pts: [number, number][]) => {
    const q = pts.map(place);
    let d = `M${q[0][0]},${q[0][1]}`;
    for (let i = 1; i < q.length - 1; i++) d += ` Q${q[i][0]},${q[i][1]} ${(q[i][0] + q[i + 1][0]) / 2},${(q[i][1] + q[i + 1][1]) / 2}`;
    return `${d} L${q[q.length - 1][0]},${q[q.length - 1][1]}`;
  };
  const cold = shot.tone === "cold";
  const land = cold ? "#17353C" : "#33190F";
  const homeLand = cold ? "#21505A" : "#54291A";
  return (
    <AbsoluteFill style={{ backgroundColor: cold ? C.monsoon0 : "#0B1518" }}>
      <svg width={VIEW.w} height={VIEW.h} style={{ position: "absolute" }}>
        <defs>
          <pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
            <line x1="0" y1="0" x2="0" y2="9" stroke={C.leaf} strokeWidth="1" opacity="0.14" />
          </pattern>
          <radialGradient id="fade" cx="0.5" cy="0.5" r="0.5"><stop offset="0.45" stopColor="#fff" /><stop offset="1" stopColor="#000" /></radialGradient>
          <mask id="near"><rect width={VIEW.w} height={VIEW.h} fill="url(#fade)" /></mask>
        </defs>
        <g transform={`translate(${VIEW.w / 2} ${VIEW.h / 2}) scale(${s}) translate(${-cx} ${-cy})`} strokeLinejoin="round">
          {[64, 42, 22].map((w, i) => (
            <g key={w} fill="none" stroke={cold ? "#2A6470" : "#24505A"} strokeWidth={w} opacity={0.13 + i * 0.09}>
              {coast.map((f, j) => <path key={j} d={f.ring} vectorEffect="non-scaling-stroke" />)}
            </g>
          ))}
          {coast.map((f, j) => (
            <path key={j} d={f.d} fill={f.home ? homeLand : land} stroke={C.leaf} strokeWidth={f.home ? 2.6 : 1.1} strokeOpacity={f.home ? 1 : 0.45} vectorEffect="non-scaling-stroke" />
          ))}
        </g>
        <rect width={VIEW.w} height={VIEW.h} fill="url(#hatch)" />
        <g mask="url(#near)" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ramp(k, 0.55, 0.45)}>
          {(shot.rivers ?? []).map((r, i) => <path key={i} d={curve(r)} stroke={C.leaf} strokeWidth={34} strokeOpacity={0.8} />)}
          {(shot.rivers ?? []).map((r, i) => <path key={i} d={curve(r)} stroke={cold ? "#0D272E" : "#142D34"} strokeWidth={29} />)}
        </g>
        {shot.route && t > shot.route.at && (
          <path d={line(shot.route.points)} fill="none" stroke={C.cinnabar} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ramp(t, shot.route.at, shot.route.dur, INOUT)} />
        )}
      </svg>
      <AbsoluteFill style={{ mixBlendMode: "soft-light", opacity: 0.8, backgroundImage: `url(${staticFile("mystery-kit/paper.webp")})`, backgroundSize: "cover" }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 46% 56% at ${50 + 6 * Math.sin(t * 0.3)}% 46%, ${cold ? "rgba(130,200,205,0.16)" : "rgba(255,170,80,0.2)"}, rgba(4,2,2,0.5) 100%)` }} />
      {(shot.pins ?? []).map((p, i) => {
        const [x, y] = place([p.lon, p.lat]);
        const a = ramp(t, p.at, 0.45);
        if (a <= 0) return null;
        const pulse = ((t - p.at) % 1.8) / 1.8;
        const col = p.hot ? C.cinnabar : C.leaf;
        const box = {
          right: { left: 34, top: -48 }, left: { right: 34, top: -48 },
          top: { left: 0, bottom: 34, translate: "-50% 0" }, bottom: { left: 0, top: 34, translate: "-50% 0" },
        }[p.side ?? "right"];
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, opacity: a }}>
            {p.hot && <div style={{ position: "absolute", left: -70, top: -70, width: 140, height: 140, borderRadius: 99, border: `3px solid ${col}`, scale: String(mix(0.2, 1, pulse)), opacity: 1 - pulse }} />}
            <div style={{ position: "absolute", left: -13, top: -13, width: 26, height: 26, rotate: "45deg", background: col, border: `4px solid ${C.lacquer}`, scale: String(mix(2.2, 1, a)) }} />
            <div style={{ position: "absolute", ...box, whiteSpace: "nowrap", fontFamily: F.text, fontWeight: 700, fontSize: p.hot ? 56 : 44, lineHeight: 1.75, padding: "0 20px", color: C.bone, background: "rgba(12,6,5,0.8)" }}>{p.label}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
