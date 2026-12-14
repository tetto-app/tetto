/* Tetto — base: constantes, ícones e utilidades puras (sem estado do app). */
'use strict';

export var COLORS=['#7c9cff','#34d399','#f472b6','#fbbf24','#60a5fa','#a78bfa','#fb923c','#2dd4bf','#f87171'];
export var CURRENCIES=['BRL','EUR','USD','GBP'];
export var MESES=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
export var MES3=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
export var GN={n:'Necessidades',d:'Desejos',p:'Poupança'};
export var TIPO_CONTA={conta:'Conta bancária',carteira:'Dinheiro',cartao:'Cartão de crédito',invest:'Investimento'};
export var ICO_CONTA={conta:'🏦',carteira:'👛',cartao:'💳',invest:'📈'};
/* ícones disponíveis para categorias e contas */
export var ICONS=['🏠','🏢','🛋️','💡','💧','🔥','📶','📺',
  '🛒','🍔','🍕','🍽️','☕','🍺','🥦','🍰',
  '🚗','⛽','🚇','🚕','✈️','🚲','🛵','🅿️',
  '💊','🏥','🦷','💪','💇','🧴','👶','🐶',
  '🎉','🎬','🎮','🎵','📚','🎓','🏖️','🎁',
  '🛍️','👕','👟','💻','📱','🧾','📑','🔧','🧹',
  '💰','💵','💳','🏦','👛','📈','🐷','💎',
  '✨','🏷️','📌','❤️','🧳','⚡'];

