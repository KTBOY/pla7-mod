import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {C, Caption, Click, Diamond, FONT_CN, FONT_MONO, FONT_UI, Hud, Kinetic, Micro, Shot, Sweep, camAt} from './theme';

const CL = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};

export const S0: React.FC = () => {
  const f = useCurrentFrame();
  const line = interpolate(f, [30, 50], [0, 1], {...CL, easing: Easing.inOut(Easing.cubic)});
  const small = interpolate(f, [4, 12], [0, 1], CL);
  return (
    <AbsoluteFill style={{background: C.bg, alignItems: 'center', justifyContent: 'center'}}>
      <div style={{opacity: small, fontFamily: FONT_CN, fontSize: 32, color: C.dim, letterSpacing: 8, marginBottom: 26}}>
        仙剑奇侠传七
      </div>
      <Diamond size={54} />
      <div style={{height: 30}} />
      <Kinetic text="MOD 阁" size={150} delay={10} />
      <div style={{width: 560, height: 2, background: C.gold, transform: `scaleX(${line})`, marginTop: 26, marginBottom: 22}} />
      <Micro text="PAL7 MOD ARCHIVE" delay={34} size={17} color={C.gold} />
      <Hud start={0} label="OPEN" />
    </AbsoluteFill>
  );
};

const Count: React.FC<{to: number; delay: number; label: string; en: string}> = ({to, delay, label, en}) => {
  const f = useCurrentFrame();
  const v = Math.round(interpolate(f, [delay, delay + 40], [0, to], {...CL, easing: Easing.out(Easing.cubic)}));
  return (
    <div style={{marginRight: 56}}>
      <div style={{fontFamily: FONT_MONO, fontSize: 72, fontWeight: 700, color: C.goldHi, lineHeight: 1}}>{v}</div>
      <div style={{fontFamily: FONT_UI, fontSize: 18, color: C.text, marginTop: 8, letterSpacing: 2}}>{label}</div>
      <div style={{fontFamily: FONT_MONO, fontSize: 11, color: C.dim, letterSpacing: 3, marginTop: 2}}>{en}</div>
    </div>
  );
};

export const S1: React.FC = () => (
  <AbsoluteFill>
    <Shot src="main.png" keys={[{t: 0, s: 1.28, x: 0, y: 0}, {t: 14, s: 1.02, x: 0, y: 0}, {t: 119, s: 1.12, x: 0, y: -5}]} punch />
    <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(11,10,8,0.88), rgba(11,10,8,0.4) 45%, transparent 70%)'}} />
    <div style={{position: 'absolute', left: 70, top: 110}}>
      <Kinetic text="一阁藏千 MOD" size={82} delay={6} />
      <div style={{height: 14}} />
      <Micro text="ONE ARCHIVE · EVERY MOD" delay={20} color={C.gold} />
      <div style={{display: 'flex', marginTop: 48}}>
        <Count to={26} delay={24} label="库藏总量" en="ARCHIVE" />
        <Count to={6} delay={32} label="当前生效" en="ACTIVE" />
      </div>
    </div>
    <Sweep from={50} to={90} />
    <Hud start={90} label="MAIN" flash />
  </AbsoluteFill>
);

export const S2: React.FC = () => (
  <AbsoluteFill>
    <Shot src="main.png" keys={[{t: 0, s: 1.9, x: 18, y: -19}, {t: 100, s: 2.0, x: -16, y: -19}, {t: 119, s: 2.02, x: -18, y: -19}]} />
    <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(11,10,8,0.85), transparent 35%)'}} />
    <Sweep from={40} to={80} />
    <Caption cn="同槽自动替换 · 多开同生效" en="AUTO SLOT SWAP · STACK ACTIVE" />
    <Hud start={210} label="LOADOUT" />
  </AbsoluteFill>
);

export const S3: React.FC = () => {
  const f = useCurrentFrame();
  const flash = interpolate(f, [60, 78], [0.9, 0], CL);
  return (
    <AbsoluteFill>
      <Shot src="library.png" keys={[{t: 0, s: 1.45, x: 0, y: 0}, {t: 20, s: 1.5, x: 0, y: 0}, {t: 119, s: 1.56, x: 0, y: -3}]} />
      <div style={{position: 'absolute', left: '38.8%', top: '58.5%', width: 110, height: 56, marginLeft: -55, marginTop: -28, border: `2px solid ${C.goldHi}`, opacity: flash, boxShadow: '0 0 24px rgba(240,207,142,0.5)'}} />
      <Click x={38.8} y={58.5} at={60} />
      <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(11,10,8,0.85), transparent 35%)'}} />
      <Caption cn="分类浏览 · 一键启用" en="BROWSE BY CATEGORY · ONE-CLICK ENABLE" />
      <Hud start={330} label="LIBRARY" />
    </AbsoluteFill>
  );
};

