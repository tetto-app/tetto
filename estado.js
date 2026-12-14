/* Tetto — estado: os dados do app (S), compartilhados por todos os módulos.
   Quem importa S sempre lê o valor atual; para trocar os dados inteiros
   (backup importado, apagar tudo), use setS. */
'use strict';
export var KEY='tetto.v1';
export var S=null;
export function setS(d){S=d}
