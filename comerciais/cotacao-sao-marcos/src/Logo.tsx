import React from 'react';
import {LOGO} from './logoPaths';
const AZ = '#001A6E', VM = '#D5050B';
/** Logo Maxi Farma redesenhado. so: apenas o X. placa: com a moldura amarela e a tarja da loja. */
export const Logo: React.FC<{w: number; so?: boolean; placa?: boolean}> = ({w, so, placa}) => <svg width={w} viewBox={so ? '137 136 360 360' : placa ? '0 0 1580 900' : '130 130 1310 465'} style={{display: 'block'}}>
  {placa && <><rect x="17" y="20" width="1540" height="668" rx="120" fill="#FFD400" /><rect x="78" y="84" width="1418" height="546" rx="66" fill="#fff" /></>}
  {LOGO.petalas.map((d) => <path key={d} d={d} fill={VM} />)}{!so && <><path d={LOGO.maxi} fill={AZ} fillRule="evenodd" /><path d={LOGO.farma} fill={VM} fillRule="evenodd" /></>}
  {placa && <><rect x="340" y="722" width="900" height="156" rx="78" fill="#D30504" /><text x="790" y="836" textAnchor="middle" fontFamily="Figtree" fontWeight="900" fontSize="112" letterSpacing="2" fill="#fff">SÃO MARCOS</text></>}
</svg>;