export const S4: React.FC = () => {
  const f = useCurrentFrame();
  const keys = [{t: 0, s: 1.0, x: 0, y: 0}, {t: 119, s: 1.22, x: 0, y: 2}];
  const c = camAt(keys, f);
  const px = (p: number) => 50 + (p - 0.5) * c.s * 100 + c.x;
  const py = (p: number) => 50 + (p - 0.5) * c.s * 100 + c.y;
  const l = px(0.415), r = px(0.585), t = py(0.09), b = py(0.86);
  const br = (pos: React.CSSProperties, bd: React.CSSProperties): React.CSSProperties => ({position: 'absolute', width: 30, height: 30, borderColor: C.goldHi, borderStyle: 'solid', borderWidth: 0, ...pos, ...bd});
  return (
    <AbsoluteFill>
      <Shot src="lightbox.png" keys={keys} />
      <div style={br({left: `${l}%`, top: `${t}%`}, {borderLeftWidth: 2, borderTopWidth: 2})} />
      <div style={br({left: `${r}%`, top: `${t}%`, marginLeft: -30}, {borderRightWidth: 2, borderTopWidth: 2})} />
      <div style={br({left: `${l}%`, top: `${b}%`, marginTop: -30}, {borderLeftWidth: 2, borderBottomWidth: 2})} />
      <div style={br({left: `${r}%`, top: `${b}%`, marginLeft: -30, marginTop: -30}, {borderRightWidth: 2, borderBottomWidth: 2})} />
      <Caption cn="大图预览 · 设图重签" en="FULL PREVIEW · RESIGN COVER" />
      <Hud start={450} label="PREVIEW" />
    </AbsoluteFill>
  );
};

const WORDS = [
  {cn: '批量导入', en: 'BATCH IMPORT', src: 'library.png', p: [0.5, 0.3]},
  {cn: '自动去重', en: 'AUTO DEDUP', src: 'main.png', p: [0.5, 0.6]},
  {cn: '槽位替换', en: 'SLOT SWAP', src: 'main.png', p: [0.35, 0.6]},
  {cn: '预览重签', en: 'COVER RESIGN', src: 'lightbox.png', p: [0.5, 0.45]},
];

const Word: React.FC<{i: number}> = ({i}) => {
  const w = WORDS[i];
  const s = 2.2;
  const x = (0.5 - w.p[0]) * s * 100;
  const y = (0.5 - w.p[1]) * s * 100;
  return (
    <AbsoluteFill>
      <Shot src={w.src} keys={[{t: 0, s, x, y}, {t: 29, s: s * 1.06, x, y}]} blur={8} dim={0.32} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        <div style={{fontFamily: FONT_MONO, fontSize: 20, color: C.gold, letterSpacing: 6, marginBottom: 18}}>
          {`0${i + 1}`}
        </div>
        <Kinetic text={w.cn} size={124} delay={2} />
        <div style={{height: 16}} />
        <Micro text={w.en} delay={10} size={16} color={C.gold} />
      </AbsoluteFill>
      <Hud start={570 + i * 30} label={`FEAT 0${i + 1}`} flash={i === 0} />
    </AbsoluteFill>
  );
};

export const S5: React.FC = () => {
  const f = useCurrentFrame();
  const i = Math.min(3, Math.floor(f / 30));
  return <Word i={i} />;
};

const CUTS = [
  {src: 'main.png', p: [0.19, 0.78], s: 2.6, tag: 'ARCHIVE 26'},
  {src: 'lightbox.png', p: [0.5, 0.22], s: 2.6, tag: 'PREVIEW'},
  {src: 'main.png', p: [0.79, 0.6], s: 2.4, tag: 'WEAPON'},
];

const Cut: React.FC<{i: number}> = ({i}) => {
  const f = useCurrentFrame();
  const c = CUTS[i];
  const x = (0.5 - c.p[0]) * c.s * 100;
  const y = (0.5 - c.p[1]) * c.s * 100;
  const tagX = interpolate(f, [0, 8], [40, 0], {...CL, easing: Easing.out(Easing.cubic)});
  const tagO = interpolate(f, [0, 6], [0, 1], CL);
  return (
    <AbsoluteFill>
      <Shot src={c.src} keys={[{t: 0, s: c.s, x, y}, {t: 29, s: c.s * 1.05, x, y}]} />
      <div style={{position: 'absolute', right: 70, top: 90, fontFamily: FONT_MONO, fontSize: 22, letterSpacing: 5, color: C.goldHi, borderRight: `3px solid ${C.gold}`, padding: '6px 14px', background: 'rgba(11,10,8,0.72)', opacity: tagO, transform: `translateX(${tagX}px)`}}>
        {c.tag}
      </div>
      <Hud start={690 + i * 30} label="CUT" flash={i === 0} />
    </AbsoluteFill>
  );
};

export const S6: React.FC = () => {
  const f = useCurrentFrame();
  const i = Math.min(2, Math.floor(f / 30));
  return <Cut i={i} />;
};

export const S7: React.FC = () => {
  const f = useCurrentFrame();
  const out = interpolate(f, [54, 60], [0, 1], CL);
  return (
    <AbsoluteFill style={{background: C.bg, alignItems: 'center', justifyContent: 'center'}}>
      <Diamond size={60} />
      <div style={{height: 34}} />
      <Kinetic text="剑起云海 · 随心换装" size={64} delay={0} step={1} />
      <div style={{height: 20}} />
      <div style={{fontFamily: FONT_UI, fontSize: 24, color: C.dim, letterSpacing: 4, opacity: interpolate(f, [12, 22], [0, 1], CL)}}>
        仙剑奇侠传七 · MOD 阁
      </div>
      <div style={{height: 14}} />
      <Micro text="KTBOY · GITHUB RELEASE" delay={16} color={C.gold} />
      <Hud start={780} label="END" />
      <AbsoluteFill style={{background: '#000', opacity: out}} />
    </AbsoluteFill>
  );
};