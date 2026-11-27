import React from 'react';
import {AbsoluteFill} from 'remotion';

/** Guias das áreas cobertas pela interface do Reels (só na composição de revisão). */
export const SafeZones: React.FC = () => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 220, background: 'rgba(255,0,0,0.18)', borderBottom: '2px dashed red'}} />
    <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: 420, background: 'rgba(255,0,0,0.18)', borderTop: '2px dashed red'}} />
    <div style={{position: 'absolute', top: 220, bottom: 420, right: 0, width: 140, background: 'rgba(255,120,0,0.12)'}} />
  </AbsoluteFill>
);
