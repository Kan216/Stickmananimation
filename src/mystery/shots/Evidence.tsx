import { useMemo } from "react";
import { AbsoluteFill, Img, OffthreadVideo, staticFile } from "remotion";
import { geoMercator, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import land50 from "world-atlas/countries-50m.json";
import land10 from "world-atlas/countries-10m.json";
import { C, F } from "../theme";
import { INOUT, mix, OUT, ramp, rnd, useShot } from "../lib";
import { Lacquer } from "../overlays";
import type { BoardShot, ClipShot, DocumentShot, MapShot, PhotoShot, Tone } from "../types";

// Photos and stock clips come from many places; one grade makes them belong to one film.
const GRADE = "grayscale(0.72) contrast(1.12) brightness(0.84)";
const Wash = ({ tone }: { tone?: Tone }) => (
  <>
    <AbsoluteFill style={{ mixBlendMode: "soft-light", background: tone === "cold" ? "#2F7480" : "#C77A2C", opacity: 0.75 }} />
    <AbsoluteFill style={{ mixBlendMode: "multiply", background: tone === "cold" ? "linear-gradient(200deg, #9FC3C4, #2A4F58)" : "linear-gradient(200deg, #F2D6A6, #6E3A25)", opacity: 0.55 }} />
  </>
);

export const Photo = ({ shot }: { shot: PhotoShot }) => {
  const { t, dur } = useShot();
  const k = t / dur;
  const [fx, fy] = shot.focus ?? [0.5, 0.45];
  const [z0, z1] = shot.zoom ?? [1.04, 1.18];
  const z = mix(z0, z1, k);
  const pic = { width: "100%", height: "100%", objectFit: "cover", filter: shot.natural ? undefined : GRADE } as const;
  if (shot.mode === "print") {
    const inK = ramp(t, 0, 0.7);
    return (
      <AbsoluteFill>
        <Lacquer tone={shot.tone} light={[0.5, 0.4]} />
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", perspective: 1800 }}>
          <div style={{ background: "#E9DDC2", padding: "26px 26px 96px", boxShadow: "0 50px 90px rgba(0,0,0,0.65)", transform: `translateY(${mix(90, -14 * k, inK)}px) rotateX(${mix(26, 5, inK)}deg) rotateZ(${mix(-7, -2.2, inK)}deg) scale(${mix(0.96, 1.05, k)})`, opacity: Math.min(1, inK * 3) }}>
            <div style={{ width: 1020, height: 660, overflow: "hidden", position: "relative" }}>
              <Img src={staticFile(shot.src)} style={pic} />
              {!shot.natural && <Wash tone={shot.tone} />}
            </div>
            <div style={{ position: "absolute", left: 30, right: 30, bottom: 14, textAlign: "center", fontFamily: F.text, fontWeight: 500, fontSize: 36, lineHeight: 1.8, color: "#2A1712" }}>{shot.caption}</div>
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ backgroundColor: C.lacquer, overflow: "hidden" }}>
      <AbsoluteFill style={{ scale: String(z), transformOrigin: `${fx * 100}% ${fy * 100}%` }}>
        <Img src={staticFile(shot.src)} style={{ ...pic, filter: `${shot.natural ? "" : GRADE} ${shot.front ? "blur(3px)" : ""}`.trim() || undefined }} />
      </AbsoluteFill>
      {shot.front && (
        <AbsoluteFill style={{ scale: String(mix(z0, z0 + (z1 - z0) * 2, k)), transformOrigin: `${fx * 100}% 100%` }}>
          <Img src={staticFile(shot.front)} style={pic} />
        </AbsoluteFill>
      )}
      {!shot.natural && <Wash tone={shot.tone} />}
    </AbsoluteFill>
  );
};