/* ícones de traço (SVG); o dado guardado continua sendo o emoji */
export var SVGI=(function(){var c=function(x,y,r){return'<circle cx="'+x+'" cy="'+y+'" r="'+r+'"/>'},p=function(d){return'<path d="'+d+'"/>'},CAR=p('M5 17H3v-5l2-5h14l2 5v5h-2M5 12h14M9.5 17h5')+c(7.5,17,2)+c(16.5,17,2),m={
'🏠':p('M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6'),
'🏢':p('M5 21V3h10v18M15 9h4v12M3 21h18M8 7h1M11 7h1M8 11h1M11 11h1M8 15h1M11 15h1'),
'🛋️':p('M4 11V8a2 2 0 012-2h12a2 2 0 012 2v3M2 13a2 2 0 014 0v2h12v-2a2 2 0 014 0v5H2zM5 18v2M19 18v2'),
'💡':p('M9 18h6M10 21h4M12 3a6 6 0 00-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0012 3z'),
'💧':p('M12 3s-6 6.5-6 11a6 6 0 0012 0c0-4.5-6-11-6-11z'),
'🔥':p('M12 3c1 3 5 5 5 10a5 5 0 01-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-5.5 1-8.5z'),
'📶':p('M2 9a15 15 0 0120 0M5 12.5a10 10 0 0114 0M8.5 16a5 5 0 017 0M12 19.5h.01'),
'📺':p('M3 7h18v12H3zM8 3l4 4 4-4'),
'🛒':p('M3 4h2l2.4 11h11l2-8H6.2')+c(9,19.5,1.3)+c(18,19.5,1.3),
'🍔':p('M4 10a8 6 0 0116 0zM3 14h18M5 18h14a1 1 0 001-1v-1H4v1a1 1 0 001 1z'),
'🍕':p('M12 21L3 6a14 14 0 0118 0zM4.5 8.5a12 12 0 0115 0')+c(12,11,1)+c(10,15,1),
'🍽️':p('M7 3v18M4 3v5a3 3 0 006 0V3M17 21V3c-2 1-3 3-3 6v4h3'),
'☕':p('M4 9h13v5a5 5 0 01-5 5H9a5 5 0 01-5-5zM17 10h1.5a2.5 2.5 0 010 5H17M8 3v3M12 3v3'),
'🍺':p('M6 8h10v11a2 2 0 01-2 2H8a2 2 0 01-2-2zM16 10h2a2 2 0 012 2v3a2 2 0 01-2 2h-2M6 8a3 3 0 013-3 3 3 0 015 0 2.5 2.5 0 012 3'),
'🥦':p('M5 19c0-8 5-14 15-14 0 10-6 15-14 15zM5 19l8-8'),
'🍰':p('M4 21v-9h16v9zM4 15c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 4 0M12 12V8M12 5.5V5'),
'🚗':CAR,
'⛽':p('M4 21V5a2 2 0 012-2h7a2 2 0 012 2v16M3 21h13M4 10h11M15 8l3 3v7a1.5 1.5 0 003 0V9l-3-3'),
'🚇':'<rect x="5" y="3" width="14" height="14" rx="3"/>'+p('M5 11h14M8 21l2-4M16 21l-2-4')+c(9,14,.6)+c(15,14,.6),
'🚕':CAR+p('M10 7V4h4v3'),
'✈️':p('M2 13l20-8-6 15-4-6zM12 14l4-4'),
'🚲':c(5.5,16.5,3.5)+c(18.5,16.5,3.5)+p('M5.5 16.5L9 9h6l3.5 7.5M9 9l3 7.5L15 9M8 6h3'),
'🛵':c(6,17,3)+c(18,17,3)+p('M9 17h6l2-7h-3M17 10l-1-4h2'),
'🅿️':'<rect x="4" y="4" width="16" height="16" rx="3"/>'+p('M10 16V8h3a2.5 2.5 0 010 5h-3'),
'💊':p('M5 3h2M15 3h2M6 3v5a5 5 0 0010 0V3M11 13v2a4 4 0 008 0v-1')+c(19,12,2),
'🏥':'<rect x="3" y="3" width="18" height="18" rx="3"/>'+p('M12 8v8M8 12h8'),
'🦷':p('M7 3C4.5 3 3 5 3 7.5c0 3 1.5 4 2 7l1 5.5c.3 1.5 2.2 1.4 2.5 0L10 15h4l1.5 5c.3 1.4 2.2 1.5 2.5 0l1-5.5c.5-3 2-4 2-7C21 5 19.5 3 17 3c-2 0-3 1-5 1S9 3 7 3z'),
'💪':p('M6 7v10M18 7v10M3 9.5v5M21 9.5v5M6 12h12'),
'💇':c(6,6,3)+c(6,18,3)+p('M8.5 7.5L20 19M8.5 16.5L20 5'),
'🧴':p('M10 2h4v4h-4zM9 6h6l1 3v11a2 2 0 01-2 2h-4a2 2 0 01-2-2V9zM8 12h8'),
'👶':c(12,12,9)+p('M9 10h.01M15 10h.01M9.5 15a3.5 3.5 0 005 0M12 3c-1 1.5 0 3 1.5 3'),
'🐶':c(5.5,10,1.8)+c(9,5.5,1.8)+c(15,5.5,1.8)+c(18.5,10,1.8)+p('M12 11c-3 0-6 4.5-6 7a2.5 2.5 0 003.5 2.3c1.5-.6 3.5-.6 5 0A2.5 2.5 0 0018 18c0-2.5-3-7-6-7z'),
'🎉':p('M4 20l4-11 7 7zM14 3v2M19 9h2M17.5 6.5L19 5M13 9l2-2'),
'🎬':'<rect x="3" y="9" width="18" height="12" rx="2"/>'+p('M3 9l2.5-5 15 2.5L20 9M8.5 4.6L7 9M14 5.4L12.5 9'),
'🎮':p('M7 7h10a5 5 0 015 5v1a4 4 0 01-7 2.6L14 14h-4l-1 1.6A4 4 0 012 13v-1a5 5 0 015-5zM7 10v4M5 12h4M15.5 11h.01M17.5 13h.01'),
'🎵':p('M9 18V5l11-2v13')+c(6,18,3)+c(17,16,3),
'📚':p('M4 19.5V5a2 2 0 012-2h14v16H6a2 2 0 00-2 2.5zM4 19.5A2 2 0 006 21h14'),
'🎓':p('M2 9l10-5 10 5-10 5zM6 11v5c3 2.5 9 2.5 12 0v-5M22 9v6'),
'🏖️':p('M12 21V11M3 11a9 7 0 0118 0zM3 21h18'),
'🎁':'<rect x="3" y="8" width="18" height="5" rx="1"/>'+p('M5 13v8h14v-8M12 8v13M12 8C10 4 6 4 7.5 6.5S12 8 12 8zM12 8c2-4 6-4 4.5-1.5S12 8 12 8z'),
'🛍️':p('M5 7h14l-1 14H6zM9 10V6a3 3 0 016 0v4'),
'👕':p('M8 3l4 2 4-2 5 4-3 3-2-1v12H8V9l-2 1-3-3z'),
'👟':p('M10 6.5a2 2 0 114 0c0 1.2-2 1.5-2 3V12M12 12l-9 6.5h18z'),
'💻':'<rect x="4" y="5" width="16" height="11" rx="1.5"/>'+p('M2 19h20'),
'📱':'<rect x="7" y="2.5" width="10" height="19" rx="2.5"/>'+p('M11 18h2'),
'🧾':p('M5 3h14v18l-2.5-1.5L14 21l-2-1.5-2 1.5-2.5-1.5L5 21zM9 8h6M9 12h6M9 16h3'),
'🔧':p('M15 4a4.5 4.5 0 00-4.4 5.6L4 16.2a2 2 0 002.8 2.8l6.6-6.6A4.5 4.5 0 0020 9l-2.8 2.8-2.6-.4-.4-2.6L17 6'),
'🧹':p('M19 3l-7 7M9 9l6 6-2 6c-4 0-7-1-9-3l2-2-2-1zM10 13l-3 3'),
'💰':p('M9 3h6l-2 4h-2zM11 7C6 9 4 13 4 16a5 5 0 005 5h6a5 5 0 005-5c0-3-2-7-7-9M12 11v7M14 12.5h-2.8a1.3 1.3 0 000 2.5h1.6a1.3 1.3 0 010 2.5H10'),
'💵':'<rect x="2" y="6" width="20" height="12" rx="2"/>'+c(12,12,2.5)+p('M6 12h.01M18 12h.01'),
'💳':'<rect x="2" y="5" width="20" height="14" rx="2.5"/>'+p('M2 10h20M6 15h4'),
'🏦':p('M3 10l9-6 9 6zM5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 21h18'),
'👛':p('M4 7h15a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2h11v3M16 14h2'),
'📈':p('M3 17l6-6 4 4 8-8M15 7h6v6'),
'🐷':p('M18 9a7 6 0 00-12 0 5 5 0 00-2 4c0 2 1 3 2 4v3h3v-2h6v2h3v-3c1-.8 2-2 2.4-3H21v-3h-1.5A7 7 0 0018 9zM10 6h4M16 11h.01'),
'💎':p('M6 3h12l4 6-10 12L2 9zM2 9h20M12 21L8 9l4-6 4 6z'),
'✨':p('M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 15l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z'),
'🏷️':p('M3 12V4h8l10 10-8 8z')+c(7.5,8,1.3),
'📌':p('M9 3h6M10 3v6l-3 4h10l-3-4V3M12 13v8'),
'❤️':p('M12 20s-8-4.6-8-10.5A4.5 4.5 0 0112 7a4.5 4.5 0 018 2.5C20 15.4 12 20 12 20z'),
'🧳':'<rect x="4" y="7" width="16" height="13" rx="2"/>'+p('M9 7V4h6v3M9 11v5M15 11v5'),
'⚡':p('M13 2L4 14h7l-1 8 9-12h-7z'),
'⚖️':p('M12 3v18M7 21h10M5 7h14M5 7l-3 7a3 3 0 006 0zM19 7l-3 7a3 3 0 006 0z'),
'↩️':p('M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3'),
'⇄':p('M4 8h16M16 4l4 4-4 4M20 16H4M8 12l-4 4 4 4'),
'⚠️':p('M12 3L2 20h20zM12 10v4M12 17h.01'),
'👍':p('M7 10v11H3V10zM7 10l4-7a2 2 0 013 2l-1 4h6a2 2 0 012 2.3l-1.3 7A2 2 0 0117.7 21H7'),
'🎯':c(12,12,9)+c(12,12,5)+c(12,12,1),
'💾':p('M5 3h11l3 3v13a2 2 0 01-2 2H7a2 2 0 01-2-2zM8 3v5h7V3M8 21v-6h8v6'),
'💸':'<rect x="2" y="9" width="20" height="12" rx="2"/>'+c(12,15,2.5)+p('M12 2v5M9.5 4.5L12 2l2.5 2.5'),
'📑':p('M6 3h9l4 4v14H6zM15 3v4h4M9.5 17.5l5-7')+c(10,11,1.2)+c(14,17,1.2),
'•':c(12,12,2)},o={};Object.keys(m).forEach(function(k){o[k.replace(/\uFE0F/g,'')]=m[k]});return o})();
/* bancos: círculo com a cor do banco e as iniciais (sem logo, sem direitos de marca); ícone salvo como "b:chave" */
export var BANCOS={nu:['Nubank','Nu','#820AD1','#fff'],itau:['Itaú','It','#EC7000','#12285F'],brad:['Bradesco','Br','#CC092F','#fff'],bb:['Banco do Brasil','BB','#FCF800','#0038A8'],
  cx:['Caixa','Cx','#005CA9','#fff'],san:['Santander','Sa','#EC0000','#fff'],inter:['Inter','In','#FF7A00','#fff'],c6:['C6 Bank','C6','#242424','#fff'],
  pp:['PicPay','Pp','#11C76F','#fff'],mp:['Mercado Pago','MP','#00B1EA','#fff'],btg:['BTG Pactual','BTG','#0B2D59','#fff'],xp:['XP','XP','#111111','#fff'],
  sicr:['Sicredi','Si','#3FA110','#fff'],sicb:['Sicoob','Sc','#003641','#7DB61C'],neon:['Neon','Ne','#0FB4E8','#fff'],
  porto:['Porto Seguro','PS','#0046C0','#fff']};
