// Composição de teste dos objetos 3D (não entra na peça). Render: node scripts/obj3d/teste/stills.mjs out 40 200 330
import React from 'react';
import {AbsoluteFill, Composition, Sequence, registerRoot} from 'remotion';
import '../../../src/fonts.css';
import {C} from '../../../src/config';
import {Fundo} from '../../../src/marca';
import {Bolha3D, CelularTela3D, Compartilhar3D, Pin3D, TELA, Wa3D} from '../../../src/objetos3d';

const Num: React.FC<{n: string}> = ({n}) => (
  <div style={{height: 300, margin: '0 60px 40px', borderRadius: 60, background: C.gray, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', font: '900 110px Rubik'}}>{n}</div>
);
const Teste: React.FC = () => (
  <AbsoluteFill>
    <Sequence durationInFrames={120}>
      <Fundo p="papel" a={0} />
      <Wa3D a={4} x={540} y={560} size={420} giro />
      <Pin3D a={10} x={260} y={1180} size={300} />
      <Bolha3D a={16} x={700} y={1150} size={330} tipo="check" />
      <Bolha3D a={22} x={420} y={1560} size={260} tipo="digitando" foco={3} />
      <Wa3D a={26} x={820} y={1560} size={240} angulo="dir" />
    </Sequence>
    <Sequence from={120} durationInFrames={120}>
      <Fundo p="vermelho" a={0} />
      <Compartilhar3D a={4} y={1080} size={760} />
    </Sequence>
    <Sequence from={240} durationInFrames={120}>
      <Fundo p="papel" a={0} />
      <CelularTela3D a={4} x={540} y={960} size={1300}>
        <div style={{width: TELA.w, height: TELA.h, background: C.paper, paddingTop: 700}}>
          <Num n="98869-7533" />
          <Num n="98873-7640" />
        </div>
      </CelularTela3D>
    </Sequence>
  </AbsoluteFill>
);
registerRoot(() => <Composition id="Teste3D" component={Teste} durationInFrames={360} fps={60} width={1080} height={1920} />);
