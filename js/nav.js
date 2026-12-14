/* Tetto — nav: ações de tela que as abas pedem ao app (redesenhar, trocar de aba,
   abrir diálogos e formulários). O app.js registra as funções reais ao iniciar
   (registrarNav); assim as abas não importam o app.js e as dependências
   ficam num sentido só: app.js → abas → nav.js. */
'use strict';
export var nav={};
export function registrarNav(fns){Object.assign(nav,fns)}
