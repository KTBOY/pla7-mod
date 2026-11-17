import React from 'react';
import {AbsoluteFill, Audio, Composition, Sequence, staticFile} from 'remotion';
import {C} from './theme';
import {S0, S1, S2, S3, S4, S5, S6, S7} from './scenes';

const Promo: React.FC<{bgm?: boolean}> = ({bgm = true}) => (
  <AbsoluteFill style={{background: C.bg}}>
    <Sequence from={0} durationInFrames={90}><S0 /></Sequence>
    <Sequence from={90} durationInFrames={120}><S1 /></Sequence>
    <Sequence from={210} durationInFrames={120}><S2 /></Sequence>
    <Sequence from={330} durationInFrames={120}><S3 /></Sequence>
    <Sequence from={450} durationInFrames={120}><S4 /></Sequence>
    <Sequence from={570} durationInFrames={120}><S5 /></Sequence>
    <Sequence from={690} durationInFrames={90}><S6 /></Sequence>
    <Sequence from={780} durationInFrames={60}><S7 /></Sequence>
    {bgm && <Audio src={staticFile('beat.wav')} />}
    <Sequence from={90}><Audio src={staticFile('sfx/impact.wav')} volume={0.9} /></Sequence>
    {[210, 330, 450, 570, 690].map((t) => (
      <Sequence key={t} from={t}><Audio src={staticFile('sfx/whoosh.wav')} volume={0.45} /></Sequence>
    ))}
    <Sequence from={390}><Audio src={staticFile('sfx/tick.wav')} volume={0.6} /></Sequence>
    <Sequence from={780}><Audio src={staticFile('sfx/sparkle.wav')} volume={0.5} /></Sequence>
  </AbsoluteFill>
);

export const Root: React.FC = () => (
  <Composition id="Promo" component={Promo} durationInFrames={840} fps={30} width={1920} height={1080} defaultProps={{bgm: true}} />
);