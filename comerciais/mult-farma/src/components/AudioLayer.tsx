import React from 'react';
import {Audio, Sequence, interpolate, staticFile} from 'remotion';
import {DURATION, FPS, MUSIC_DUCK, MUSIC_FILE, MUSIC_VOLUME, NARRATION, NARRATION_FILE, NARRATION_TAKE, SFX_CUES, SFX_FILES, s} from '../config';

/**
 * Camada de áudio. Tudo é guiado por config.ts:
 *  - trilha (com ducking automático nas falas),
 *  - narração (arquivo único ou um take por fala),
 *  - efeitos sonoros por cue, com o pico alinhado ao frame do evento.
 * Enquanto um arquivo for null, o slot fica mudo — o vídeo não precisa ser reconstruído.
 */
const hasVoice = true;
const VOICE_WINDOWS = NARRATION.map((n, i) => [n.from, (NARRATION[i + 1]?.from ?? DURATION) - s(0.3)] as const);

const musicVolume = (f: number) => {
  const fadeIn = interpolate(f, [0, s(0.4)], [0, 1], {extrapolateRight: 'clamp'});
  const fadeOut = interpolate(f, [DURATION - s(1.2), DURATION], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const inVoice = hasVoice && VOICE_WINDOWS.some(([a, b]) => f >= a && f <= b);
  return MUSIC_VOLUME * fadeIn * fadeOut * (inVoice ? MUSIC_DUCK / MUSIC_VOLUME : 1);
};

export const AudioLayer: React.FC = () => (
  <>
    {MUSIC_FILE && <Audio src={staticFile(MUSIC_FILE)} volume={musicVolume} />}
    {NARRATION_FILE && <Audio src={staticFile(NARRATION_FILE)} />}
    {NARRATION.map((n, i) => {
      const len = Math.round((n.outSec - n.inSec) * FPS);
      const fade = 4;
      return (
        <Sequence key={`n${i}`} from={n.from} durationInFrames={len} name={`Voz ${i + 1}`}>
          <Audio
            src={staticFile(n.file ?? NARRATION_TAKE)}
            startFrom={n.file ? 0 : Math.round(n.inSec * FPS)}
            volume={(fr) => interpolate(fr, [0, fade, len - fade, len], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
          />
        </Sequence>
      );
    })}
    {SFX_CUES.map((c, i) => {
      const file = SFX_FILES[c.kind];
      if (!file) return null;
      return (
        <Sequence key={`sfx${i}`} from={Math.max(0, c.at - (c.lead ?? 2))}>
          <Audio src={staticFile(file)} volume={c.vol ?? 1} />
        </Sequence>
      );
    })}
  </>
);
