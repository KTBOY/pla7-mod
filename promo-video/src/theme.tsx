import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

export const C = {
  bg: '#0b0a08',
  panel: '#161310',
  gold: '#d9b36a',
  goldHi: '#f0cf8e',
  text: '#e8e2d5',
  dim: '#8a8577',
  line: 'rgba(217,179,106,0.28)',
  green: '#8fbf6f',
};
export const BEAT = 15;
export const FONT_CN = '"KaiTi","STKaiti","Microsoft YaHei",sans-serif';
export const FONT_UI = '"Microsoft YaHei",sans-serif';
export const FONT_MONO = 'Consolas,"Courier New",monospace';

export type CamKey = {t: number; s: number; x: number; y: number};
const CL = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};

export function camAt(keys: CamKey[], f: number) {
  const ts = keys.map((k) => k.t);
  const opt = {...CL, easing: Easing.inOut(Easing.cubic)};
  return {
    s: interpolate(f, ts, keys.map((k) => k.s), opt),
    x: interpolate(f, ts, keys.map((k) => k.x), opt),
    y: interpolate(f, ts, keys.map((k) => k.y), opt),
  };
}

export const Shot: React.FC<{src: string; keys: CamKey[]; punch?: boolean; blur?: number; dim?: number}> = ({
  src, keys, punch, blur, dim,
}) => {
  const f = useCurrentFrame();
  const c = camAt(keys, f);
  const kick = punch ? Math.max(0, 1 - (f % BEAT) / 6) * 0.018 : 0;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: C.bg}}>
      <Img
        src={staticFile(src)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `translate(${c.x}%, ${c.y}%) scale(${c.s + kick})`,
          filter: blur ? `blur(${blur}px) brightness(${dim ?? 0.4})` : undefined,
        }}
      />
    </AbsoluteFill>
  );
};

export const Hud: React.FC<{start: number; label?: string; flash?: boolean}> = ({start, label, flash}) => {
  const f = useCurrentFrame();
  const inset = interpolate(f, [0, 10], [46, 22], {...CL, easing: Easing.out(Easing.cubic)});
  const flashO = flash ? interpolate(f, [0, 4], [0.28, 0], CL) : 0;
  const g = start + f;
  const tc = `${String(Math.floor(g / 30)).padStart(2, '0')}:${String(g % 30).padStart(2, '0')}`;
  const corner = (pos: React.CSSProperties, b: React.CSSProperties): React.CSSProperties => ({
    position: 'absolute', width: 26, height: 26, ...pos, ...b,
  });
  const bs = {borderColor: C.gold, borderStyle: 'solid' as const, borderWidth: 0};
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.02) 0px, rgba(255,255,255,0.02) 1px, transparent 1px, transparent 4px)'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.5) 100%)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(11,10,8,0.92), rgba(11,10,8,0) 9%)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(to top, rgba(11,10,8,0.92), rgba(11,10,8,0) 9%)'}} />
      <div style={corner({left: inset, top: inset}, {...bs, borderLeftWidth: 2, borderTopWidth: 2})} />
      <div style={corner({right: inset, top: inset}, {...bs, borderRightWidth: 2, borderTopWidth: 2})} />
      <div style={corner({left: inset, bottom: inset}, {...bs, borderLeftWidth: 2, borderBottomWidth: 2})} />
      <div style={corner({right: inset, bottom: inset}, {...bs, borderRightWidth: 2, borderBottomWidth: 2})} />
      <div style={{position: 'absolute', left: inset + 40, top: inset + 4, fontFamily: FONT_MONO, fontSize: 13, letterSpacing: 4, color: C.dim, background: 'rgba(11,10,8,0.72)', padding: '4px 10px'}}>
        PAL7 · MOD ARCHIVE
      </div>
      <div style={{position: 'absolute', right: inset + 40, top: inset + 4, fontFamily: FONT_MONO, fontSize: 13, letterSpacing: 3, color: C.dim, background: 'rgba(11,10,8,0.72)', padding: '4px 10px'}}>
        {label ? `${label} · ` : ''}{tc}
      </div>
      <div style={{position: 'absolute', left: inset + 40, bottom: inset + 2, fontFamily: FONT_CN, fontSize: 15, letterSpacing: 3, color: C.dim, background: 'rgba(11,10,8,0.72)', padding: '4px 10px'}}>
        剑起云海 · 随心换装
      </div>
      <div style={{position: 'absolute', right: inset + 40, bottom: inset + 4, fontFamily: FONT_MONO, fontSize: 13, letterSpacing: 3, color: C.dim, background: 'rgba(11,10,8,0.72)', padding: '4px 10px'}}>
        KTBOY
      </div>
      <AbsoluteFill style={{background: C.goldHi, opacity: flashO}} />
    </AbsoluteFill>
  );
};