export const Clip = ({ shot }: { shot: ClipShot }) => {
  const { fps } = useShot();
  return (
    <AbsoluteFill style={{ backgroundColor: C.lacquer }}>
      <OffthreadVideo muted src={staticFile(shot.src)} startFrom={Math.round((shot.startFrom ?? 0) * fps)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: shot.natural ? undefined : GRADE }} />
      {!shot.natural && <Wash tone={shot.tone} />}
    </AbsoluteFill>
  );
};

/** Unreadable strokes standing in for text we do not have. We never invent a document's words. */
const Strokes = ({ rows, seed, width }: { rows: number; seed: number; width: number }) => (
  <div style={{ width }}>
    {Array.from({ length: rows }, (_, r) => {
      const last = r % 5 === 4;
      return (
        <div key={r} style={{ display: "flex", gap: 14, height: 34, alignItems: "center", width: last ? "58%" : "100%" }}>
          {Array.from({ length: last ? 4 : 7 }, (_, i) => (
            <span key={i} style={{ height: 11, flexGrow: 1 + 3 * rnd(seed + r * 17 + i), borderRadius: 6, background: "#3A2418", opacity: 0.3 + 0.16 * rnd(seed + r + i * 5) }} />
          ))}
        </div>
      );
    })}
  </div>
);

