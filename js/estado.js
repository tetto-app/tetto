/* Tetto — estado: os dados do app (S) e o estado da tela que as abas compartilham.
   Quem importa sempre lê o valor atual; para trocar um valor, use a função set
   correspondente (um módulo não pode reatribuir variável de outro). */
'use strict';
import {ymNow} from './base.js';
export var KEY='tetto.v1';
export var S=null;
export function setS(d){S=d}
/* mês em vista (aaaa-mm), modo do cabeçalho e aba aberta */
export var cur=ymNow(),mode='mes',tab='home';
export function setCur(v){cur=v}
export function setMode(v){mode=v}
export function setAba(v){tab=v}