export const Kinetic: React.FC<{text: string; size: number; delay?: number; color?: string; font?: string; weight?: number; step?: number}> = ({
  text, size, delay = 0, color = C.goldHi, font = FONT_CN, weight = 700, step = 3,
}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <div style={{display: 'flex', fontFamily: font, fontSize: size, color, fontWeight: weight, lineHeight: 1.15}}>
      {[...text].map((ch, i) => {
        const d = delay + i * step;
        const sp = spring({frame: f - d, fps, config: {damping: 14, stiffness: 190, mass: 0.7}});
        const op = interpolate(f, [d, d + 5], [0, 1], CL);
        return (
          <span key={i} style={{display: 'inline-block', opacity: op, transform: `translateY(${(1 - sp) * size * 0.5}px) scale(${0.8 + 0.2 * sp})`, whiteSpace: 'pre'}}>
            {ch}
          </span>
        );
      })}
    </div>
  );
};

export const Micro: React.FC<{text: string; delay?: number; size?: number; color?: string}> = ({text, delay = 0, size = 15, color = C.dim}) => {
  const f = useCurrentFrame();
  const op = interpolate(f, [delay, delay + 10], [0, 1], CL);
  const ls = interpolate(f, [delay, delay + 16], [10, 4], CL);
  return (
    <div style={{fontFamily: FONT_MONO, fontSize: size, letterSpacing: ls, color, opacity: op}}>
      {text}
    </div>
  );
};

export const Caption: React.FC<{cn: string; en: string; delay?: number}> = ({cn, en, delay = 8}) => {
  const f = useCurrentFrame();
  const sp = spring({frame: f - delay, fps: 30, config: {damping: 16, stiffness: 160}});
  const op = interpolate(f, [delay, delay + 6], [0, 1], CL);
  return (
    <div style={{position: 'absolute', left: 64, bottom: 76, opacity: op, transform: `translateX(${(1 - sp) * -60}px)`, borderLeft: `3px solid ${C.gold}`, paddingLeft: 18, background: 'linear-gradient(90deg, rgba(11,10,8,0.85), rgba(11,10,8,0.35) 80%, transparent)', paddingRight: 40, paddingTop: 10, paddingBottom: 10}}>
      <div style={{fontFamily: FONT_UI, fontSize: 34, fontWeight: 700, color: C.text, letterSpacing: 2}}>{cn}</div>
      <div style={{fontFamily: FONT_MONO, fontSize: 13, letterSpacing: 4, color: C.gold, marginTop: 4}}>{en}</div>
    </div>
  );
};

export const Click: React.FC<{x: number; y: number; at: number}> = ({x, y, at}) => {
  const f = useCurrentFrame();
  if (f < at - 14) return null;
  const move = interpolate(f, [at - 14, at], [1, 0], {...CL, easing: Easing.out(Easing.cubic)});
  const ring = interpolate(f, [at, at + 14], [0.3, 2.4], CL);
  const ringO = interpolate(f, [at, at + 14], [0.9, 0], CL);
  const press = f >= at && f < at + 5 ? 0.75 : 1;
  return (
    <>
      <div style={{position: 'absolute', left: `${x + move * 5}%`, top: `${y + move * 7}%`, width: 14, height: 14, marginLeft: -7, marginTop: -7, borderRadius: '50%', background: '#ffffff', border: '2px solid rgba(11,10,8,0.85)', transform: `scale(${press})`, boxShadow: '0 0 14px rgba(240,207,142,0.9)'}} />
      <div style={{position: 'absolute', left: `${x}%`, top: `${y}%`, width: 44, height: 44, marginLeft: -22, marginTop: -22, borderRadius: '50%', border: '2px solid #ffffff', boxShadow: '0 0 10px rgba(11,10,8,0.8)', opacity: ringO, transform: `scale(${ring})`}} />
    </>
  );
};

export const Sweep: React.FC<{from: number; to: number}> = ({from, to}) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [from, to], [-30, 130], CL);
  const op = f >= from && f <= to ? 0.5 : 0;
  return (
    <div style={{position: 'absolute', top: 0, bottom: 0, left: `${x}%`, width: '18%', opacity: op, background: 'linear-gradient(100deg, transparent, rgba(240,207,142,0.25), transparent)', transform: 'skewX(-12deg)'}} />
  );
};

export const Diamond: React.FC<{size: number; delay?: number}> = ({size, delay = 0}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sp = spring({frame: f - delay, fps, config: {damping: 10, stiffness: 120}});
  return (
    <div style={{width: size, height: size, transform: `rotate(45deg) scale(${sp})`, border: `2px solid ${C.gold}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 30px rgba(217,179,106,0.35)'}}>
      <div style={{width: size * 0.36, height: size * 0.36, background: C.goldHi}} />
    </div>
  );
};