export function bancoI(e){var b=/^b:/.test(e)&&BANCOS[e.slice(2)];return b?'<span class="bnk'+(b[1].length>2?' b3':'')+'" style="--bk:'+b[2]+';--bt:'+b[3]+'" aria-hidden="true">'+esc(b[1])+'</span>':''}
export function svgI(e){var bk=bancoI(String(e||''));if(bk)return bk;var m=SVGI[String(e||'').replace(/\uFE0F/g,'')];return m?'<svg class="si" viewBox="0 0 24 24" aria-hidden="true">'+m+'</svg>':'<span class="sie">'+esc(e)+'</span>'}
export var CHEV='<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>';
/* ---------- utilidades ---------- */
export function $(s){return document.querySelector(s)}
export function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
/* filtros que rolam para o lado: centraliza o escolhido */
export function chipsAtivo(root){
  root.querySelectorAll('.chips.scroll').forEach(function(r){
    var on=r.querySelector('.chip.on:not(.rtog)');if(!on||r.scrollWidth<=r.clientWidth)return;
    var a=on.getBoundingClientRect(),b=r.getBoundingClientRect();
    r.scrollLeft+=(a.left-b.left)-(r.clientWidth-a.width)/2;
  });
}
export function pad(n){return String(n).padStart(2,'0')}
export function iso(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
export function todayISO(){return iso(new Date())}
export function parseISO(s){var p=s.split('-').map(Number);return new Date(p[0],p[1]-1,p[2])}
export function dShort(s){var d=parseISO(s);return pad(d.getDate())+'/'+pad(d.getMonth()+1)}
export var WDL=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
export function ymNow(){return todayISO().slice(0,7)}
export function ymAdd(ym,n){var y=+ym.slice(0,4),m=+ym.slice(5,7)-1+n;y+=Math.floor(m/12);m=((m%12)+12)%12;return y+'-'+pad(m+1)}
export function ymLabel(ym){return MESES[+ym.slice(5,7)-1]+' '+ym.slice(0,4)}
export function ymShort(ym){return MES3[+ym.slice(5,7)-1]+'/'+ym.slice(2,4)}
export function daysIn(ym){return new Date(+ym.slice(0,4),+ym.slice(5,7),0).getDate()}
export function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
export function parseNum(v){var s=String(v==null?'':v).trim().replace(/[^\d.,-]/g,'');if(!s)return NaN;if(s.indexOf(',')>=0)s=s.replace(/\./g,'').replace(',','.');return Number(s)}
/* valores em dinheiro sempre com duas casas depois da vírgula (12,50 e não 12,5) */
export function showNum(n){return(n==null||isNaN(n))?'':(Math.round(n*100)/100).toFixed(2).replace('.',',')}
/* ao sair do campo, completa as duas casas (12,5 → 12,50); contas da calculadora ficam como estão */
export function isISO(s){return typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)}
export function isYM(s){return typeof s==='string'&&/^\d{4}-\d\d$/.test(s)}

export function isoAdd(d,n){var x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return x.getFullYear()+'-'+pad(x.getMonth()+1)+'-'+pad(x.getDate())}