export const Document = ({ shot }: { shot: DocumentShot }) => {
  const { t, dur } = useShot();
  const inK = ramp(t, 0, 0.9);
  const push = ramp(t, shot.mark ? Math.max(0.6, shot.mark.at - 0.8) : dur * 0.4, 1.6, INOUT);
  const mark = shot.mark ? ramp(t, shot.mark.at, 0.75, INOUT) : 0;
  const ink = "#24130D";
  const quoted = shot.quote ?? "";
  const cut = shot.mark && quoted.includes(shot.mark.text) ? quoted.indexOf(shot.mark.text) : -1;
  const before = cut >= 0 ? quoted.slice(0, cut) : quoted;
  const after = cut >= 0 ? quoted.slice(cut + shot.mark!.text.length) : "";
  const news = shot.kind === "newspaper";
  return (
    <AbsoluteFill>
      <Lacquer tone={shot.tone} light={[0.55, 0.35]} />
      <AbsoluteFill style={{ perspective: 2000, alignItems: "center" }}>
        <div
          style={{
            position: "absolute", top: 60, width: 1240, minHeight: 1500, padding: "70px 90px", color: ink,
            backgroundImage: `url(${staticFile("mystery-kit/paper.webp")})`, backgroundSize: "1920px 1080px",
            boxShadow: "0 70px 120px rgba(0,0,0,0.7)", transformOrigin: "50% 36%",
            transform: `translateY(${mix(420, mix(0, -70, push), inK)}px) rotateX(${mix(40, mix(16, 7, push), inK)}deg) rotateZ(${mix(5, mix(-2.6, -1.2, push), inK)}deg) scale(${mix(0.86, 1.2, push) + 0.02 * (t / dur)})`,
          }}
        >
          {shot.scan ? (
            <Img src={staticFile(shot.scan)} style={{ width: "100%" }} />
          ) : (
            <>
              {shot.masthead && (
                <div style={{ borderBottom: `${news ? 6 : 2}px solid ${ink}`, marginBottom: 22, display: "flex", justifyContent: "space-between", alignItems: "baseline", fontFamily: F.display, fontWeight: 900, fontSize: news ? 62 : 40, lineHeight: 1.7 }}>
                  <span>{shot.masthead}</span>
                  <span style={{ fontFamily: F.text, fontWeight: 500, fontSize: 32 }}>{shot.date}</span>
                </div>
              )}
              {shot.headline && <div style={{ fontFamily: F.display, fontWeight: 900, fontSize: 80, lineHeight: 1.6, margin: "6px 0 18px" }}>{shot.headline}</div>}
              <Strokes rows={3} seed={3} width={1060} />
              {quoted && (
                <div style={{ fontFamily: F.text, fontWeight: 700, fontSize: 50, lineHeight: 2, margin: "26px 0" }}>
                  {before}
                  {cut >= 0 && (
                    <span style={{ backgroundImage: "linear-gradient(rgba(214,58,28,0.42), rgba(214,58,28,0.42))", backgroundRepeat: "no-repeat", backgroundSize: `${mark * 100}% 62%`, backgroundPosition: "0 62%", padding: "0 6px" }}>{shot.mark!.text}</span>
                  )}
                  {after}
                </div>
              )}
              <div style={{ display: "flex", gap: 50 }}>
                <Strokes rows={14} seed={41} width={505} />
                <Strokes rows={14} seed={77} width={505} />
              </div>
            </>
          )}
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(115deg, rgba(255,225,170,0.22), transparent 45%, rgba(50,20,8,0.42))" }} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

type Box = [number, number, number, number];
const VIEW = { w: 1920, h: 1080 };

/** Engraved chart: rings of shoreline, gold coast, and a red route drawn as it is told. */
export const MapView = ({ shot }: { shot: MapShot }) => {
  const { t, dur } = useShot();
  const { projection, coast, zoom0 } = useMemo(() => {
    const ring = ([a, b, c, d]: Box) => ({ type: "MultiPoint" as const, coordinates: [[a, b], [c, d]] });
    const projection = geoMercator().fitExtent([[160, 90], [VIEW.w - 160, VIEW.h - 90]], ring(shot.to));
    const topo = (shot.detail === "10m" ? land10 : land50) as any;
    const all = (feature(topo, topo.objects.countries) as any).features as any[];
    // Only countries near the framed areas: the whole world is slow to draw at this scale.
    const pad = Math.max(6, (shot.from[2] - shot.from[0]) * 0.8);
    const box: Box = [shot.from[0] - pad, shot.from[1] - pad, shot.from[2] + pad, shot.from[3] + pad];
    const path = geoPath(projection);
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
    const coast = all.filter(hit).map((f) => ({ d: path(f) ?? "", home: f.properties.name === "Myanmar" }));
    const [x0, y0] = projection([shot.from[0], shot.from[3]])!;
    const [x1, y1] = projection([shot.from[2], shot.from[1]])!;
    const s = Math.min((VIEW.w - 320) / (x1 - x0), (VIEW.h - 180) / (y1 - y0));
    return { projection, coast, zoom0: { s, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 } };
  }, [shot]);

  const firstCue = Math.min(...[...(shot.pins ?? []).map((p) => p.at), shot.route?.at ?? 99, dur * 0.6]);
  const k = ramp(t, 0.15, Math.max(1.1, firstCue - 0.1), INOUT);
  const s = Math.exp(mix(Math.log(zoom0.s), 0, k)) * (1 + 0.03 * (t / dur));
  const cx = mix(zoom0.cx, VIEW.w / 2, k);
  const cy = mix(zoom0.cy, VIEW.h / 2, k);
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
              {coast.map((f, j) => <path key={j} d={f.d} vectorEffect="non-scaling-stroke" />)}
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

const BW = 3000;
const BH = 1700;

/** Threads run under the cards so they never cross the words; the pins sit on top. */
const Threads = ({ shot, t, h, layer }: { shot: BoardShot; t: number; h: number; layer: "thread" | "pin" }) => {
  const by = Object.fromEntries(shot.items.map((i) => [i.id, i]));
  return (
    <svg width={BW} height={BH} style={{ position: "absolute", overflow: "visible" }}>
      {(shot.links ?? []).map((l, i) => {
        const [A, B] = [by[l.a], by[l.b]];
        const k = ramp(t, l.at, 0.7, OUT);
        if (k <= 0) return null;
        const [ax, ay, bx, by2] = [A.x * BW, A.y * BH - h / 2 + 24, B.x * BW, B.y * BH - h / 2 + 24];
        const d = `M${ax},${ay} Q${(ax + bx) / 2},${(ay + by2) / 2 + 60} ${bx},${by2}`;
        const draw = { d, pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - k };
        return layer === "thread" ? (
          <g key={i} fill="none" strokeLinecap="round">
            <path {...draw} stroke="rgba(0,0,0,0.55)" strokeWidth={12} transform="translate(5 16)" />
            <path {...draw} stroke="#F04A26" strokeWidth={9} />
          </g>
        ) : (
          <g key={i} fill={C.leaf} stroke="#5B3A0E" strokeWidth={5}>
            <circle cx={ax} cy={ay} r={19} />
            <circle cx={bx} cy={by2} r={19} opacity={ramp(k, 0.8, 0.2)} />
          </g>
        );
      })}
    </svg>
  );
};

/** The evidence table: cards on red lacquer, joined by thread as the links are explained. */
export const Board = ({ shot }: { shot: BoardShot }) => {
  const { t, dur } = useShot();
  const focus = shot.focus ?? [{ at: 0, x: 0.5, y: 0.5, zoom: 0.64 }];
  let { x, y, zoom } = focus[0];
  for (const f of focus.slice(1)) {
    const k = ramp(t, f.at, 1.25, INOUT);
    x = mix(x, f.x, k);
    y = mix(y, f.y, k);
    zoom = mix(zoom, f.zoom, k);
  }
  zoom *= 1 + 0.03 * (t / dur);
  const H = 380;
  return (
    <AbsoluteFill style={{ backgroundColor: C.lacquer, perspective: 2400, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute", width: BW, height: BH, left: 960 - x * BW, top: 540 - y * BH, transformOrigin: `${x * 100}% ${y * 100}%`,
          transform: `rotateX(9deg) scale(${zoom})`,
          backgroundImage: `linear-gradient(rgba(96,18,10,0.55), rgba(40,8,6,0.72)), url(${staticFile("mystery-kit/lacquer.webp")})`, backgroundSize: "100% 100%",
        }}
      >
        <div style={{ position: "absolute", inset: 46, border: `3px solid ${C.leafDeep}`, opacity: 0.7 }} />
        <div style={{ position: "absolute", inset: 62, border: `1px solid ${C.leafDeep}`, opacity: 0.6 }} />
        <Threads shot={shot} t={t} h={H} layer="thread" />
        {shot.items.map((it, i) => {
          const a = ramp(t, it.at ?? i * 0.18, 0.5);
          const w = it.w ?? 660;
          return (
            <div
              key={it.id}
              style={{
                position: "absolute", left: it.x * BW - w / 2, top: it.y * BH - H / 2, width: w, minHeight: it.src ? H : 300, opacity: Math.min(1, a * 2),
                rotate: `${it.rot ?? (rnd(i + 4) - 0.5) * 7}deg`, scale: String(mix(1.25, 1, a)),
                backgroundImage: `url(${staticFile("mystery-kit/paper.webp")})`, boxShadow: `0 ${mix(70, 22, a)}px ${mix(90, 38, a)}px rgba(0,0,0,0.6)`,
                padding: it.src ? "18px 18px 8px" : "56px 34px 26px", color: "#24130D",
                borderTop: it.src ? undefined : `14px solid ${it.hot ? C.cinnabar : "#4A2A1C"}`,
              }}
            >
              {it.src && <Img src={staticFile(it.src)} style={{ width: "100%", height: 350, objectFit: "cover", filter: GRADE }} />}
              <div style={{ fontFamily: F.display, fontWeight: 900, fontSize: 68, lineHeight: 1.65 }}>{it.title}</div>
              {it.note && <div style={{ fontFamily: F.text, fontWeight: 500, fontSize: 44, lineHeight: 1.85 }}>{it.note}</div>}
            </div>
          );
        })}
        <Threads shot={shot} t={t} h={H} layer="pin" />
      </div>
    </AbsoluteFill>
  );
};
