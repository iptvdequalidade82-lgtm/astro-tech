import React from 'react';
import {LOGO} from './logoPaths';
const CRUZ = 'M378 101q0-25 25-25h52q25 0 25 25v48q0 3 3 3h44q25 0 25 25v48q0 25-25 25h-44q-3 0-3 3v56q0 25-25 25h-52q-25 0-25-25v-56q0-3-3-3h-51q-25 0-25-25v-48q0-25 25-25h51q3 0 3-3z';
const FITA = 'M311.500 286.400C305 262 318 244 329 237C346 224 362 212 375.600 208.600C396 201 414 198 435 193C458 187 482 180 502.600 171C516 165 526 158 534 150C540 144 544 139 546.700 132C549 124 550 116 550.600 108.800C555 122 552 145 545.400 159C538 173 526 183 513 190.500C495 202 476 211 456 219C438 227 421 236 404 241C386 246 368 246 352 250C338 254 329 259 323.700 265.600C317 273 313 280 311.500 286.400Z';
/** Logo do print, em vetor. so: apenas a cruz com a fita. */
export const Logo: React.FC<{w: number; so?: boolean; mono?: boolean}> = ({w, so, mono}) => <svg width={w} viewBox={so ? '285 62 282 286' : '60 60 740 690'} style={{display: 'block'}}>
  <defs><linearGradient id="au" x1="0" x2="1"><stop offset="0" stopColor="#FFE27A" /><stop offset=".2" stopColor="#B56A06" /><stop offset=".38" stopColor="#FFF3A8" /><stop offset=".55" stopColor="#B06204" /><stop offset=".74" stopColor="#FFF3A8" /><stop offset="1" stopColor="#E9A51A" /></linearGradient></defs>
  <path d={CRUZ} fill="#fff" /><path d={FITA} fill={mono ? '#C4060A' : 'url(#au)'} />
  {!so && <><path d={LOGO.saudfarma} fill="#fff" fillRule="evenodd" /><path d={LOGO.prime} fill={mono ? '#fff' : '#F2B92B'} fillRule="evenodd" /><path d={LOGO.farmacia} fill="#fff" fillRule="evenodd" /><path d={LOGO.rodrigo} fill="#fff" fillRule="evenodd" /><path d="M112 519.500h107v4H112zM642 519.500h107v4H642zM292 584h277v3.400H292z" fill="#F2B92B" /></>}
</svg>;
