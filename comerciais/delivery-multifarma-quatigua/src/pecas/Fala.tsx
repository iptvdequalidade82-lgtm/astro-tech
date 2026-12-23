import React from 'react';
import {Frase} from './Frase';

/** Frase com o espaço entre palavras proporcional ao tamanho do texto (o `gap` da Frase é em `em` do pai). */
export const Fala: React.FC<React.ComponentProps<typeof Frase>> = (p) => (
  <div style={{fontSize: p.tamanho ?? 120}}>
    <Frase {...p} />
  </div>
);
