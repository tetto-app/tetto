/* Tetto: lógica do app (sem bibliotecas). Os dados ficam só no aparelho (localStorage). */
(function(){
'use strict';
var KEY='tetto.v1';
/* tema escuro ou claro: preferência deste aparelho (fica fora dos dados e do backup) */
var TEMA_KEY='tetto.tema';
function temaAtual(){try{return localStorage.getItem(TEMA_KEY)==='claro'?'claro':'escuro'}catch(e){return'escuro'}}
function aplicarTema(t){var r=document.documentElement;if(t==='claro')r.dataset.tema='claro';else delete r.dataset.tema;
  var m=document.querySelector('meta[name=theme-color]');if(m)m.content=t==='claro'?'#f2f4f7':'#0f1115';
  var cs=document.querySelector('meta[name=color-scheme]');if(cs)cs.content=t==='claro'?'light':'dark'}
aplicarTema(temaAtual());
var COLORS=['#7c9cff','#34d399','#f472b6','#fbbf24','#60a5fa','#a78bfa','#fb923c','#2dd4bf','#f87171'];
var CURRENCIES=['BRL','EUR','USD','GBP'];
var MESES=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
var MES3=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
var GN={n:'Necessidades',d:'Desejos',p:'Poupança'};
var TIPO_CONTA={conta:'Conta bancária',carteira:'Dinheiro',cartao:'Cartão de crédito',invest:'Investimento'};
var ICO_CONTA={conta:'🏦',carteira:'👛',cartao:'💳',invest:'📈'};
/* ícones disponíveis para categorias e contas */
var ICONS=['🏠','🏢','🛋️','💡','💧','🔥','📶','📺',
  '🛒','🍔','🍕','🍽️','☕','🍺','🥦','🍰',
  '🚗','⛽','🚇','🚕','✈️','🚲','🛵','🅿️',
  '💊','🏥','🦷','💪','💇','🧴','👶','🐶',
  '🎉','🎬','🎮','🎵','📚','🎓','🏖️','🎁',
  '🛍️','👕','👟','💻','📱','🧾','📑','🔧','🧹',
  '💰','💵','💳','🏦','👛','📈','🐷','💎',
  '✨','🏷️','📌','❤️','🧳','⚡'];

/* ícones de traço (SVG); o dado guardado continua sendo o emoji */
var SVGI=(function(){var c=function(x,y,r){return'<circle cx="'+x+'" cy="'+y+'" r="'+r+'"/>'},p=function(d){return'<path d="'+d+'"/>'},CAR=p('M5 17H3v-5l2-5h14l2 5v5h-2M5 12h14M9.5 17h5')+c(7.5,17,2)+c(16.5,17,2),m={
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
var BANCOS={nu:['Nubank','Nu','#820AD1','#fff'],itau:['Itaú','It','#EC7000','#12285F'],brad:['Bradesco','Br','#CC092F','#fff'],bb:['Banco do Brasil','BB','#FCF800','#0038A8'],
  cx:['Caixa','Cx','#005CA9','#fff'],san:['Santander','Sa','#EC0000','#fff'],inter:['Inter','In','#FF7A00','#fff'],c6:['C6 Bank','C6','#242424','#fff'],
  pp:['PicPay','Pp','#11C76F','#fff'],mp:['Mercado Pago','MP','#00B1EA','#fff'],btg:['BTG Pactual','BTG','#0B2D59','#fff'],xp:['XP','XP','#111111','#fff'],
  sicr:['Sicredi','Si','#3FA110','#fff'],sicb:['Sicoob','Sc','#003641','#7DB61C'],neon:['Neon','Ne','#0FB4E8','#fff'],
  porto:['Porto Seguro','PS','#0046C0','#fff']};
function bancoI(e){var b=/^b:/.test(e)&&BANCOS[e.slice(2)];return b?'<span class="bnk'+(b[1].length>2?' b3':'')+'" style="--bk:'+b[2]+';--bt:'+b[3]+'" aria-hidden="true">'+esc(b[1])+'</span>':''}
function svgI(e){var bk=bancoI(String(e||''));if(bk)return bk;var m=SVGI[String(e||'').replace(/\uFE0F/g,'')];return m?'<svg class="si" viewBox="0 0 24 24" aria-hidden="true">'+m+'</svg>':'<span class="sie">'+esc(e)+'</span>'}
var CHEV='<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>';

/* ---------- utilidades ---------- */
function $(s){return document.querySelector(s)}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
/* filtros que rolam para o lado: centraliza o escolhido */
function chipsAtivo(root){
  root.querySelectorAll('.chips.scroll').forEach(function(r){
    var on=r.querySelector('.chip.on:not(.rtog)');if(!on||r.scrollWidth<=r.clientWidth)return;
    var a=on.getBoundingClientRect(),b=r.getBoundingClientRect();
    r.scrollLeft+=(a.left-b.left)-(r.clientWidth-a.width)/2;
  });
}
function pad(n){return String(n).padStart(2,'0')}
function iso(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function todayISO(){return iso(new Date())}
function parseISO(s){var p=s.split('-').map(Number);return new Date(p[0],p[1]-1,p[2])}
function dShort(s){var d=parseISO(s);return pad(d.getDate())+'/'+pad(d.getMonth()+1)}
var WDL=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
function dSep(s){var x=parseISO(s),ym=s.slice(0,7),hj=todayISO();
  /* hoje e ontem pelo nome, para achar logo os lançamentos do dia */
  if(s===hj)return'Hoje';if(s===isoAdd(hj,-1))return'Ontem';
  return WDL[x.getDay()]+', '+x.getDate()+(ym!==cur?' de '+MESES[x.getMonth()].toLowerCase()+(s.slice(0,4)!==cur.slice(0,4)?' de '+s.slice(0,4):''):'')}
function ymNow(){return todayISO().slice(0,7)}
function ymAdd(ym,n){var y=+ym.slice(0,4),m=+ym.slice(5,7)-1+n;y+=Math.floor(m/12);m=((m%12)+12)%12;return y+'-'+pad(m+1)}
function ymLabel(ym){return MESES[+ym.slice(5,7)-1]+' '+ym.slice(0,4)}
function ymShort(ym){return MES3[+ym.slice(5,7)-1]+'/'+ym.slice(2,4)}
function daysIn(ym){return new Date(+ym.slice(0,4),+ym.slice(5,7),0).getDate()}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function parseNum(v){var s=String(v==null?'':v).trim().replace(/[^\d.,-]/g,'');if(!s)return NaN;if(s.indexOf(',')>=0)s=s.replace(/\./g,'').replace(',','.');return Number(s)}
/* valores em dinheiro sempre com duas casas depois da vírgula (12,50 e não 12,5) */
function showNum(n){return(n==null||isNaN(n))?'':(Math.round(n*100)/100).toFixed(2).replace('.',',')}
/* ao sair do campo, completa as duas casas (12,5 → 12,50); contas da calculadora ficam como estão */
document.addEventListener('focusout',function(e){var t=e.target;if(!t||t.tagName!=='INPUT'||t.inputMode!=='decimal'||!/^\s*-?[\d.,]+\s*$/.test(t.value))return;var v=parseNum(t.value);if(!isNaN(v))t.value=showNum(v)});
function isISO(s){return typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)}
function isYM(s){return typeof s==='string'&&/^\d{4}-\d\d$/.test(s)}

/* ---------- dados padrão (sugestões editáveis) ---------- */
function mkSub(nome,modo,diario){return{id:uid(),nome:nome,modo:modo,hist:[{from:ymNow(),v:0}],mes:{},diario:!!diario}}
/* o teto da categoria fica em subs[0] (registro interno; não há subcategorias visíveis) */
function mkCat(tipo,nome,icon,cor,grupo,subs){return{id:uid(),tipo:tipo,nome:nome,icon:icon,cor:cor,grupo:grupo,subs:subs||[mkSub(nome,'teto')]}}
function defaults(){
  var C=COLORS;
  return{v:1,config:{currency:'BRL',rule:{n:50,d:30,p:20},m3:true,m4:true,m5:true,m6:true,m7:true},
    contas:[{id:uid(),nome:'Conta principal',tipo:'conta',saldoIni:0},{id:uid(),nome:'Dinheiro',tipo:'carteira',saldoIni:0},{id:uid(),nome:'Cartão de crédito',tipo:'cartao',saldoIni:0}],
    cats:[
      mkCat('d','Moradia','🏠',C[0],'n'),
      mkCat('d','Mercado','🛒',C[1],'n'),
      mkCat('d','Transporte','🚗',C[4],'n'),
      mkCat('d','Saúde','💊',C[7],'n'),
      mkCat('d','Contas da casa','💡',C[8],'n'),
      mkCat('d','Alimentação fora','🍔',C[6],'d'),
      mkCat('d','Lazer','🎉',C[2],'d'),
      mkCat('d','Compras','🛍️',C[3],'d'),
      mkCat('d','Investimentos','📈',C[5],'p'),
      mkCat('r','Salário','💰',C[1],null),
      mkCat('r','Extras','✨',C[3],null)
    ],
    lanc:[],recs:[],last:{}};
}

/* ---------- validação rígida (dados salvos e backups importados) ---------- */
function okId(x){return typeof x==='string'&&/^[A-Za-z0-9_-]{1,40}$/.test(x)}
function okNum(x){return typeof x==='number'&&isFinite(x)&&x>=0&&x<1e10}
function okSig(x){return typeof x==='number'&&isFinite(x)&&Math.abs(x)<1e10}
function str(x,n){return typeof x==='string'?x.slice(0,n):''}
function clean(d){
  if(!d||!d.config||!Array.isArray(d.cats)||!Array.isArray(d.contas)||!Array.isArray(d.lanc))return null;
  var c=d.config,R=c.rule||{};
  if(CURRENCIES.indexOf(c.currency)<0)return null;
  if(![R.n,R.d,R.p].every(function(x){return okNum(x)&&x<=100}))return null;
  var contas=[],cats=[],lanc=[],i,j;
  for(i=0;i<d.contas.length;i++){var k=d.contas[i];
    if(!k||!okId(k.id)||typeof k.nome!=='string'||!TIPO_CONTA[k.tipo]||!okSig(k.saldoIni))return null;
    var kc={id:k.id,nome:k.nome.slice(0,30),tipo:k.tipo,saldoIni:k.saldoIni};
    if(typeof k.icon==='string'&&k.icon&&k.icon.length<=8)kc.icon=k.icon;
    if(okNum(k.limite))kc.limite=k.limite;
    if(Number.isInteger(k.fecha)&&k.fecha>=1&&k.fecha<=31)kc.fecha=k.fecha;
    if(typeof k.devFat==='string'&&/^\d{4}-(0[1-9]|1[0-2])$/.test(k.devFat))kc.devFat=k.devFat;
    if(Number.isInteger(k.vence)&&k.vence>=1&&k.vence<=31)kc.vence=k.vence;
    contas.push(kc);}
  for(i=0;i<d.cats.length;i++){var ct=d.cats[i];
    if(!ct||!okId(ct.id)||(ct.tipo!=='d'&&ct.tipo!=='r')||typeof ct.nome!=='string'||typeof ct.icon!=='string'||ct.icon.length>8||
       !/^#[0-9A-Fa-f]{3,8}$/.test(ct.cor)||!Array.isArray(ct.subs)||!ct.subs.length)return null;
    if(ct.tipo==='d'&&!GN[ct.grupo])return null;
    var subs=[];
    for(j=0;j<ct.subs.length;j++){var s=ct.subs[j];
      if(!s||!okId(s.id)||typeof s.nome!=='string'||(['fixo','variavel','teto'].indexOf(s.modo)<0)||!Array.isArray(s.hist)||!s.hist.length)return null;
      var hist=[],mes={};
      for(var h=0;h<s.hist.length;h++){if(!s.hist[h]||!isYM(s.hist[h].from)||!okNum(s.hist[h].v))return null;hist.push({from:s.hist[h].from,v:s.hist[h].v})}
      hist.sort(function(a,b){return a.from<b.from?-1:1});
      if(s.mes&&typeof s.mes==='object')Object.keys(s.mes).forEach(function(m){if(isYM(m)&&okNum(s.mes[m]))mes[m]=s.mes[m]});
      var so={id:s.id,nome:s.nome.slice(0,30),modo:s.modo,hist:hist,mes:mes,diario:s.diario===true};
      if(Number.isInteger(s.dia)&&s.dia>=1&&s.dia<=31)so.dia=s.dia;if(okId(s.cta))so.cta=s.cta;
      subs.push(so);}
    cats.push({id:ct.id,tipo:ct.tipo,nome:ct.nome.slice(0,30),icon:ct.icon,cor:ct.cor,grupo:ct.tipo==='d'?ct.grupo:null,subs:subs});}
  if(!contas.length||!cats.some(function(x){return x.tipo==='d'})||!cats.some(function(x){return x.tipo==='r'}))return null;
  for(i=0;i<d.lanc.length;i++){var l=d.lanc[i];
    if(!l||!okId(l.id)||['d','r','t','a'].indexOf(l.tipo)<0||!(l.tipo==='a'||(l.tipo==='d'&&l.est===true&&l.valor<0)?okSig(l.valor):okNum(l.valor))||!isISO(l.data)||!okId(l.conta))return null;
    var o={id:l.id,ts:okNum(l.ts)?l.ts:0,tipo:l.tipo,valor:l.valor,data:l.data,conta:l.conta,desc:str(l.desc,60)};
    if(l.tipo==='a'){/* ajuste de rendimento de investimento: só conta e valor (pode ser negativo) */}
    else if(l.tipo==='t'){if(!okId(l.para))return null;o.para=l.para;if(typeof l.fat==='string'&&/^\d{4}-(0[1-9]|1[0-2])$/.test(l.fat))o.fat=l.fat}
    else{if(!okId(l.cat)||!okId(l.sub))return null;o.cat=l.cat;o.sub=l.sub;
      /* parcela de compra parcelada: grupo, número e total */
      if(l.tipo==='d'&&okId(l.grp)&&Number.isInteger(l.pn)&&Number.isInteger(l.pt)&&l.pt>=2&&l.pt<=60&&l.pn>=1&&l.pn<=l.pt){o.grp=l.grp;o.pn=l.pn;o.pt=l.pt}}
    if(l.tipo==='d'&&typeof l.fat==='string'&&/^\d{4}-(0[1-9]|1[0-2])$/.test(l.fat))o.fat=l.fat;
    if(l.tipo!=='a'&&okId(l.rec))o.rec=l.rec;
    if(l.man===true)o.man=true;
    if(l.tipo==='d'&&l.vc===true)o.vc=true;
    if(l.pg===true&&!l.pend)o.pg=true;
    if(l.tipo==='d'&&l.est===true&&l.valor<0){o.est=true;if(okId(l.ref))o.ref=l.ref}
    if(l.tipo!=='a'&&l.pend===true)o.pend=true;
    lanc.push(o);}
  /* modelos de lançamentos que se repetem todo mês */
  var recs=[];
  if(Array.isArray(d.recs))for(i=0;i<d.recs.length;i++){var rc=d.recs[i];
    if(!rc||!okId(rc.id)||['d','r','t'].indexOf(rc.tipo)<0||!okNum(rc.valor)||!Number.isInteger(rc.dia)||rc.dia<1||rc.dia>31||!okId(rc.conta)||!isYM(rc.inicio)||!(rc.fim===null||isYM(rc.fim)))return null;
    var ro={id:rc.id,tipo:rc.tipo,valor:rc.valor,dia:rc.dia,conta:rc.conta,desc:str(rc.desc,60),inicio:rc.inicio,fim:rc.fim,skip:{}};
    if(rc.tipo==='t'){if(!okId(rc.para))return null;ro.para=rc.para}else{if(!okId(rc.cat)||!okId(rc.sub))return null;ro.cat=rc.cat;ro.sub=rc.sub}
    if(rc.skip&&typeof rc.skip==='object')Object.keys(rc.skip).forEach(function(m){if(isYM(m))ro.skip[m]=true});
    if(rc.pend===true)ro.pend=true;
    /* "por alguns meses": quantas vezes foi programada (para mostrar 3/10) */
    if(Number.isInteger(rc.qtd)&&rc.qtd>=2&&rc.qtd<=120)ro.qtd=rc.qtd;
    /* recorrência criada por subcategoria Fixa (dados antigos) */
    if(rc.auto===true)ro.auto=true;
    recs.push(ro);}
  var last={};
  if(d.last&&typeof d.last==='object')['d','r','t','pf','c','i','res'].forEach(function(t){var x=d.last[t];if(x&&typeof x==='object'){var y={};['cat','sub','conta','para'].forEach(function(f){if(okId(x[f]))y[f]=x[f]});last[t]=y}});
  var cfg={currency:c.currency,rule:{n:R.n,d:R.d,p:R.p}};if(isISO(c.lastBackup))cfg.lastBackup=c.lastBackup;if(c.m3===true)cfg.m3=true;if(c.m4===true)cfg.m4=true;if(c.m5===true)cfg.m5=true;if(c.m6===true)cfg.m6=true;if(c.m7===true)cfg.m7=true;
  return{v:1,config:cfg,contas:contas,cats:cats,lanc:lanc,recs:recs,last:last};
}
function load(){try{var s=clean(JSON.parse(localStorage.getItem(KEY)));if(s)return s}catch(e){}return defaults()}
var S=load();
(function(){var mud=false;S.contas.forEach(function(c){if(c.tipo==='cartao'&&c.saldoIni<0&&!c.devFat){c.devFat=cicloDe(c,todayISO());mud=true}});
  /* compra no cartão não tem pago/pendente: quem é paga é a fatura */
  var ehCard=function(id){var c=contaById(id);return!!(c&&c.tipo==='cartao')};
  S.lanc.forEach(function(l){if(l.tipo==='d'&&l.pend&&ehCard(l.conta)){delete l.pend;mud=true}});
  S.recs.forEach(function(r){if(r.tipo==='d'&&r.pend&&ehCard(r.conta)){delete r.pend;mud=true}});
  if(mud)save()})();
/* gera os lançamentos das recorrências até 12 meses à frente (sem recriar meses excluídos) */
var REC_AHEAD=12;
function ymDiff(a,b){return(+b.slice(0,4)-+a.slice(0,4))*12+(+b.slice(5,7)-+a.slice(5,7))}
function recPos(l){if(!l.rec)return null;var r=S.recs.filter(function(x){return x.id===l.rec})[0];if(!r||!r.fim||!r.qtd)return null;
  return{k:ymDiff(r.inicio,l.data.slice(0,7))+1,n:r.qtd}}
function ensureRecs(){
  var lim=ymAdd(ymNow(),REC_AHEAD),add=0;
  S.recs.forEach(function(r){
    var have={};S.lanc.forEach(function(l){if(l.rec===r.id)have[l.data.slice(0,7)]=1});
    for(var ym=r.inicio;ym<=lim&&(!r.fim||ym<=r.fim);ym=ymAdd(ym,1)){
      if(have[ym]||r.skip[ym])continue;
      var ax=r.auto&&subIdx&&subIdx[r.sub],o={id:uid()+(add++),ts:Date.now()+add,tipo:r.tipo,valor:ax?capFor(ax.s,ym):r.valor,data:ym+'-'+pad(Math.min(r.dia,daysIn(ym))),conta:r.conta,desc:r.desc,rec:r.id};
      if(r.tipo==='t')o.para=r.para;else{o.cat=r.cat;o.sub=r.sub}
      /* meses gerados ficam pendentes (exceto no cartão) */
      if(r.pend)o.pend=true;
      S.lanc.push(o);
    }
  });
  return add;
}
reindex();var mgF=migrarFixos();if(ensureRecs()||mgF)save();
var fatSitC={};
/* situação da fatura em que uma compra cai: paga, aberta ou atrasada (venceu sem pagar) */
function fatSit(c,fy){var k=c.id+'|'+fy;if(fatSitC[k])return fatSitC[k];
  var tt=faturaTotal(c,fy),falta=tt-pagoDe(c,fy),ve=datasFatura(c,fy).ve,pago=!(falta>0.005);
  return fatSitC[k]={pago:pago,atras:!pago&&ve<todayISO(),nome:faturaNome(c,fy),fy:fy}}
function save(){fatSitC={};try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){info('Não foi possível salvar','O navegador recusou guardar os dados neste aparelho. Faça um backup agora em Ajustes.')}}

/* ---------- moeda ---------- */
var nfCache={};
function nf(){var c=S.config.currency;if(!nfCache[c]){try{nfCache[c]=new Intl.NumberFormat('pt-BR',{style:'currency',currency:c})}catch(e){nfCache[c]=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'})}}return nfCache[c]}
/* olhinho: esconde os valores na tela (preferência deste aparelho, fora dos dados e do backup) */
var OCULTO_KEY='tetto.oculto';
function oculto(){try{return localStorage.getItem(OCULTO_KEY)==='1'}catch(e){return false}}
function money(n){return oculto()?curSym()+' •••••':nf().format(n||0)}
function curSym(){var p=nf().formatToParts(0).filter(function(x){return x.type==='currency'})[0];return p?p.value:''}

/* ---------- índices e cálculos ---------- */
var subIdx={};
function reindex(){subIdx={};S.cats.forEach(function(c){c.subs.forEach(function(s){subIdx[s.id]={c:c,s:s}})})}
reindex();
function catById(id){return S.cats.filter(function(c){return c.id===id})[0]}
function contaById(id){return S.contas.filter(function(c){return c.id===id})[0]}
function contaIcon(c){return c.icon||ICO_CONTA[c.tipo]}
/* teto-base vigente no mês: o último valor definido "a partir de" um mês igual ou anterior */
function baseFor(s,ym){var v=s.hist[0].v;for(var i=0;i<s.hist.length;i++){if(s.hist[i].from<=ym)v=s.hist[i].v;else break}return v}
/* teto do mês: pode ter um valor só daquele mês */
function capFor(s,ym){return(s.modo!=='fixo'&&typeof s.mes[ym]==='number')?s.mes[ym]:baseFor(s,ym)}
function setBase(s,ym,v){var h=s.hist.filter(function(x){return x.from!==ym});h.push({from:ym,v:v});h.sort(function(a,b){return a.from<b.from?-1:1});s.hist=h}
function catCap(c,ym){return c.subs.reduce(function(a,s){return a+capFor(s,ym)},0)}
function isInv(id){var c=contaById(id);return!!c&&c.tipo==='invest'}
/* realizado = pago e com data até hoje; o resto (pendente ou com data futura) é previsto */
function isReal(l){return!l.pend&&(l.data<=todayISO()||l.pg===true)}
/* pago de verdade: compra no cartão só conta como paga quando a fatura foi paga */
function isPagoL(l){var c=l.tipo==='d'?contaById(l.conta):null;if(c&&c.tipo==='cartao')return fatSit(c,cicloL(c,l)).pago;return isReal(l)}
/* despesas do mês em pagas e a pagar */
function despPaga(ym){var o={pago:0,aPagar:0};S.lanc.forEach(function(l){if(l.tipo!=='d'||mesOrc(l)!==ym)return;if(isPagoL(l))o.pago+=l.valor;else o.aPagar+=l.valor});return o}
/* totais do mês em realizado e previsto; aplicação líquida = aportes − resgates */
/* mês em que o lançamento conta no orçamento: compra no cartão, no mês do vencimento da fatura; o resto, na própria data */
function mesOrc(l){
  if(l.est&&l.ref){var o=S.lanc.filter(function(x){return x.id===l.ref&&!x.est})[0];if(o)return mesOrc(o)}
  if(l.tipo==='d'){var c=contaById(l.conta);if(c&&c.tipo==='cartao')return vencYM(c,cicloL(c,l))}
  return l.data.slice(0,7);
}
function agg(ym){
  var a={rec:0,desp:0,recP:0,despP:0,apo:0,apoP:0,g:{n:0,d:0,p:0},gP:{n:0,d:0,p:0},sub:{},cat:{},subP:{},catP:{}};
  S.lanc.forEach(function(l){
    if(mesOrc(l)!==ym)return;/* despesa no cartão só conta como paga quando a fatura é paga (igual ao extrato) */var R=l.tipo==='d'?isPagoL(l):isReal(l);
    if(l.tipo==='r'){if(R)a.rec+=l.valor;else a.recP+=l.valor}
    else if(l.tipo==='d'){var x=subIdx[l.sub],S1=R?a.sub:a.subP,C1=R?a.cat:a.catP;
      if(R)a.desp+=l.valor;else a.despP+=l.valor;S1[l.sub]=(S1[l.sub]||0)+l.valor;
      if(x){C1[x.c.id]=(C1[x.c.id]||0)+l.valor;if(x.c.grupo!=='p')(R?a.g:a.gP)[x.c.grupo]+=l.valor}}
    else if(l.tipo==='t'){var de=isInv(l.conta),pa=isInv(l.para),v=pa&&!de?l.valor:de&&!pa?-l.valor:0;if(R)a.apo+=v;else a.apoP+=v}
  });
  a.g.p+=a.apo;a.gP.p+=a.apoP;
  return a;
}
/* limite da regra no mês (receita recebida + prevista); semId ignora o lançamento em edição. Poupança é meta, não limite */
function limiteRegra(g,ym,semId){
  if(g!=='n'&&g!=='d')return null;var a=agg(ym),base=a.rec+a.recP;if(!(base>0))return null;
  var usado=a.g[g]+a.gP[g];
  if(semId){var o=S.lanc.filter(function(l){return l.id===semId})[0];if(o&&o.tipo==='d'&&mesOrc(o)===ym){var xo=subIdx[o.sub];if(xo&&xo.c.grupo===g)usado-=o.valor}}
  return{lim:S.config.rule[g]/100*base,usado:usado,base:base};
}
/* despesas previstas (pago + a pagar) de um escopo (total, categoria, cartão) no mês, opcionalmente até um dia */
function spentScope(sc,ym,maxDay){
  return S.lanc.reduce(function(t,l){
    if(l.tipo!=='d'||mesOrc(l)!==ym||(maxDay&&(l.data.slice(0,7)===ym?+l.data.slice(8):1)>maxDay))return t;
    if(sc==='total')return t+l.valor;
    if(sc.charAt(0)==='k'){var ck=contaById(l.conta);return ck&&ck.tipo==='cartao'&&(sc==='k:all'||l.conta===sc.slice(2))?t+l.valor:t}
    var x=subIdx[l.sub];if(!x)return t;
    if(sc.charAt(0)==='c'&&x.c.id===sc.slice(2))return t+l.valor;
    if(sc.charAt(0)==='s'&&l.sub===sc.slice(2))return t+l.valor;
    return t;
  },0);
}
function capScope(sc,ym){
  if(sc.charAt(0)==='k')return 0;
  if(sc==='total')return S.cats.reduce(function(t,c){return c.tipo==='d'?t+catCap(c,ym):t},0);
  if(sc.charAt(0)==='c'){var c=catById(sc.slice(2));return c?catCap(c,ym):0}
  var x=subIdx[sc.slice(2)];return x?capFor(x.s,ym):0;
}
/* cartão de crédito: em qual fatura (mês de fechamento) cai uma compra */
/* sem dia de fechamento configurado, a fatura segue o mês do calendário */
function fechaDia(c,ym){return Math.min(c.fecha,daysIn(ym))}
/* fatura de uma compra: a escolhida (l.fat) ou a que a data indica */
function cicloL(c,l){return l.fat||cicloDe(c,l.data)}
function cicloDe(c,date){var ym=date.slice(0,7);if(!c.fecha)return ym;return +date.slice(8)<=fechaDia(c,ym)?ym:ymAdd(ym,1)}
function vencYM(c,closeYM){return(c.fecha&&c.vence&&c.vence<=c.fecha)?ymAdd(closeYM,1):closeYM}
/* "Já devia ao começar": entra como saldo anterior na fatura que estava aberta quando foi informado */
function devFatura(c,closeYM){var d=Math.max(0,-(c.saldoIni||0));return d>0&&closeYM===(c.devFat||cicloDe(c,todayISO()))?d:0}
function faturaTotal(c,closeYM){return devFatura(c,closeYM)+S.lanc.reduce(function(t,l){return l.tipo==='d'&&l.conta===c.id&&cicloL(c,l)===closeYM?t+l.valor:t},0)}
/* fatura separada em já gasto (até hoje) e programado (parcelas com data futura) */
function faturaPartes(c,closeYM){var h=todayISO(),g=devFatura(c,closeYM),p=0;S.lanc.forEach(function(l){if(l.tipo==='d'&&l.conta===c.id&&cicloL(c,l)===closeYM){if(l.data<=h)g+=l.valor;else p+=l.valor}});return{g:g,p:p,t:g+p}}
/* mês de fechamento da fatura que vence no mês informado */
function fechaDoVenc(c,ym){return(c.fecha&&c.vence&&c.vence<=c.fecha)?ymAdd(ym,-1):ym}
/* situação da fatura hoje: aberta (antes do fechamento), fechada (até o vencimento) ou vencida */
/* pagamentos ao cartão abatem as faturas da mais antiga para a mais nova; devolve {ym: valor pago} e a sobra (crédito) */
function pagosFatura(c,semId){
  var pago=0,hj=todayISO(),tot={},res={},esc0=[];
  S.lanc.forEach(function(l){if(l.tipo==='d'&&l.conta===c.id){var y=cicloL(c,l);tot[y]=(tot[y]||0)+l.valor}});
  var dv=Math.max(0,-(c.saldoIni||0));if(dv>0){var yd=c.devFat||cicloDe(c,hj);tot[yd]=(tot[yd]||0)+dv}
  S.lanc.forEach(function(l){if(l.tipo!=='t'||l.para!==c.id||!isReal(l)||l.id===semId)return;
    if(l.fat)esc0.push(l);else pago+=l.valor});
  /* pagamento com fatura escolhida vai para ela; o que passar do total volta para a fila */
  esc0.forEach(function(l){var y=l.fat,falta=Math.max(0,(tot[y]||0)-(res[y]||0)),v=Math.min(l.valor,falta);res[y]=(res[y]||0)+v;pago+=l.valor-v});
  var at=cicloDe(c,hj);
  Object.keys(tot).sort().forEach(function(y){if(y>at)return;var v=Math.min(pago,tot[y]-(res[y]||0));res[y]=(res[y]||0)+v;pago-=v});
  res._sobra=Math.round(pago*100)/100;return res;
}
function pagoDe(c,closeYM){return Math.round((pagosFatura(c)[closeYM]||0)*100)/100}
/* quanto falta pagar de uma fatura (semId: ignora o pagamento que está sendo editado) */
function faltaFat(c,ym,semId){return Math.max(0,Math.round((faturaTotal(c,ym)-(pagosFatura(c,semId)[ym]||0))*100)/100)}
/* fatura sugerida para pagar: a mais antiga com saldo em aberto, senão a atual */
function fatPadrao(c,semId){var at=cicloDe(c,todayISO());for(var k=-6;k<=0;k++){var y=ymAdd(at,k);if(faltaFat(c,y,semId)>0)return y}return at}
function fatOpts(c,sel,semId){
  var at=cicloDe(c,todayISO()),L=[];
  for(var k=-3;k<=3;k++){var y=ymAdd(at,k);if(k===0||y===sel||faturaTotal(c,y)>0)L.push(y)}
  return L.map(function(y){var t=faturaTotal(c,y),f=faltaFat(c,y,semId);
    return'<option value="'+y+'"'+(y===sel?' selected':'')+'>'+cap1(faturaNome(c,y))+(y===at?' (aberta)':'')+' · '+(t<=0?'sem compras':f<=0?'paga':'falta '+money(f))+'</option>'}).join('');
}
function situacaoFatura(c,closeYM){
  var tt=faturaTotal(c,closeYM),pg=pagoDe(c,closeYM);
  if(tt>0&&pg>=tt-0.005)return{txt:'paga',cls:'ok'};
  var hj=todayISO(),fe=closeYM+'-'+pad(c.fecha?fechaDia(c,closeYM):daysIn(closeYM)),vy=vencYM(c,closeYM),ve=vy+'-'+pad(Math.min(c.vence||daysIn(vy),daysIn(vy)));
  var parc=pg>0?' · pago '+money(pg)+' de '+money(tt):'';
  if(hj<=fe)return{txt:'aberta'+parc,cls:'acc'};
  if(hj<=ve)return{txt:'fechada · vence '+dShort(ve)+parc,cls:'warn'};
  if(tt<=0)return{txt:'sem compras',cls:'s'};
  return{txt:'vencida em '+dShort(ve)+(pg>0?parc:' · não paga'),cls:'bad'};
}
/* datas da fatura no Início: fechamento e vencimento; a situação fica embaixo do valor */
/* botão da fatura (Pagar ou Reabrir) na aba Cartões */
function cardAcao(c){var fy=fechaDoVenc(c,cur),tt=faturaTotal(c,fy),falta=Math.max(0,tt-pagoDe(c,fy));
  /* aberta: cinza; fechada: azul (hora de pagar); atrasada: vermelho (urgente) */
  var w=sitPalavra(situacaoFatura(c,fy)),urg=w==='fechada'?' urgf':w==='atrasada'?' urga':'';
  if(falta>0.005&&tt>0)return '<button type="button" class="chip apchip'+urg+'" data-act="kpay" data-id="'+c.id+'">Pagar</button>';
  if(tt>0)return '<button type="button" class="chip apchip apsec" data-act="kreopen" data-id="'+c.id+'">Reabrir</button>';
  return ''}
function sitPalavra(sit){var w=sit.txt.split(' ')[0];return w==='vencida'?'atrasada':w==='aberta'||w==='fechada'?w:''}
function faturaNome(c,closeYM){return'fatura de '+MESES[+vencYM(c,closeYM).slice(5,7)-1].toLowerCase()+(vencYM(c,closeYM).slice(0,4)!==ymNow().slice(0,4)?' '+vencYM(c,closeYM).slice(0,4):'')}
function pct(g,t){return t>0?g/t*100:null}
function st(p){return p==null?'':p===Infinity?'warn':p>100?'bad':p>=70?'warn':'ok'}
function pctTxt(p){return p==null?'—':p===Infinity?'sem teto':Math.round(p)+'%'}
/* velocímetro (meio arco): azul, amarelo a partir de 90%, vermelho acima de 100% */
function gauge(p,pos,sm,txt){var c=pos?'ok':p>100?'bad':p>=90?'warn':'ok',f=p==null?0:Math.max(0,Math.min(p,100)),d='M12 64 A48 48 0 0 1 108 64';
  return'<svg class="gauge '+c+'" width="'+(sm?96:120)+'" height="'+(sm?58:72)+'" viewBox="0 0 120 72" aria-hidden="true"><path class="gt" d="'+d+'"/>'+(f>0?'<path class="gf" d="'+d+'" pathLength="100" stroke-dasharray="'+f+' 100"/>':'')+'<text x="60" y="58" text-anchor="middle">'+(txt!=null?txt:p==null?'—':Math.round(p)+'%')+'</text></svg>'}
/* velocímetro de duas camadas (Início): cor forte = pago, clara = a pagar; o número é o previsto */
function gauge2(pp,pv,pos,txt){var c=pos?'ok':pv>100.05?'bad':pv>=90?'warn':'ok',cl=function(x){return Math.max(0,Math.min(x||0,100))},fp=cl(pp),fv=cl(pv),d='M12 64 A48 48 0 0 1 108 64';
  return'<svg class="gauge '+c+'" width="96" height="58" viewBox="0 0 120 72" aria-hidden="true"><path class="gt" d="'+d+'"/>'+(fv>fp?'<path class="gf gfp" d="'+d+'" pathLength="100" stroke-dasharray="'+fv+' 100"/>':'')+(fp>0?'<path class="gf" d="'+d+'" pathLength="100" stroke-dasharray="'+fp+' 100"/>':'')+'<text x="60" y="58" text-anchor="middle">'+txt+'</text></svg>'}
/* saldo de hoje: datas futuras não entram, exceto no cartão (parcelas já ocupam o limite) */
function saldoConta(id){
  var c=contaById(id),v=c?c.saldoIni:0,hj=todayISO(),card=c&&c.tipo==='cartao';
  S.lanc.forEach(function(l){
    if(!card&&!isReal(l))return;
    /* no cartão, compras futuras ocupam o limite, mas pagamento pendente ou futuro ainda não libera */
    if(card&&l.tipo==='t'&&!isReal(l))return;
    if(l.tipo==='r'&&l.conta===id)v+=l.valor;
    else if(l.tipo==='d'&&l.conta===id)v-=l.valor;
    else if(l.tipo==='t'){if(l.conta===id)v-=l.valor;if(l.para===id)v+=l.valor}
    else if(l.tipo==='a'&&l.conta===id)v+=l.valor;
  });
  return v;
}

/* saldo das contas (sem cartão e investimento) no fim de um mês; comPrev inclui pendentes e programados */
function saldoContasFim(ym,comPrev){
  var ids={},fim=ym+'-31',v=0;
  S.contas.forEach(function(c){if(c.tipo==='conta'||c.tipo==='carteira'){ids[c.id]=1;v+=c.saldoIni}});
  S.lanc.forEach(function(l){
    if(l.data>fim||(!comPrev&&!isReal(l)))return;
    if((l.tipo==='r'||l.tipo==='a')&&ids[l.conta])v+=l.valor;
    else if(l.tipo==='d'&&ids[l.conta])v-=l.valor;
    else if(l.tipo==='t'){if(ids[l.conta])v-=l.valor;if(ids[l.para])v+=l.valor}
  });
  /* previsto: as faturas que vencem até o fim do mês também saem das contas (como "Falta pagar nas faturas":
     a do mês e a atrasada do mês anterior); o pagamento de fatura já lançado como pendente não é descontado de novo */
  if(comPrev){var now=ymNow();
    S.contas.forEach(function(c){if(c.tipo!=='cartao'||ym<now)return;
      var pg=pagosFatura(c),fys={},falta=0,pend=0;
      fys[fechaDoVenc(c,ymAdd(now,-1))]=1;
      for(var m=now;m<=ym;m=ymAdd(m,1))fys[fechaDoVenc(c,m)]=1;
      Object.keys(fys).forEach(function(fy){falta+=Math.max(0,faturaTotal(c,fy)-(pg[fy]||0))});
      S.lanc.forEach(function(l){if(l.tipo==='t'&&l.para===c.id&&ids[l.conta]&&l.data<=fim&&!isReal(l))pend+=l.valor});
      v-=Math.max(0,Math.round((falta-pend)*100)/100)});
  }
  return v;
}

/* ---------- estado da interface ---------- */
var cur=ymNow(),mode='mes',tab='home',xf='all',xConta='all',dSc='total',dN=6,dSel=null,rSel=null,gSel=null,dMode='hist',bView='tetos',kEdit=false,preRep=false;
function toast(m){var t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(function(){t.classList.remove('on')},1700)}
function cap1(s){return s.charAt(0).toUpperCase()+s.slice(1)}

/* ---------- cabeçalho: mês e modo ---------- */
/* título do topo diz o que está na tela; em Lançamentos e Orçamento segue o filtro escolhido */
function tituloAba(){
  if(tab==='list'){if(xView==='cal')return'Calendário';return{all:'Transações',d:'Despesas',r:'Receitas',t:'Transferências'}[xf]||'Transações'}
  if(tab==='budget'){if(bView==='analise')return dMode==='proj'?'Projeção':'Histórico';return{all:'Tetos',n:'Necessidades',d:'Desejos',p:'Poupança'}[bGrp]||'Tetos'}
  if(tab==='cards'&&kEdit)return'Editar cartão';
  return{home:'Tetto',cards:'Cartões',more:'Ajustes'}[tab];
}
function renderHeader(){
  var SUB={cards:'Faturas, limites e parcelas',more:'Regra, tema, moeda e backup'};
  $('#hTitle').textContent=tituloAba();
  var showM=tab==='home'||tab==='list'||tab==='budget'||(tab==='cards'&&!kEdit);
  $('#mnav').hidden=!showM;$('#hSub').hidden=showM;$('#hSub').textContent=SUB[tab]||'';
  var isCur=cur===ymNow();
  $('#mLabel').textContent=ymLabel(cur);
  $('#mSub').textContent=tab==='cards'?'Faturas que vencem neste mês':isCur?('Mês atual · dia '+(+todayISO().slice(8))+' de '+daysIn(cur)):(cur<ymNow()?'Mês encerrado':'Mês futuro');
  var segOn=false;$('#seg').hidden=!segOn;if(!segOn)mode='mes';
  $('#mMes').classList.toggle('on',mode==='mes');$('#mHoje').classList.toggle('on',mode==='hoje');
}
function goMonth(n){cur=n===0?ymNow():ymAdd(cur,n);dSel=null;rSel=null;gSel=null;render()}
$('#mPrev').addEventListener('click',function(){goMonth(-1)});
$('#mNext').addEventListener('click',function(){goMonth(1)});
$('#mCur').addEventListener('click',function(){goMonth(0)});
$('#mMes').addEventListener('click',function(){mode='mes';render()});
$('#mHoje').addEventListener('click',function(){mode='hoje';render()});
/* deslizar o dedo para os lados troca o mês */
['#view-home','#view-list','#view-budget'].forEach(function(sel){var x0=null,y0=0,el=$(sel);
  /* arrastar numa fileira que rola para o lado (filtros) não troca o mês */
  el.addEventListener('touchstart',function(e){if(e.touches.length>1||e.target.closest('.chips.scroll')){x0=null;return}x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
  el.addEventListener('touchend',function(e){if(x0==null)return;var dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=null;
    if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.5)goMonth(dx<0?1:-1)},{passive:true});
});
/* botões "Ver ..." levam para outra aba */
document.addEventListener('click',function(e){var g=e.target.closest('[data-go]');if(g)setTab(g.dataset.go)});

function lItem(l,noExt){if(noExt!==true)noExt=false;
  var ico,col,t1,t2,amt,co=contaById(l.conta);
  if(l.tipo==='a'&&co&&co.tipo!=='invest'){ico='⚖️';col='var(--muted)';t1=l.desc||'Ajuste de saldo';t2=co.nome+' · fora das receitas e despesas';amt='<span class="a">'+(l.valor>=0?'+ ':'− ')+money(Math.abs(l.valor))+'</span>'}
  else if(l.tipo==='a'){ico='📈';col='#34d399';t1=l.desc||'Rendimento';t2='Atualização de valor · '+(co?co.nome:'?');amt='<span class="a'+(l.valor>=0?' pos':' neg')+'">'+(l.valor>=0?'+ ':'− ')+money(Math.abs(l.valor))+'</span>'}
  else if(l.tipo==='t'){var b=contaById(l.para),apl=isInv(l.para)&&!isInv(l.conta),res=isInv(l.conta)&&!isInv(l.para),pag=b&&b.tipo==='cartao';
    ico=apl?'📈':res?'↩️':pag?'💳':'⇄';col=(apl||res)?'#34d399':'var(--muted)';
    t1=l.desc||(apl?'Aplicação':res?'Resgate':pag?'Pagamento de fatura':'Transferência');t2=(co?co.nome:'?')+' → '+(b?b.nome:'?')+(pag&&l.fat?' · '+faturaNome(b,l.fat):'');amt='<span class="a">'+money(l.valor)+'</span>'}
  else{var x=subIdx[l.sub]||{c:{nome:'?',icon:'•',cor:'#888888'},s:{nome:'?'}};ico=x.c.icon;col=x.c.cor;t1=l.desc||x.c.nome;t2=x.c.nome;
    amt='<span class="a'+(l.tipo==='r'||l.est?' pos':' neg')+'">'+(l.tipo==='r'||l.est?'+ ':'− ')+money(Math.abs(l.valor))+'</span>';if(l.est&&!/estorno/i.test(t1))t1+=' · estorno'}
  if(l.pt>1)t1+=' ('+l.pn+'/'+l.pt+')';
  if(l.tipo==='d'){var mo=mesOrc(l);if(mo!==l.data.slice(0,7))t2+=' · conta em '+MESES[+mo.slice(5,7)-1].toLowerCase()}
  var hj=todayISO(),pill='';
  /* dois estados: feito ou pendente (atrasado se a data já passou) */
  /* situação num ícone: ✓ verde = pago; anel = pendente (vermelho se atrasado); o nome fica no title */
  var sti=function(k,t){return'<span class="sti '+k+'" role="img" title="'+t+'" aria-label="'+t+'"></span>'};
  var atr=false;
  if(l.pend||(!isReal(l)&&!(co&&co.tipo==='cartao'))){pill=sti('pend',l.tipo==='r'?'A receber':'Pendente');atr=l.data<hj}
  /* compra no cartão: cartãozinho cinza + o ícone da situação da fatura */
  if(l.tipo==='d'&&!l.est&&co&&co.tipo==='cartao'){var fs0=fatSit(co,cicloL(co,l));pill='<span class="stc" aria-hidden="true"></span>'+(fs0.pago?sti('ok','Cartão · fatura paga'):sti('pend',fs0.atras?'Cartão · fatura atrasada':'Cartão · fatura em aberto'));atr=!fs0.pago&&fs0.atras}
  if(!pill&&!l.est){var pa0=l.tipo==='t'?contaById(l.para):null;if(l.tipo==='d'||(pa0&&pa0.tipo==='cartao'))pill=sti('ok','Pago');else if(l.tipo==='r')pill=sti('ok','Recebido')}
  /* linha enxuta: nome e valor; embaixo, categoria, conta e o mês em que conta */
  var naCartao=l.tipo==='d'&&co&&co.tipo==='cartao',sub2=esc(t2);
  if(l.tipo==='d'||l.tipo==='r'){var xs=subIdx[l.sub],mo2=l.tipo==='d'?mesOrc(l):l.data.slice(0,7);
    var rot=xs?xs.c.nome:'';if(rot&&rot.toLowerCase()===t1.replace(/ \(\d+\/\d+\)$/,'').toLowerCase())rot='';
    sub2=(rot?esc(rot)+' · ':'')+(naCartao?'<b class="vcard">'+esc(co.nome)+'</b>':esc(co?co.nome:'?'))+
      (noExt&&naCartao?'':mo2!==l.data.slice(0,7)?' · conta em '+MESES[+mo2.slice(5,7)-1].slice(0,3).toLowerCase():'');
    if(noExt&&naCartao)sub2='compra '+dShort(l.data)+' · '+sub2;}
  return'<button class="ex'+(isReal(l)?'':' pnd')+(naCartao?' excard':'')+'" data-id="'+l.id+'"><span class="ico" style="--cc:'+col+'">'+svgI(ico)+(naCartao?'<span class="icard" aria-hidden="true">💳</span>':'')+'</span><span class="t"><div class="n nf"><span class="nt">'+esc(t1)+(l.rec?' <span class="s" title="Recorrente">↻'+(function(p){return p?' '+p.k+'/'+p.n:''})(recPos(l))+'</span>':'')+'</span></div><div class="s">'+(atr?'<span class="st late">atrasado</span> · ':'')+sub2+'</div></span>'+(pill?'<span class="aw">'+amt+pill+'</span>':amt)+'</button>';
}
/* no Início só o feito (recebido, pago); o que falta fica nos quadros de pendentes logo abaixo */
function tcard(f,rot,cls,feito,falta,rf,rp,so){
  var tot=feito+falta,tg=so?'div':'button';
  return(so?'<div class="bal-it so">':'<button type="button" class="bal-it" data-filtro="'+f+'" aria-label="Ver '+rot.toLowerCase()+' no extrato">')+'<div><div class="l">'+rot+'</div><div class="bal-n '+cls+'">'+money(tot)+'</div>'+
    
    '<div class="tl"><span>'+rf+'</span><b>'+money(feito)+'</b></div>'+(so?'<div class="tl"><span>'+rp+'</span><b>'+money(falta)+'</b></div>':'')+'</div></'+tg+'>'}
function sortL(a,b){return a.data<b.data?1:a.data>b.data?-1:(b.ts||0)-(a.ts||0)}
/* attr (opcional): a linha vira um botão tocável, com seta */
function simpleRow(ico,cor,nome,sub,val,cls,attr){var tg=attr?'button type="button" '+attr:'div',fe=attr?'button':'div';
  return'<div class="krow"><'+tg+' class="khead"><span class="ico" style="--cc:'+cor+'">'+svgI(ico)+'</span><span class="t"><div class="n">'+esc(nome)+'</div>'+(sub?'<div class="s">'+sub+'</div>':'')+'</span><span class="a '+(cls||'')+'">'+val+'</span>'+(attr?CHEV:'')+'</'+fe+'></div>'}

/* ---------- backup ---------- */
function fazerBackup(){S.config.lastBackup=todayISO();save();render();download('tetto-backup-'+todayISO()+'.json',JSON.stringify(S,null,2),'application/json');toast('Backup salvo em Downloads')}
function compartilharBackup(){
  /* abre o compartilhar do celular; se falhar, salva em Downloads e mostra o motivo */
  var dia=todayISO(),txt=JSON.stringify(S,null,2),ok=function(){S.config.lastBackup=dia;save();toast('Backup compartilhado');render()};
  var falha=function(m){fazerBackup();render();info('Backup salvo em Downloads','O menu de compartilhar não abriu neste aparelho. Motivo: '+m)};
  if(!navigator.share)return falha('o navegador não tem a função de compartilhar');
  if(!navigator.canShare||typeof File!=='function')return falha('o navegador não compartilha arquivos');
  /* .txt primeiro: o Chrome do Android não aceita compartilhar .json; o app restaura os dois */
  var tenta=[['tetto-backup-'+dia+'.txt','text/plain'],['tetto-backup-'+dia+'.json','application/json']],arq=null,err='';
  for(var k=0;k<tenta.length&&!arq;k++){try{var f=new File([txt],tenta[k][0],{type:tenta[k][1]});if(navigator.canShare({files:[f]}))arq=f;else err='o navegador recusou o tipo de arquivo'}catch(e){err=(e&&(e.name+': '+e.message))||'erro'}}
  if(!arq)return falha(err);
  navigator.share({files:[arq],title:'Backup do Tetto'}).then(ok).catch(function(e){if(e&&e.name==='AbortError')return;falha((e&&(e.name+(e.message?': '+e.message:'')))||'erro desconhecido')});
}
function diasEntre(a,b){return Math.round((parseISO(b)-parseISO(a))/864e5)}
/* backup atrasado: nunca feito ou há 30 dias ou mais (com pelo menos 5 lançamentos); vira um pontinho na aba Ajustes */
function bkAtraso(){var hj=todayISO(),n=S.lanc.filter(function(l){return l.data<=hj}).length;if(n<5)return null;var lb=S.config.lastBackup;if(!lb)return{nunca:true};var d=diasEntre(lb,hj);return d>=30?{d:d}:null}
function bkLinha(){var lb=S.config.lastBackup,d=lb?diasEntre(lb,todayISO()):0;
  return'<div class="bkult'+(bkAtraso()?' late':'')+'">Último backup: '+(lb?dShort(lb)+(d>0?' · há '+d+(d>1?' dias':' dia'):' · hoje'):'nunca')+'</div>'}
function download(name,text,type){
  var blob=new Blob([text],{type:type}),a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();
  setTimeout(function(){URL.revokeObjectURL(a.href)},5000);
}
/* planilha: separador ";" e vírgula decimal (padrão do Excel em português), com acentos (BOM UTF-8) */
function toCSV(){
  /* protege contra fórmulas no Excel, mas deixa número negativo (ex.: -50,00) como número */
  function cell(x){x=String(x==null?'':x);if(/^(?:[=+@\t\r]|-(?![0-9][0-9.,]*$))/.test(x))x="'"+x;return/[;"\n\r]/.test(x)?'"'+x.replace(/"/g,'""')+'"':x}
  var TL={d:'Despesa',r:'Receita',t:'Transferência',a:'Rendimento'},rows=[['Data','Tipo','Categoria','Grupo','Conta','Conta destino','Valor','Parcela','Descrição']];
  S.lanc.slice().sort(function(a,b){return a.data<b.data?-1:a.data>b.data?1:(a.ts||0)-(b.ts||0)}).forEach(function(l){
    var x=subIdx[l.sub],co=contaById(l.conta),pa=contaById(l.para),d=l.data.split('-');
    rows.push([d[2]+'/'+d[1]+'/'+d[0],TL[l.tipo],x?x.c.nome:'',x&&x.c.grupo?GN[x.c.grupo]:'',co?co.nome:'',pa?pa.nome:'',l.valor.toFixed(2).replace('.',','),l.pt>1?l.pn+'/'+l.pt:'',l.desc||'']);
  });
  return'﻿'+rows.map(function(r){return r.map(cell).join(';')}).join('\r\n');
}

/* ---------- Início: tudo o que importa do mês num só lugar ---------- */
/* Início: card Orçamento do mês (velocímetros e categorias) */
function orcMesCard(a){
  var R=S.config.rule,base=a.rec+a.recP,rod='',h=base>0?'<div class="rgsec">':'<div class="card"><div class="ttl">Regra '+R.n+'/'+R.d+'/'+R.p+'</div>';
  /* com receita: três blocos (um por faixa, nome como título); o nome da regra fica no rodapé do total */
  if(!(base>0))h+='<div class="s" style="padding:4px 0 8px">Aparece quando houver receita lançada no mês.</div>';
  else{var somaP=0,somaG=0;h+='<div class="rgau">';['n','d','p'].forEach(function(g){
    var pg=a.g[g]/base*100,p=(a.g[g]+a.gP[g])/base*100,lim=R[g];somaP+=p;somaG+=pg;
    h+='<button type="button" data-act="vgrp" data-g="'+g+'" aria-label="Ver valores de '+GN[g]+'">'+gauge2(lim>0?pg/lim*100:0,lim>0?p/lim*100:0,g==='p',Math.round(p)+'%')+'<span class="n">'+GN[g]+'</span><span class="s">'+(g==='p'?'meta ':'limite ')+lim+'%</span></button>';
  });h+='</div><div class="gleg"><span><i></i>pago</span><span><i class="lt"></i>a pagar</span><span class="gpct">em % da receita</span></div>';
    /* soma das três partes (até 100% da receita) */
    var tot=Math.round(somaP),ov=somaP>100.5;
    rod='<div class="rodape orod"><div class="rtot'+(ov?' ov':'')+'"><div class="rtl"><span>Total da regra '+R.n+'/'+R.d+'/'+R.p+'</span><span class="rtv"><b>'+tot+'%</b><span class="rtlim">limite 100%</span></span></div><i class="rtb"><i class="lt" style="width:'+Math.min(somaP,100)+'%"></i><i style="width:'+Math.min(somaG,100)+'%"></i></i></div></div>'}
  /* total da regra fica no rodapé (fora da caixa); categorias num bloco próprio */
  h+='</div>'+rod+'<div class="card"><div class="ttl">Gastos por categoria</div>';
  var L=[];
  S.cats.forEach(function(c){if(c.tipo!=='d'||c.grupo==='p')return;var t=catCap(c,cur),gg=(a.cat[c.id]||0)+(a.catP[c.id]||0);if(t>0||gg>0)L.push({c:c,t:t,g:gg})});
  if(!L.length)h+='<div class="s" style="padding:4px 0 8px">Nenhum gasto nem teto neste mês.</div>';
  L.sort(function(x,y){return y.g-x.g||y.t-x.t});
  /* agrupadas pela faixa (só o nome: o uso da faixa já está no velocímetro); cada categoria, quanto usa da receita */
  ['n','d'].forEach(function(gk){var LG=L.filter(function(x){return(x.c.grupo||'d')===gk});if(!LG.length)return;
    h+='<div class="cfx"><span>'+GN[gk]+'</span></div>';
  LG.forEach(function(x){var over=x.t>0&&x.g>x.t+0.005;
    h+='<button type="button" class="olin" data-act="ecat" data-id="'+x.c.id+'" aria-label="Ver detalhes de '+esc(x.c.nome)+'"><span class="c2"><span class="nm">'+svgI(x.c.icon)+esc(x.c.nome)+'</span><span class="s">'+(x.t>0?'teto '+money(x.t):'sem teto')+'</span></span><span class="c2 r"><b'+(over?' class="bad"':'')+'>'+money(x.g)+'</b>'+(base>0&&x.g>0?'<span class="s">'+(x.g/base*100<1?'<1':Math.round(x.g/base*100))+'% da receita</span>':'')+'</span></button>'})});
  return h+'</div>';
}
/* detalhe de uma parte da regra (toque no velocímetro): limite, previsto, pago, a pagar e quanto resta */
function gRows(g,a){
  var R=S.config.rule,base=a.rec+a.recP,pago=a.g[g],prev=pago+a.gP[g],lim=base*R[g]/100,P=g==='p';
  var pc=function(v){return base>0?'<em class="gdp">'+Math.round(v/base*100)+'%</em>':''};
  var row=function(sw,l,v,extra,cls){return'<div class="gdr"><span class="gdk">'+(sw?'<i class="gsw'+(sw==='lt'?' lt':'')+'"></i>':'')+l+'</span><span class="gdv">'+(extra||'')+'<b'+(cls?' class="'+cls+'"':'')+'>'+money(v)+'</b></span></div>'};
  var r=lim-prev;
  /* Pago e A pagar são as duas partes do previsto (recuadas) */
  var h=row('',P?'Meta da regra':'Limite da regra',lim,'<em class="gdp">'+R[g]+'%</em>')+row('','Previsto',prev,pc(prev))+
    '<div class="gdl"></div><div class="gdsub">'+row('dk',P?'Guardado':'Pago',pago,pc(pago))+row('lt',P?'A guardar':'A pagar',prev-pago,base>0?'<em class="gdp">'+Math.max(0,Math.round(prev/base*100)-Math.round(pago/base*100))+'%</em>':'')+'</div>'+
    '<div class="gdl"></div>'+
    (P?(r>0.005?row('','Falta para a meta',r,'','warn'):r<-0.005?row('','Acima da meta',-r,'','ok'):row('','Meta atingida',lim,'','ok')):(r>=-0.005?row('','Resta até o limite',r,'','ok'):row('','Passa do limite',-r,'','bad')));
  return'<div class="gdet">'+h+'</div>';
}
/* detalhe de uma categoria (Início): teto, previsto (pago e a pagar) e quanto resta ou passa */
function cDet(id){
  var c=catById(id);if(!c)return;
  var a=agg(cur),base=a.rec+a.recP,pago=a.cat[c.id]||0,prev=pago+(a.catP[c.id]||0),tt=catCap(c,cur),P=c.grupo==='p',r=tt-prev;
  var pc=function(v){return base>0?'<em class="gdp">'+(v>0&&v/base*100<1?'<1':Math.round(v/base*100))+'%</em>':''};
  var row=function(sw,l,v,extra,cls){return'<div class="gdr"><span class="gdk">'+(sw?'<i class="gsw'+(sw==='lt'?' lt':'')+'"></i>':'')+l+'</span><span class="gdv">'+(extra||'')+'<b'+(cls?' class="'+cls+'"':'')+'>'+money(v)+'</b></span></div>'};
  var h=(tt>0?row('','Teto',tt):'<div class="gdr"><span class="gdk">Teto</span><span class="gdv"><b>sem teto</b></span></div>')+row('','Previsto',prev,pc(prev))+
    '<div class="gdl"></div><div class="gdsub">'+row('dk',P?'Guardado':'Pago',pago,pc(pago))+row('lt',P?'A guardar':'A pagar',prev-pago,base>0?'<em class="gdp">'+Math.max(0,Math.round(prev/base*100)-Math.round(pago/base*100))+'%</em>':'')+'</div>'+
    (tt>0?'<div class="gdl"></div>'+(r>=-0.005?row('','Resta até o teto',r,'','ok'):row('','Passa do teto',-r,'','bad')):'');
  var B=[{t:'Ver lançamentos',cls:'primary',v:'ls'},{t:'Fechar',cls:'ghost'}];
  dialog(c.nome,{html:'<div class="gdet">'+h+'</div>'},B,function(v){
    if(v==='ls'){xf='d';xConta='all';xCat=c.id;xRec=false;xDia=null;xView='lista';setTab('list');window.scrollTo(0,0)}
  });
}
function gDet(g){
  dialog(GN[g],{html:gRows(g,agg(cur))},[{t:'Ver no Orçamento',cls:'primary',v:'orc'},{t:'Fechar',cls:'ghost'}],function(v){if(v==='orc'){bView='tetos';bGrp=g;setTab('budget')}});
}
function renderHome(){
  var a=agg(cur),h='',hj=todayISO();
  var capT=S.cats.reduce(function(x,c){return c.tipo==='d'?x+catCap(c,cur):x},0);
  if(!S.lanc.length&&capT===0)h+='<div class="card"><div class="ttl">Comece por aqui</div><ol class="steps"><li>Defina os tetos em <b>Orçamento</b></li><li>Confira suas contas e investimentos aqui no Início e seus cartões em <b>Cartões</b></li><li>Toque no <b>+</b> e lance a receita do mês</li></ol></div>';
  var dp=despPaga(cur),pr=pct(dp.pago,a.rec),now=ymNow(),bmP=a.rec+a.recP-a.desp-a.despP;
  /* em destaque o saldo em contas (acumulado); o balanço do mês fica abaixo */
  var sRot,sV,sPrev=null;
  if(cur===now){sRot='Saldo em contas';sV=saldoContasFim(cur,false);sPrev=saldoContasFim(cur,true);if(Math.abs(sPrev-sV)<0.005)sPrev=null}
  else if(cur<now){sRot='Saldo em contas no fim do mês';sV=saldoContasFim(cur,false)}
  else{sRot='Saldo previsto em contas no fim do mês';sV=saldoContasFim(cur,true)}
  h+='<div class="card bal tetocard"><div class="bal-l">'+sRot+'</div><div class="bal-v '+(sV<0?'neg':'')+'">'+money(sV)+'</div>'+
    (sPrev!==null?'<div class="bal-pv">Previsto no fim do mês: <b class="'+(sPrev<0?'neg':'')+'">'+money(sPrev)+'</b></div>':'')+
    '<div class="bal-row">'+tcard('r','Receitas','pos',a.rec,a.recP,'recebido','a receber')+tcard('d','Despesas','neg',dp.pago,dp.aPagar,'pago','a pagar')+'</div>'+
    '</div>'+
    /* totais e resumos ficam logo abaixo do card, sobre o fundo do app */
    '<div class="rodape"><div class="row sp"><span>Balanço previsto do mês</span><b class="'+(bmP<0?'neg':'pos')+'">'+money(bmP)+'</b></div>'+
    (a.apo?'<div class="row sp"><span>'+svgI('📈')+(a.apo>0?'Aplicado em investimentos':'Resgatado de investimentos')+'</span><b class="'+(a.apo>0?'pos':'')+'">'+money(Math.abs(a.apo))+'</b></div>':'')+'</div>';
  /* ordem do Início: resumo → pendentes → contas e investimentos → cartões → orçamento do mês */
  h+=pendCard();
  var tc=0,ti=0,rows='',irows='';
  S.contas.forEach(function(c){var v=saldoConta(c.id);
    if(c.tipo==='conta'||c.tipo==='carteira'){tc+=v;rows+=simpleRow(contaIcon(c),'var(--accent)',c.nome,'',money(v),v<0?'neg':'','data-act="gerir1" data-id="'+c.id+'" aria-label="Editar '+esc(c.nome)+'"')}
    else if(c.tipo==='invest'){ti+=v;irows+=simpleRow(contaIcon(c),'#34d399',c.nome,'',money(v),'','data-act="gerir1" data-id="'+c.id+'" aria-label="Abrir '+esc(c.nome)+'"')}});
  /* subtítulos Contas / Investimentos: o grupo se reconhece sem depender do nome (só aparecem se o grupo tem itens) */
  h+='<div class="card"><div class="ttl">Onde está meu dinheiro</div>'+(rows?'<div class="lbl">Contas</div>'+rows:'')+(irows?'<div class="lbl">Investimentos</div>'+irows:'')+
    '<div class="grid2 addbtns"><button type="button" class="btn newg sm" data-act="addconta">+ Conta</button><button type="button" class="btn newg sm" data-act="addinv">+ Investimento</button></div></div>'+
    '<div class="rodape"><div class="row sp"><span>Em contas</span><b class="'+(tc<0?'neg':'')+'">'+money(tc)+'</b></div>'+
    '<div class="row sp"><span>Investido</span><b>'+money(ti)+'</b></div>'+
    '<div class="row sp rtot"><span>Patrimônio (contas + investimentos)</span><b>'+money(tc+ti)+'</b></div></div>';
  h+=faturasCard();
  h+=orcMesCard(a);
  $('#view-home').innerHTML=h;
}
$('#view-home').addEventListener('click',function(e){
  /* tocar em Receitas ou Despesas abre o extrato do mês já filtrado */
  var f=e.target.closest('[data-filtro]');if(f){xf=f.dataset.filtro;xConta='all';xCat='all';xRec=false;xView='lista';setTab('list');return}
  var pv=e.target.closest('[data-pv]');if(pv){abrirPend(pv.dataset.pv);return}
  var b=e.target.closest('[data-act]');if(!b)return;var a=b.dataset.act;
  if(a==='ires')openSheet(null,'res',{conta:b.dataset.id});
  else if(a==='gerir1')abrirGerir({id:b.dataset.id});
  /* atalhos: categoria abre o detalhe, conta abre a edição, cartão abre a fatura */
  else if(a==='ecat'){cDet(b.dataset.id)}
  else if(a==='vcard'){kSel=b.dataset.id;setTab('cards')}
  else if(a==='addconta'||a==='addinv'){var nc0={id:uid(),nome:a==='addinv'?'Novo investimento':'Nova conta',tipo:a==='addinv'?'invest':'conta',saldoIni:0};S.contas.push(nc0);save();rascunho=nc0.id;renderHome();abrirGerir({id:nc0.id,foco:true})}
  else if(a==='vgrp'){gDet(b.dataset.g)}
  /* marcar como pago (data futura vira hoje) ou pagar a fatura */
  else if(a==='vpago'){var vl=S.lanc.filter(function(x){return x.id===b.dataset.id})[0];if(vl){delete vl.pend;if(vl.data>todayISO())vl.pg=true;save();renderHome();toast(vl.tipo==='r'?'Marcado como recebido':'Marcado como pago')}}
  else if(a==='vfat'){pagarFatura(b.dataset.id,b.dataset.fat)}
  /* tocar no item abre para editar; na fatura, abre o cartão no mês do vencimento com as compras */
  else if(a==='vedit'){var ve=S.lanc.filter(function(x){return x.id===b.dataset.id})[0];if(ve)openSheet(ve)}
  else if(a==='vverfat'){cur=b.dataset.ym;kSel=b.dataset.id;setTab('cards')}
});
/* edição de uma conta ou investimento numa janela por cima do Início (gerId = qual) */
var gerId=null,gerNovo=false,gerIni=false;
/* conta, investimento ou cartão recém-criado: só fica salvo ao tocar em Concluir; fechar de outro jeito descarta */
var rascunho=null;
function descartarRascunho(){if(!rascunho)return;var id=rascunho;rascunho=null;var i=S.contas.findIndex(function(c){return c.id===id});if(i>=0){S.contas.splice(i,1);save();reindex()}}
function novoCartao(){var nk={id:uid(),nome:'Novo cartão',tipo:'cartao',saldoIni:0};S.contas.push(nk);save();kSel=null;
  if(tab!=='cards')setTab('cards');else render();rascunho=nk.id;abrirGerir({id:nk.id,foco:true})}
function renderGerir(){
  var c=contaById(gerId);if(!c){closeSheet();return}
  var inv=c.tipo==='invest',k=S.contas.indexOf(c),novo=gerNovo;
  if(c.tipo==='cartao'){$('#mTitle').textContent=novo?'Novo cartão':'Editar cartão';
    $('#mBody').innerHTML='<div class="kedit">'+cardEditRow(c,k)+'</div><button type="button" class="btn primary" data-act="hdone" style="margin-top:14px">Concluir</button>';return}
  $('#mTitle').textContent=gerNovo?(inv?'Novo investimento':'Nova conta'):(inv?'Editar investimento':'Editar conta');
  var h='<div class="ssub" data-k="'+k+'"><div class="row">'+iconBtn(c)+'<input data-f="knome" value="'+esc(c.nome)+'" maxlength="30" aria-label="Nome"><button type="button" class="x" data-act="rmconta" aria-label="Excluir">✕</button></div>';
  if(novo){
    /* criando (ou ainda sem lançamentos): um campo só, quanto tem hoje */
    h+='<div class="fbox"><label>'+(inv?'Quanto tem nele hoje':'Saldo hoje')+'<input data-f="kini" inputmode="decimal" value="'+(c.saldoIni?showNum(c.saldoIni):'')+'" placeholder="R$ 0,00"></label></div></div>'+
      '<div class="note">'+(inv?'Para aplicar mais (ou programar um aporte todo mês), use + → Investir. Para resgatar ou registrar rendimento, toque no investimento no Início.':'Depois, os lançamentos desta conta mudam o saldo sozinhos.')+'</div>';
  }else{
    /* editando: o valor de hoje vem dos lançamentos; o valor inicial fica escondido em "Corrigir" */
    h+='</div><div class="fbox"><div class="frow"><span>'+(inv?'Valor hoje no Tetto':'Saldo hoje no Tetto')+'</span><b class="'+(saldoConta(c.id)<0?'neg':'')+'">'+money(saldoConta(c.id))+'</b></div></div>';
    if(inv)h+=invDetail(c);
    else h+='<form class="upd fbox" data-id="'+c.id+'" data-kind="ajuste" autocomplete="off"><label>Saldo no banco hoje<input inputmode="decimal" placeholder="Digitar valor" aria-label="Saldo no banco hoje"></label><div class="s updprev">'+AJ_DICA+'</div></form>';
    if(gerIni)h+='<div class="ssub" data-k="'+k+'"><div class="fbox"><label>'+(inv?'Valor ao começar':'Saldo ao começar')+'<input data-f="kini" inputmode="decimal" value="'+showNum(c.saldoIni)+'" placeholder="R$ 0,00"></label></div><div class="s fdica">É quanto havia no dia em que você começou a usar o Tetto. Mudar aqui muda o '+(inv?'valor':'saldo')+' de hoje na mesma diferença.</div></div>';
    else h+='<button type="button" class="btn ghost sm" data-act="gini" style="margin-top:14px">Corrigir '+(inv?'valor':'saldo')+' ao começar</button>';
  }
  $('#mBody').innerHTML=h+'<button type="button" class="btn primary" data-act="hdone" style="margin-top:14px">Concluir</button>';
}
function abrirGerir(opts){
  opts=opts||{};
  if(opts.novoInv){var ni={id:uid(),nome:'Novo investimento',tipo:'invest',saldoIni:0};S.contas.push(ni);save();rascunho=ni.id;opts.id=ni.id;opts.foco=true}
  gerId=opts.id;gerNovo=!!opts.foco;gerIni=false;
  renderGerir();$('#msheet').scrollTop=0;$('#msheet').classList.add('on');$('#backdrop').classList.add('on');
  if(opts.replace)history.replaceState({sheet:1},'');else history.pushState({sheet:1},'');
  if(opts.foco)focusLast($('#mBody'),'[data-f=knome]');
}
var mb=$('#mBody');
mb.addEventListener('input',contaInput);
mb.addEventListener('input',function(e){var f=e.target.closest('form.upd');if(f)updPrev(f)});
mb.addEventListener('change',function(e){if(e.target.dataset.f==='ktipo')mudarTipo(e.target,renderGerir)});
mb.addEventListener('submit',function(e){e.preventDefault();var f=e.target.closest('form.upd');if(f){updPrev(f);if(document.activeElement)document.activeElement.blur()}});
mb.addEventListener('click',function(e){
  var b=e.target.closest('[data-act]');if(!b)return;var a=b.dataset.act;
  if(a==='hdone'){var uf=mb.querySelector('form.upd');if(uf&&uf.querySelector('input').value.trim()&&updSubmit(uf)===false)return;
    rascunho=null;closeSheet();render();return}
  if(a==='gini'){gerIni=true;renderGerir();focusLast(mb,'[data-f=kini]');return}
  if(a==='iapl'||a==='ires'){$('#msheet').classList.remove('on');$('#acts').classList.add('on');
    if(a==='iapl')openSheet(null,'i',{para:b.dataset.id});else openSheet(null,'res',{conta:b.dataset.id});return}
  if(a==='pickc'){openPicker('conta',Number(b.closest('[data-k]').dataset.k));return}
  if(a==='rmconta'){rmConta(Number(b.closest('[data-k]').dataset.k),function(){closeSheet();render()});return}
});
$('#view-home').addEventListener('input',contaInput);
$('#view-home').addEventListener('change',function(e){if(e.target.dataset.f==='ktipo')mudarTipo(e.target,renderHome)});
/* trocar o tipo (conta, dinheiro, investimento) com as checagens necessárias */
function mudarTipo(t,depois){
  var c=S.contas[Number(t.closest('[data-k]').dataset.k)],comum=c.tipo==='conta'||c.tipo==='carteira';
  if(t.value==='invest'&&comum&&contasComuns()<=1){info('Não dá para mudar','É preciso ter pelo menos uma conta bancária ou de dinheiro.');t.value=c.tipo;return}
  if(t.value==='invest'&&S.lanc.some(function(l){return(l.tipo==='d'||l.tipo==='r')&&l.conta===c.id})){info('Não dá para mudar','Essa conta tem receitas ou despesas lançadas. Investimentos só recebem aplicações, resgates e rendimentos.');t.value=c.tipo;return}
  c.tipo=t.value;save();depois();
}
/* atualizar o valor de um investimento: a diferença vira rendimento */
$('#view-home').addEventListener('submit',function(e){
  e.preventDefault();var f=e.target.closest('form.upd');if(f)updSubmit(f);
});
function updSubmit(f){
  var id=f.dataset.id,v=parseNum(f.querySelector('input').value),aj=f.dataset.kind==='ajuste';
  /* reajuste: a diferença vira "Ajuste de saldo" hoje (nem receita nem despesa) */
  if(isNaN(v)||(!aj&&v<0)){toast(aj?'Informe o saldo real da conta hoje':'Informe quanto o investimento vale hoje');return false}
  var d=Math.round((v-saldoConta(id))*100)/100;
  if(Math.abs(d)<0.005)return true;
  S.lanc.push({id:uid(),ts:Date.now(),tipo:'a',valor:d,data:todayISO(),conta:id,desc:aj?'Ajuste de saldo':d>=0?'Rendimento':'Desvalorização'});
  save();renderHome();if($('#msheet').classList.contains('on'))renderGerir();toast(aj?'Saldo ajustado em '+(d>0?'+ ':'− ')+money(Math.abs(d)):(d>=0?'Rendimento de ':'Variação de ')+money(d)+' registrado');return true;
}

/* ---------- Lançamentos (extrato) ---------- */
/* calendário de contas, como uma agenda: tocar num dia mostra o que vence nele, com Pagar e Mudar dia */
var xDia=null,xCat='all',xMove=null,xView='lista',xFOpen=false,xRec=false,xBusca='';
/* busca da Lista: em todos os meses, sem diferenciar maiúsculas e acentos; olha descrição, categoria, conta/cartão e valor */
function buscaNorm(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
function casaBusca(l,q){var sb=subIdx[l.sub],ca=catById(l.cat),co=contaById(l.conta),pa=contaById(l.para),v=Math.abs(l.valor||0);
  return buscaNorm([l.desc,ca&&ca.nome,sb&&sb.c.nome,sb&&sb.s&&sb.s.nome,co&&co.nome,pa&&pa.nome,nf().format(v),v.toFixed(2).replace('.',',')].join(' ')).indexOf(q)>=0}
function ehConta(l){
  if(l.tipo!=='d'||l.est)return false;var co=contaById(l.conta);if(co&&co.tipo==='cartao')return false;
  return!!(l.rec||l.vc||l.pend||l.pg||l.data>todayISO());
}
/* no extrato, a compra no cartão entra no mês em que a fatura é paga, no dia do fechamento
   (se o cartão fecha no mês anterior ao vencimento, no dia do vencimento); o resto, na própria data */
function dataExt(l){if(l.tipo!=='d')return l.data;var c=contaById(l.conta);if(!c||c.tipo!=='cartao')return l.data;
  var fy=fechaDoVenc(c,mesOrc(l)),d=datasFatura(c,fy);return d.fe.slice(0,7)===vencYM(c,fy)?d.fe:d.ve}
function sortExt(a,b){var x=dataExt(a),y=dataExt(b);return x<y?1:x>y?-1:sortL(a,b)}
function nomeL(l){var sb=subIdx[l.sub];return l.desc||(sb?sb.c.nome:'?')}
function vencDoMes(){
  var it={},add=function(d,o){(it[d]=it[d]||[]).push(o)};
  var vD=xf!=='r',vR=xf!=='d';
  S.lanc.forEach(function(l){if(l.data.slice(0,7)!==cur||(xRec&&!l.rec))return;
    if(vD&&ehConta(l))add(l.data,{l:l,d:l.data,pago:isReal(l)});
    else if(vR&&l.tipo==='r'&&!l.est)add(l.data,{l:l,d:l.data,pago:isReal(l),rc:true})});
  if(vD&&!xRec)S.contas.forEach(function(c){if(c.tipo!=='cartao')return;var fy=fechaDoVenc(c,cur),tt=faturaTotal(c,fy);if(!(tt>0))return;
    var d=datasFatura(c,fy),falta=tt-pagoDe(c,fy);add(d.ve,{c:c,fy:fy,d:d.ve,v:tt,pago:falta<=0.005,falta:falta})});
  return it;
}
function calHTML(){
  var y=+cur.slice(0,4),m=+cur.slice(5,7),n=daysIn(cur),first=new Date(y,m-1,1).getDay(),hj=todayISO(),it=vencDoMes();
  var mv=xMove?S.lanc.filter(function(l){return l.id===xMove})[0]:null;if(xMove&&!mv)xMove=null;
  var h='<div class="card cal" id="calCard">';
  if(mv)h+='<div class="hl row sp" style="margin:0 0 10px"><span>Toque no novo dia de <b>'+esc(nomeL(mv))+'</b>. Para outro mês, use as setas lá em cima.</span><button type="button" class="chip" data-act="xmvcancel" style="flex:0 0 auto">Cancelar</button></div>';
  h+='<div class="calh">'+['D','S','T','Q','Q','S','S'].map(function(x){return'<span>'+x+'</span>'}).join('')+'</div><div class="calg'+(mv?' mov':'')+'">';
  for(var i=0;i<first;i++)h+='<span></span>';
  for(var d=1;d<=n;d++){var k=cur+'-'+pad(d),L=it[k]||[];
    var D0=L.filter(function(x){return!x.rc}),rc=L.some(function(x){return x.rc});
    var pag=D0.some(function(x){return!x.pago}),ok=D0.some(function(x){return x.pago});
    var dots=(pag?'<b class="dp"></b>':'')+(ok?'<b class="dr"></b>':'')+(rc?'<b class="dc"></b>':'');
    h+='<button type="button" class="cd'+(k===hj?' hoje':'')+((mv?k===mv.data:k===xDia)?' sel':'')+'" data-dia="'+k+'" aria-label="Dia '+d+'"><span>'+d+'</span><i>'+dots+'</i></button>';
  }
  h+='</div><div class="calleg">'+(xf!=='r'?'<span><b class="dp"></b>a pagar</span><span><b class="dr"></b>pago</span>':'')+(xf!=='d'?'<span><b class="dc"></b>receita</span>':'')+'</div>';
  /* o que vence no dia escolhido: pagar ou mudar de dia */
  if(xDia&&!mv){var D=it[xDia]||[];
    h+='<div class="xlist plist caldia"><div class="dsep"><span>'+dSep(xDia)+'</span>'+(D.length?'<span class="dtot">'+money(D.reduce(function(s,x){return s+(x.c?x.v:x.l.valor)},0))+'</span>':'')+'</div>';
    if(!D.length)h+='<div class="empty">Nada neste dia.</div>';
    D.forEach(function(x){
      var atrC=!x.pago&&x.d<hj?'<span class="st late">atrasado</span>':'';
      if(x.c)h+='<div class="pdr"><button type="button" class="ex" data-act="vverfat" data-id="'+x.c.id+'" data-ym="'+vencYM(x.c,x.fy)+'"><span class="ico" style="--cc:var(--muted)">'+svgI('💳')+'</span><span class="t"><div class="n nf"><span class="nt">'+esc(x.c.nome)+' · '+esc(faturaNome(x.c,x.fy))+'</span></div><div class="s">'+(atrC?atrC+' · ':'')+(x.pago?'paga':x.falta<x.v-0.005?'falta '+money(x.falta):'a pagar')+'</div></span><span class="a'+(x.pago?'':' neg')+'">'+money(x.v)+'</span></button>'+
        (x.pago?'':'<button type="button" class="chip pdbtn" data-act="vfat" data-id="'+x.c.id+'" data-fat="'+x.fy+'">Pagar</button>')+'</div>';
      else{var l=x.l;
        h+='<div class="pdr">'+lItem(l)+
          (x.pago?'':'<button type="button" class="chip pdbtn" data-act="xpagar" data-id="'+l.id+'">'+(x.rc?'Receber':'Pagar')+'</button>')+
          '<button type="button" class="chip pdbtn xmv" data-act="xmove" data-id="'+l.id+'" aria-label="Mudar dia de '+esc(nomeL(l))+'" title="Mudar dia">'+'<svg class="si" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>'+'</button></div>'}
    });
  }
  if(xDia&&!mv)h+='</div>';
  return h+'</div>';
}
/* muda a data de uma conta pelo calendário; num recorrente, o mês de onde ela saiu não é recriado */
function moverDia(nd){
  var l=S.lanc.filter(function(x){return x.id===xMove})[0];xMove=null;
  if(!l||nd===l.data){renderList();return}
  var om=l.data.slice(0,7),nm=nd.slice(0,7);
  if(l.rec&&nm!==om){
    if(S.lanc.some(function(x){return x!==l&&x.rec===l.rec&&x.data.slice(0,7)===nm})){info('Não dá para mudar','"'+nomeL(l)+'" já tem um lançamento em '+ymLabel(nm).toLowerCase()+'. Escolha um dia em '+ymLabel(om).toLowerCase()+'.');renderList();return}
    var r=S.recs.filter(function(x){return x.id===l.rec})[0];if(r)r.skip[om]=true;
  }
  l.data=nd;if(l.tipo==='d')l.vc=true;if(!l.pend&&nd>todayISO())l.pg=true;
  save();xDia=nd;renderList();toast(nomeL(l)+' agora vence em '+dShort(nd));
}
function renderList(soRes){$('#hTitle').textContent=tituloAba();
  if(xDia&&xDia.slice(0,7)!==cur)xDia=null;
  var F=[['all','Tudo'],['d','Despesas'],['r','Receitas'],['t','Transferências']];
  if(xView==='cal'&&xf==='t')xf='all';
  if(xConta!=='all'&&!contaById(xConta))xConta='all';if(xCat!=='all'&&!catById(xCat))xCat='all';
  /* duas sub-abas: Lista (extrato do mês) e Calendário (contas e receitas por dia, com Pagar e Mudar dia) */
  /* conta e categoria ficam no botão Filtros (o número diz quantos estão ativos) */
  /* cabeçalho enxuto: Lista | Calendário e o botão Filtros (tipo, recorrentes, conta e categoria ficam dentro dele) */
  var CV=xView==='cal',nF=(xf!=='all')+(xRec?1:0)+(CV?0:(xConta!=='all')+(xCat!=='all')),
    SEG='<div class="xtop"><div class="seg">'+[['lista','Lista'],['cal','Calendário']].map(function(v){return'<button type="button" data-xv="'+v[0]+'" class="'+(xView===v[0]?'on':'')+'">'+v[1]+'</button>'}).join('')+'</div>'+
      '<button type="button" class="xfb'+(xFOpen||nF?' on':'')+'" data-act="xfopen" aria-expanded="'+xFOpen+'" aria-label="Filtros'+(nF?' ('+nF+' ativos)':'')+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg>'+(nF?'<b>'+nF+'</b>':'')+'</button></div>',
    TIPOS=CV?F.filter(function(f){return f[0]!=='t'}):F,
    PAINEL=!xFOpen?'':'<div class="card xfp"><div class="grid2 xfil">'+
      '<label>Tipo<select id="xTipo">'+TIPOS.map(function(f){return'<option value="'+f[0]+'"'+(xf===f[0]?' selected':'')+'>'+f[1]+'</option>'}).join('')+'</select></label>'+
      (CV?'':'<label>Conta ou cartão<select id="xConta"><option value="all">Todas</option>'+S.contas.map(function(c){return'<option value="'+c.id+'"'+(xConta===c.id?' selected':'')+' data-ic="'+esc(contaIcon(c))+'">'+esc(c.nome)+'</option>'}).join('')+'</select></label>'+
      '<label>Categoria<select id="xCat"><option value="all">Todas</option>'+[['d','Despesas'],['r','Receitas']].map(function(t){return'<optgroup label="'+t[1]+'">'+S.cats.filter(function(c){return c.tipo===t[0]}).map(function(c){return'<option value="'+c.id+'"'+(xCat===c.id?' selected':'')+' data-ic="'+esc(c.icon)+'">'+esc(c.nome)+'</option>'}).join('')+'</optgroup>'}).join('')+'</select></label>')+
      '<div class="xrow"><span id="xRecL">Só recorrentes</span><button type="button" class="tgl" role="switch" aria-checked="'+xRec+'" aria-labelledby="xRecL" data-act="xrec"></button></div>'+
      '</div></div>',
    /* filtros ligados: uma linha de etiquetas com ✕ (só aparece quando há filtro) */
    AT=[];
  if(xf!=='all')AT.push(['tipo',F.filter(function(f){return f[0]===xf})[0][1]]);
  if(!CV&&xConta!=='all')AT.push(['conta',contaById(xConta).nome]);
  if(!CV&&xCat!=='all')AT.push(['cat',catById(xCat).nome]);
  if(xRec)AT.push(['rec','Recorrentes']);
  var ATV=AT.length?'<div class="chips scroll xact">'+AT.map(function(x){return'<button type="button" class="chip on" data-xrm="'+x[0]+'" aria-label="Tirar filtro '+esc(x[1])+'">'+esc(x[1])+' <span aria-hidden="true">✕</span></button>'}).join('')+(AT.length>1?'<button type="button" class="chip xlimpa" data-act="xclear">Limpar</button>':'')+'</div>':'';
  if(CV){$('#view-list').innerHTML=SEG+PAINEL+ATV+calHTML();chipsAtivo($('#view-list'));return}
  xDia=null;xMove=null;
  /* barra de busca abaixo do resumo do mês (como no Nubank); o resumo fica na tela durante a busca, para a barra não pular; ao digitar, só o resultado (#xRes) é redesenhado, para o teclado não fechar */
  var q=buscaNorm(xBusca.trim()),
    TOPO=SEG+PAINEL+ATV,BUSCA='<label class="xbusca'+(xBusca?' tem':'')+'"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="xBusca" type="search" placeholder="Buscar lançamento" aria-label="Buscar lançamento em todos os meses" autocomplete="off" enterkeyhint="search" value="'+esc(xBusca)+'"><button type="button" data-act="xbclear" aria-label="Limpar busca">✕</button></label>',
    h='';
  /* tocar num dia do calendário mostra no extrato tudo o que aconteceu naquele dia (inclusive gastos avulsos) */
  /* pagamento de fatura não aparece na lista (as compras já aparecem); só no filtro Transferências */
  var pagFat=function(l){if(l.tipo!=='t'||xf==='t')return false;var p=contaById(l.para);return!!(p&&p.tipo==='cartao')};
  /* Lançamentos é o extrato do mês: cada um pela sua data; compra no cartão no mês em que a fatura é paga (como no Início e no Orçamento) */
  var L=S.lanc.filter(function(l){var de=dataExt(l);return!pagFat(l)&&(q?casaBusca(l,q):xDia?de===xDia:de.slice(0,7)===cur)&&(xf==='all'||l.tipo===xf||(xf==='t'&&l.tipo==='a'))&&(!xRec||l.rec)&&(xConta==='all'||l.conta===xConta||l.para===xConta)&&(xCat==='all'||l.cat===xCat)}).sort(sortExt);
  /* resumo: receitas e despesas sempre lado a lado (com os filtros de conta, categoria e recorrentes); tocar filtra a lista pelo tipo */
  var rec=0,desp=0,recP=0,despP=0;
  S.lanc.forEach(function(l){if(dataExt(l).slice(0,7)!==cur||(xRec&&!l.rec)||!(xConta==='all'||l.conta===xConta||l.para===xConta)||!(xCat==='all'||l.cat===xCat))return;var R=isReal(l);
    if(l.tipo==='r'){if(R)rec+=l.valor;else recP+=l.valor}else if(l.tipo==='d'){if(isPagoL(l))desp+=l.valor;else despP+=l.valor}});
  var filtrado=AT.length>0;
  var tog=function(f,html){var on=xf===f;return html.replace('<div class="bal-it so">','<button type="button" class="bal-it so xtog'+(on?' sel':'')+'" data-xtog="'+f+'" aria-pressed="'+on+'">').replace(/<\/div>$/,'</button>')};
  var colR=tog('r',tcard('r','Receitas','pos',rec,recP,'recebido','a receber',true)),colD=tog('d',tcard('d','Despesas','neg',desp,despP,'pago','a pagar',true));
  /* receitas − despesas do mês (com o que ainda vai entrar ou sair) */
  var bal=rec+recP-desp-despP;
  /* com busca: logo abaixo da barra, quantos foram encontrados */
  if(q)h+='<div class="xbres">'+(L.length===1?'1 lançamento encontrado':L.length+' lançamentos encontrados')+' em todos os meses</div>';
  var RES='<div class="card lres"><div class="bal-row">'+colR+colD+'</div>'+
    '</div><div class="rodape"><div class="row sp"><span>Balanço previsto do mês</span><b class="'+(bal<0?'neg':'pos')+'">'+money(bal)+'</b></div></div>'; /* balanço no rodapé, como no Início */
  if(!L.length)h+='<div class="card"><div class="empty">'+(q?'Nenhum lançamento encontrado com “'+esc(xBusca.trim())+'”.':filtrado?'Nenhum lançamento com esse filtro neste mês.':'Nenhum lançamento neste mês. Toque no + para lançar.')+'</div></div>';
  var groups={},order=[];
  L.forEach(function(l){var de=dataExt(l);if(!groups[de]){groups[de]=[];order.push(de)}groups[de].push(l)});
  /* um box só para o mês; a data é um separador discreto, com o saldo do dia (receitas − despesas) à direita (com o mês quando é de outro mês, como compras que caem nesta fatura) */
  if(order.length)h+='<div class="card xlist">'+order.map(function(d){var net=groups[d].reduce(function(x,l){return x+(l.tipo==='r'?l.valor:l.tipo==='d'?-l.valor:0)},0);
    return'<div class="dsep"><span>'+dSep(d)+'</span>'+(Math.abs(net)>0.005?'<span class="dtot">'+(net<0?'− ':'+ ')+money(Math.abs(net))+'</span>':'')+'</div>'+groups[d].map(function(l){return lItem(l,true)}).join('')}).join('')+'</div>';
  var xr=soRes===true&&$('#xRes');if(xr){xr.innerHTML=h;return}
  $('#view-list').innerHTML=TOPO+RES+BUSCA+'<div id="xRes">'+h+'</div>';chipsAtivo($('#view-list'));
}
$('#view-list').addEventListener('click',function(e){
  if(e.target.closest('[data-act=xbclear]')){e.preventDefault();xBusca='';renderList();var bi=$('#xBusca');if(bi)bi.focus();return}
  var xv=e.target.closest('[data-xv]');if(xv){xView=xv.dataset.xv;xDia=null;xMove=null;renderList();window.scrollTo(0,0);return}
  var b=e.target.closest('[data-xf]');if(b){xf=b.dataset.xf;renderList();return}
  var ca=e.target.closest('[data-act=xmove],[data-act=xmvcancel],[data-act=xpagar],[data-act=vfat]');
  if(ca){var A=ca.dataset.act;
    if(A==='xmove'){xMove=ca.dataset.id;renderList();var cc=$('#calCard');if(cc)cc.scrollIntoView({block:'start'})}
    else if(A==='xmvcancel'){xMove=null;renderList()}
    else if(A==='vfat')openSheet(null,'pf',{para:ca.dataset.id,desc:'Pagamento da fatura',fat:ca.dataset.fat});
    else{var pl=S.lanc.filter(function(x){return x.id===ca.dataset.id})[0];if(pl){delete pl.pend;if(pl.data>todayISO())pl.pg=true;if(pl.tipo==='d')pl.vc=true;save();renderList();toast(pl.tipo==='r'?'Marcado como recebido':'Marcado como pago')}}
    return}
  var dd=e.target.closest('[data-dia]');if(dd){if(xMove){moverDia(dd.dataset.dia);return}xDia=xDia===dd.dataset.dia?null:dd.dataset.dia;renderList();return}
  var xr=e.target.closest('[data-xrm]');if(xr){var k=xr.dataset.xrm;if(k==='tipo')xf='all';else if(k==='conta')xConta='all';else if(k==='cat')xCat='all';else xRec=false;renderList();return}
  var xt=e.target.closest('[data-xtog]');if(xt){xf=xf===xt.dataset.xtog?'all':xt.dataset.xtog;renderList();return}
  if(e.target.closest('[data-act=xclear]')){xf='all';xConta='all';xCat='all';xRec=false;xDia=null;renderList();return}
  if(e.target.closest('[data-act=xfopen]')){xFOpen=!xFOpen;renderList();return}
  if(e.target.closest('[data-act=xrec]')){xRec=!xRec;renderList();return}
  var va=e.target.closest('[data-act=vedit],[data-act=vverfat]');
  if(va){if(va.dataset.act==='vedit'){var vl=S.lanc.filter(function(x){return x.id===va.dataset.id})[0];if(vl)openSheet(vl)}else{cur=va.dataset.ym;kSel=va.dataset.id;setTab('cards')}return}
});
$('#view-list').addEventListener('input',function(e){if(e.target.id!=='xBusca')return;xBusca=e.target.value;e.target.parentNode.classList.toggle('tem',!!xBusca);renderList(true)});
$('#view-list').addEventListener('keydown',function(e){if(e.target.id==='xBusca'&&e.key==='Enter')e.target.blur()});
$('#view-list').addEventListener('change',function(e){if(e.target.id==='xTipo'){xf=e.target.value;renderList()}else if(e.target.id==='xConta'){xConta=e.target.value;renderList()}else if(e.target.id==='xCat'){xCat=e.target.value;renderList()}});

/* ---------- edição de contas e cartões ---------- */
function contasComuns(){return S.contas.filter(function(c){return c.tipo==='conta'||c.tipo==='carteira'}).length}
function rmConta(i,depois){
  var c=S.contas[i];
  if((c.tipo==='conta'||c.tipo==='carteira')&&contasComuns()<=1){info('Não dá para excluir','É preciso ter pelo menos uma conta bancária ou de dinheiro.');return}
  var n=S.lanc.filter(function(l){return l.conta===c.id||l.para===c.id}).length;
  if(n){info('Não dá para excluir','"'+c.nome+'" tem '+n+' lançamentos. Mude a conta desses lançamentos ou exclua-os antes.');return}
  ask('Excluir "'+c.nome+'"?','Essa ação não pode ser desfeita.','Excluir',function(){S.contas.splice(S.contas.indexOf(c),1);save();depois();toast('Excluído')});
}
/* janela de confirmação do próprio app: navegadores embutidos podem bloquear confirm() e alert() */
var dlgCb=null;
function dialog(title,msg,btns,cb,aoFechar){
  $('#dlgT').textContent=title;if(msg&&msg.html)$('#dlgM').innerHTML=msg.html;else $('#dlgM').textContent=msg||'';$('#dlgM').hidden=!msg;
  $('#dlgB').innerHTML=btns.map(function(b,i){return'<button type="button" class="btn '+(b.cls||'ghost')+'" data-i="'+i+'">'+esc(b.t)+'</button>'}).join('');
  dlgCb=function(i){dlgCb=null;$('#dlg').classList.remove('on');var b=btns[i];if(cb&&b&&b.v!==undefined)cb(b.v);else if(aoFechar)aoFechar()};
  $('#dlg').classList.add('on');syncVoltar();
}
$('#dlgB').addEventListener('click',function(e){var b=e.target.closest('[data-i]');if(b&&dlgCb)dlgCb(Number(b.dataset.i))});
$('#dlg').addEventListener('click',function(e){if(e.target.id==='dlg'&&dlgCb)dlgCb(-1)});
function ask(title,msg,okTxt,cb,aoFechar){dialog(title,msg,[{t:okTxt||'Confirmar',cls:'danger',v:true},{t:'Cancelar',cls:'ghost'}],function(){cb()},aoFechar)}
function info(title,msg,aoFechar){dialog(title,msg,[{t:'Entendi',cls:'primary'}],null,aoFechar)}
function contaInput(e){
  var t=e.target,box=t.closest('[data-k]');if(!box)return;var c=S.contas[Number(box.dataset.k)],v,f=t.dataset.f;
  if(f==='knome')c.nome=t.value.trim()||'Conta';
  else if(f==='kini'){v=parseNum(t.value);c.saldoIni=isNaN(v)?0:v}
  else if(f==='kdev'){v=parseNum(t.value);c.saldoIni=isNaN(v)?0:-Math.abs(v);if(c.saldoIni<0){if(!c.devFat)c.devFat=cicloDe(c,todayISO())}else delete c.devFat}
  else if(f==='klim'){v=parseNum(t.value);if(isNaN(v)||v<=0)delete c.limite;else c.limite=v}
  else if(f==='kfec'||f==='kven'){v=parseInt(t.value,10);var k=f==='kfec'?'fecha':'vence';if(v>=1&&v<=31)c[k]=v;else delete c[k]}
  else return;
  save();
}
function iconBtn(c){return'<button type="button" class="ico" data-act="pickc" style="--cc:var(--accent)" aria-label="Escolher ícone">'+svgI(contaIcon(c))+'</button>'}
function focusLast(root,sel){var ins=root.querySelectorAll(sel);ins=ins[ins.length-1];if(ins){ins.focus();ins.select()}}

/* ---------- Cartões: tudo de cartão num só lugar ---------- */
function isoAdd(d,n){var x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return x.getFullYear()+'-'+pad(x.getMonth()+1)+'-'+pad(x.getDate())}
/* Início, "Cartões de crédito": a fatura do mês de cada cartão; no mês atual, também a anterior se ainda estiver aberta */
function faturasCard(){
  var cards=S.contas.filter(function(c){return c.tipo==='cartao'});
  if(!cards.length)return '';
  var tot=0,totF=0,tAtr=0,rows='';
  cards.forEach(function(c){
    var fy=fechaDoVenc(c,cur),atr=0,fa0;
    if(cur===ymNow()){fa0=fechaDoVenc(c,ymAdd(cur,-1));atr=Math.max(0,faturaTotal(c,fa0)-pagoDe(c,fa0));if(atr<=0.005)atr=0}
    var tt=faturaTotal(c,fy),falta=Math.max(0,tt-pagoDe(c,fy)),w=sitPalavra(situacaoFatura(c,fy)),d=datasFatura(c,fy);tot+=falta+atr;totF+=tt;tAtr+=atr;
    var paga=tt>0&&falta<=0.005,late=w==='atrasada'&&!paga,dl;
    /* uma data só: a própria data diz a situação (fecha em = aberta, vence em = fechada) */
    if(paga)dl='<span class="ok">paga</span>';
    else if(late)dl='<span class="late">venceu em '+dShort(d.ve)+'</span>';
    else if(w==='fechada')dl='<b class="warn">vence em '+dShort(d.ve)+'</b>';
    else dl=tt>0?'<b class="acc">fecha em '+dShort(d.fe)+'</b>':'fecha em '+dShort(d.fe);
    var val='<b class="'+(late?'neg':'')+'">'+money(paga?tt:falta)+'</b><span class="kdt">'+dl+'</span>'+(atr?'<span class="kdt"><span class="late">+ '+money(atr)+' de '+MES3[+vencYM(c,fa0).slice(5,7)-1]+' atrasada</span></span>':''); /* atr = fatura do mês anterior ainda não paga */
    rows+=simpleRow(contaIcon(c),'var(--accent)',c.nome,'',val,'kv','data-act="vcard" data-id="'+c.id+'" aria-label="Ver fatura de '+esc(c.nome)+'"');
  });
  return '<div class="card"><div class="ttl">Cartões de crédito</div>'+rows+'</div>'+
    /* rodapé como o das contas: o total das faturas do mês e, em destaque, quanto ainda falta pagar */
    '<div class="rodape"><div class="row sp"><span>Total das faturas do mês</span><b>'+money(totF)+'</b></div>'+
    '<div class="row sp rtot"><span>Falta pagar nas faturas'+(tAtr?' (com atrasadas)':'')+'</span><b class="'+(tot>0?'neg':'')+'">'+money(tot)+'</b></div></div>';
}
function datasFatura(c,fy){
  var vy=vencYM(c,fy),fe=fy+'-'+pad(c.fecha?fechaDia(c,fy):daysIn(fy)),ve=vy+'-'+pad(Math.min(c.vence||daysIn(vy),daysIn(vy)));
  return{fe:fe,ve:ve,ok:!!(c.fecha&&c.vence)};
}
function cardTop(c){
  var fy=fechaDoVenc(c,cur),fa=faturaPartes(c,fy),sit=situacaoFatura(c,fy),d=datasFatura(c,fy),ps=pagosFatura(c),h='';
  var tt=faturaTotal(c,fy),pg=pagoDe(c,fy),falta=Math.max(0,tt-pg),quit=tt>0&&falta<=0.005,sc=sit.cls==='bad'?'bad':'';
  var pags=pagosDe(c,fy);
  /* painel: valor grande + botão; situação e datas numa linha; limite numa barra */
  var st=quit?['✓ Paga','ok']:sitPalavra(sit)?[cap1(sitPalavra(sit)),sitPalavra(sit)==='atrasada'?'bad':sitPalavra(sit)==='fechada'?'warn':'']:[tt>0?'':'Sem compras',''];
  var ax=d.ok?'':' (aprox.)',hj=todayISO(),lin;
  if(pags.length===1&&quit){var co=contaById(pags[0].conta);
    lin='<button type="button" class="kpst kpbtn" data-act="vedit" data-id="'+pags[0].id+'"><span class="ok">✓ Paga em '+dShort(pags[0].data)+'</span> · '+(co?esc(co.nome):'—')+'</button>'}
  else{var w0=sitPalavra(sit),dfe=(d.fe<=hj?'fechou ':'fecha ')+dShort(d.fe)+ax,dve=(d.ve<hj?'venceu ':'vence ')+dShort(d.ve)+ax;
    var kc=w0==='atrasada'?'bad':w0==='fechada'?'warn':w0==='aberta'&&tt>0?'acc':'';
    if(w0==='atrasada'||w0==='fechada')dve='<b class="'+kc+'">'+dve+'</b>';else if(kc)dfe='<b class="'+kc+'">'+dfe+'</b>';
    lin='<div class="kpst">'+(st[0]?(kc?'<b class="'+kc+'">'+st[0]+'</b>':st[0])+' · ':'')+dfe+' · '+dve+'</div>'}
  if(pg>0.005&&!quit)lin+='<div class="kpst">Já pago '+money(pg)+' · falta <span class="'+sc+'">'+money(falta)+'</span></div>';
  h+='<div class="kpv"><div class="kptop"><div class="kpv0"><b class="kpval'+(sc?' bad':'')+'">'+money(fa.t)+'</b>'+lin+'</div>'+cardAcao(c)+'</div>';
  if(c.limite&&cur===ymNow()){var usado=Math.max(0,-saldoConta(c.id)),disp=c.limite-usado,pl=Math.max(0,Math.min(100,disp/c.limite*100));
    h+='<div class="kplim"><div class="kplr"><span>Limite disponível</span><span><b class="'+(disp<0?'bad':'')+'">'+money(disp)+'</b> de '+money(c.limite)+'</span></div><i class="kpbar"><i style="width:'+pl.toFixed(1)+'%"></i></i></div>'}
  h+='</div>';
  if(!(pags.length===1&&quit)){var pl=pagosLinha(c,fy);if(pl)h+='<div class="pagl">'+pl+'</div>'}
  var notas=[];
  if(devFatura(c,fy)>0)notas.push('inclui '+money(devFatura(c,fy))+' que já devia ao começar');
  if(notas.length)h+='<div class="s" style="margin-top:8px">'+cap1(notas.join(' · '))+'</div>';
  if(!d.ok)h+='<div class="s" style="margin-top:4px">Toque no nome do cartão para informar os dias de fechamento e vencimento.</div>';
  if(ps._sobra>0)h+='<div class="note">Você pagou '+money(ps._sobra)+' a mais do que as faturas somam. Esse valor fica como crédito no cartão. Se foi um pagamento lançado duas vezes, exclua um em Lançamentos.</div>';
  return h;
}
/* pagamentos desta fatura, com data e conta; tocar abre o pagamento */
function pagosDe(c,fy){var vm=vencYM(c,fy);return S.lanc.filter(function(l){return l.tipo==='t'&&l.para===c.id&&!l.pend&&(l.fat?l.fat===fy:l.data.slice(0,7)===vm)}).sort(sortL)}
function pagosLinha(c,fy){
  var ps=pagosDe(c,fy);
  var tt=faturaTotal(c,fy),parcial=ps.length>1||(ps.length&&Math.abs(ps[0].valor-tt)>0.005);
  return ps.map(function(l){var co=contaById(l.conta);
    return '<button type="button" class="s linkish" data-act="vedit" data-id="'+l.id+'" style="display:block;background:none;border:0;padding:2px 0;text-align:left">'+(parcial?'Pago '+money(l.valor)+' em ':'Paga em ')+dShort(l.data)+(co?' com '+esc(co.nome):'')+'</button>'}).join('');
}
/* compras da fatura do mês */
function cardMore(c){
  var fy=fechaDoVenc(c,cur),vm=vencYM(c,fy);
  var compras=S.lanc.filter(function(l){return l.tipo==='d'&&l.conta===c.id&&cicloL(c,l)===fy}).sort(sortL);
  return compras.length?compras.map(lItem).join(''):'<div class="empty">Nenhuma compra nesta fatura.</div>';
}
/* pagamentos que quitam a fatura: os feitos para ela ou, se foi quitada por crédito, os mais recentes até cobrir o valor */
/* pagamentos pendentes de uma fatura (por exemplo, depois de Reabrir) */
function pendPagFat(c,fy){var vm=vencYM(c,fy);return S.lanc.filter(function(l){return l.tipo==='t'&&l.para===c.id&&l.pend&&(l.fat?l.fat===fy:l.data.slice(0,7)===vm)})}
/* Pagar fatura: se já houver pagamento pendente, oferece marcá-lo como pago (evita duplicar) */
/* ---------- pendentes: caixinha no Início e janela com A pagar | A receber ---------- */
/* pendente = ainda não aconteceu, do mês na tela, mais os atrasados de meses anteriores. Compra no cartão fica na fatura;
   se a fatura já tem pagamento lançado (pendente), aparece o pagamento no lugar dela */
var pTipo='d';
function pendItens(tp){
  var hj=todayISO(),ini=cur+'-01',out=[];
  S.lanc.forEach(function(l){if(l.est||isReal(l))return;var co=contaById(l.conta),pa=l.tipo==='t'?contaById(l.para):null;
    var ok=tp==='r'?l.tipo==='r':(l.tipo==='d'&&!(co&&co.tipo==='cartao'))||(l.tipo==='t'&&pa&&pa.tipo==='cartao');
    if(ok&&(mesOrc(l)===cur||(l.pend&&l.data<ini&&l.data<hj)))out.push({l:l,d:l.data,v:l.valor})});
  if(tp==='d')S.contas.forEach(function(c){if(c.tipo!=='cartao')return;[fechaDoVenc(c,ymAdd(cur,-1)),fechaDoVenc(c,cur)].forEach(function(fy,i,arr){if(i&&fy===arr[0])return;
    var falta=faturaTotal(c,fy)-pagoDe(c,fy),ve=datasFatura(c,fy).ve;
    if(falta>0.005&&!pendPagFat(c,fy).length&&(i||ve<hj))out.push({c:c,fy:fy,d:ve,v:falta})})});
  return out.sort(function(a,b){return a.d<b.d?-1:a.d>b.d?1:0});
}
function pendCard(){
  if(!pendItens('r').length&&!pendItens('d').length)return'';
  var hj=todayISO(),tile=function(tp){var L=pendItens(tp),tot=0,atr=0;L.forEach(function(x){tot+=x.v;if(x.d<hj)atr++});
    var q=L.length?L.length+(tp==='r'?(L.length>1?' receitas':' receita'):(L.length>1?' contas':' conta')):'em dia';
    return'<button type="button" class="bal-it" data-pv="'+tp+'" aria-label="Ver '+(tp==='r'?'o que falta receber':'o que falta pagar')+'"><div><div class="l">'+(tp==='r'?'A receber':'A pagar')+'</div><div class="bal-n '+(tp==='r'?'pos':'neg')+'">'+money(tot)+'</div>'+
      '<div class="tl"><span>'+q+'</span>'+(atr?'<b class="late">'+atr+(atr>1?' atrasadas':' atrasada')+'</b>':'')+'</div></div></button>'};
  return'<div class="bal-row pend2">'+tile('r')+tile('d')+'</div>';
}
function abrirPend(tp){pTipo=tp;renderPend();$('#psheet').scrollTop=0;$('#psheet').classList.add('on');$('#backdrop').classList.add('on');history.pushState({sheet:1},'')}
function renderPend(){
  var hj=todayISO(),L=pendItens(pTipo),tot=L.reduce(function(s,x){return s+x.v},0),R=pTipo==='r';
  $('#pTitle').textContent='Pendentes · '+ymLabel(cur).toLowerCase();
  var h='<div class="seg">'+[['r','A receber'],['d','A pagar']].map(function(v){return'<button type="button" data-pt="'+v[0]+'" class="'+(pTipo===v[0]?'on':'')+'">'+v[1]+'</button>'}).join('')+'</div>';
  h+='<div class="ptot"><span>'+(R?'Falta receber':'Falta pagar')+'</span><b class="'+(R?'pos':'neg')+'">'+money(tot)+'</b></div>';
  if(!L.length)return $('#pBody').innerHTML=h+'<div class="empty">'+(R?'Nada a receber.':'Nada a pagar.')+' Tudo em dia.</div>';
  var G=[['Atrasados',function(x){return x.d<hj}],['Hoje',function(x){return x.d===hj}],['Próximos',function(x){return x.d>hj}]];
  h+='<div class="xlist plist">'+G.map(function(g){var it=L.filter(g[1]);if(!it.length)return'';
    return'<div class="dsep'+(g[0]==='Atrasados'?' late':'')+'"><span>'+g[0]+'</span><span class="dtot">'+money(it.reduce(function(s,x){return s+x.v},0))+'</span></div>'+it.map(function(x){
      if(x.c)return'<div class="pdr"><button type="button" class="ex" data-act="pverfat" data-id="'+x.c.id+'" data-ym="'+vencYM(x.c,x.fy)+'"><span class="ico" style="--cc:var(--muted)">'+svgI('💳')+'</span><span class="t"><div class="n nf"><span class="nt">'+esc(x.c.nome)+' · '+esc(faturaNome(x.c,x.fy))+'</span></div><div class="s">vence '+dShort(x.d)+'</div></span><span class="a neg">'+money(x.v)+'</span></button><button type="button" class="chip pdbtn" data-act="pfat" data-id="'+x.c.id+'" data-fat="'+x.fy+'">Pagar</button></div>';
      return'<div class="pdr">'+lItem(x.l)+'<button type="button" class="chip pdbtn" data-act="ppagar" data-id="'+x.l.id+'">'+(R?'Receber':'Pagar')+'</button></div>'}).join('')}).join('')+'</div>';
  $('#pBody').innerHTML=h;
}
$('#psheet').addEventListener('click',function(e){
  var s=e.target.closest('[data-pt]');if(s){pTipo=s.dataset.pt;renderPend();return}
  var b=e.target.closest('[data-act]');
  if(b&&b.dataset.act==='ppagar'){var l=S.lanc.filter(function(x){return x.id===b.dataset.id})[0];if(l){delete l.pend;if(l.data>todayISO())l.pg=true;if(l.tipo==='d')l.vc=true;save();renderPend();render();toast(l.tipo==='r'?'Marcado como recebido':'Marcado como pago')}return}
  if(b&&b.dataset.act==='pfat'){$('#psheet').classList.remove('on');pagarFatura(b.dataset.id,b.dataset.fat);return}
  if(b&&b.dataset.act==='pverfat'){hideSheet();cur=b.dataset.ym;kSel=b.dataset.id;setTab('cards');return}
  /* tocar num lançamento: fecha esta janela e abre a edição (o clique segue para o Editar) */
  if(e.target.closest('button.ex'))$('#psheet').classList.remove('on');
});
function pagarFatura(cid,fy){var c=contaById(cid);if(!c)return;var pp=pendPagFat(c,fy);
  if(!pp.length){openSheet(null,'pf',{para:c.id,desc:'Pagamento da fatura',fat:fy});return}
  var tot=pp.reduce(function(t,l){return t+l.valor},0),nms=[];
  pp.forEach(function(l){var co=contaById(l.conta),n=co?co.nome:'?';if(nms.indexOf(n)<0)nms.push(n)});
  /* pagar com outra conta SUBSTITUI o pendente (senão ele fica sobrando em Pendentes e a fatura conta como paga duas vezes) */
  dialog('Já existe pagamento pendente','Esta fatura já tem '+(pp.length>1?pp.length+' pagamentos pendentes':'um pagamento pendente')+' de '+money(tot)+' pela '+nms.join(' e ')+'. Marcar como pago? Se pagar com outra conta, '+(pp.length>1?'os pendentes serão substituídos.':'o pendente será substituído.'),[{t:'Marcar como pago',cls:'primary',v:'ok'},{t:'Pagar com outra conta',cls:'ghost',v:'novo'},{t:'Cancelar',cls:'ghost',v:false}],function(v){
    if(v==='ok'){pp.forEach(function(l){delete l.pend;if(l.data>todayISO())l.pg=true});save();render();toast('Marcado como pago')}
    else if(v==='novo')openSheet(null,'pf',{para:c.id,desc:'Pagamento da fatura',fat:fy,subst:pp.map(function(l){return l.id})})})}
function pagsDaFatura(c,fy){
  var hj=todayISO(),vm=vencYM(c,fy),real=function(l){return l.tipo==='t'&&l.para===c.id&&isReal(l)};
  var d=S.lanc.filter(function(l){return real(l)&&(l.fat?l.fat===fy:l.data.slice(0,7)===vm)});
  if(d.length)return d;
  /* crédito: só pagamentos sem fatura escolhida ou que passaram do total da fatura deles */
  var falta=pagoDe(c,fy),L=S.lanc.filter(function(l){return real(l)&&(!l.fat||faturaTotal(c,l.fat)<l.valor-0.005)}).sort(function(a,b){return b.data<a.data?-1:b.data>a.data?1:(b.ts||0)-(a.ts||0)}),r=[];
  for(var i=0;i<L.length&&falta>0.005;i++){r.push(L[i]);falta-=L[i].valor}
  return r;
}
function nLancFat(c){var fy=fechaDoVenc(c,cur);return S.lanc.filter(function(l){return l.tipo==='d'&&l.conta===c.id&&cicloL(c,l)===fy}).length}
function cardsSummary(cards){
  var T=0;cards.forEach(function(c){T+=faturaPartes(c,fechaDoVenc(c,cur)).t});
  return'<div class="rl" style="padding:6px 4px 10px"><span class="s">Total das faturas de '+esc(ymLabel(cur).toLowerCase())+'</span><b>'+money(T)+'</b></div>';
}
function cardEditRow(c,i){
  return'<div class="ssub" data-k="'+i+'"><div class="row">'+iconBtn(c)+'<input data-f="knome" value="'+esc(c.nome)+'" maxlength="30" aria-label="Nome do cartão"><button type="button" class="x" data-act="rmconta" aria-label="Excluir cartão">✕</button></div>'+
    '<div class="fbox"><label>Limite<input data-f="klim" inputmode="decimal" value="'+showNum(c.limite)+'" placeholder="R$ 0,00"></label>'+
    '<label>Fecha no dia<input data-f="kfec" inputmode="numeric" value="'+(c.fecha||'')+'" placeholder="ex.: 5"></label>'+
    '<label>Vence no dia<input data-f="kven" inputmode="numeric" value="'+(c.vence||'')+'" placeholder="ex.: 12"></label></div>'+
    '<div class="fbox"><label>Já devia ao começar<input data-f="kdev" inputmode="decimal" value="'+showNum(-c.saldoIni||null)+'" placeholder="R$ 0,00"></label></div>'+
    '<div class="s kdevn">Fatura em aberto no dia em que você começou a usar o Tetto.</div></div>';
}
/* aba Cartões: a fatura do mês de cada cartão e as compras; tocar no cartão edita (kEdit = id) */
var kSel=null;
function renderCards(){
  var cards=[],h='';S.contas.forEach(function(c,i){if(c.tipo==='cartao')cards.push([c,i])});
  var one=typeof kEdit==='string'?contaById(kEdit):null;if(kEdit&&!one)kEdit=false;
  if(one){
    h+='<div class="note" style="margin:14px 4px 0">Toque no ícone para trocá-lo.</div><div class="card kedit">'+cardEditRow(one,S.contas.indexOf(one))+'</div>'+
      '<button type="button" class="btn primary" data-act="kdone">Concluir</button>';
  }else{
    if(!cards.length)h+='<div class="card"><div class="empty">Nenhum cartão cadastrado ainda.</div></div>';
    if(kSel&&!contaById(kSel))kSel=null;
    if(cards.length>1)h+='<div class="xtop"><div class="seg kseg">'+[['','Todos']].concat(cards.map(function(x){return[x[0].id,x[0].nome]})).map(function(k){return'<button type="button" class="'+((kSel||'')===k[0]?'on':'')+'" data-ks="'+k[0]+'" aria-pressed="'+((kSel||'')===k[0])+'">'+esc(k[1])+'</button>'}).join('')+'</div></div>';
    if(cards.length>1&&!kSel)h+=cardsSummary(cards.map(function(x){return x[0]}));
    if(kSel)cards=cards.filter(function(x){return x[0].id===kSel});
    cards.forEach(function(x){var c=x[0],fy=fechaDoVenc(c,cur),pg=pagoDe(c,fy),tt=faturaTotal(c,fy),quit=tt>0&&pg>=tt-0.005,n=nLancFat(c);
      h+='<div class="card"><div class="khd"><button type="button" class="row khead" data-act="kone" data-id="'+c.id+'" aria-label="Editar '+esc(c.nome)+'" style="padding:0;min-height:0"><span class="ico" style="--cc:var(--accent)">'+svgI(contaIcon(c))+'</span><span class="t"><div class="n" style="font-size:17px">'+esc(c.nome)+'</div></span></button><button type="button" class="kchev" data-act="kone" data-id="'+c.id+'" aria-label="Editar '+esc(c.nome)+'">'+CHEV+'</button></div>'+
        cardTop(c)+
        /* compras da fatura recolhidas: o botão diz quantas são e abre ou fecha a lista */
        (n?'<button type="button" class="kcomp'+(kAbertas[c.id]?' on':'')+'" data-act="kcomp" data-id="'+c.id+'" aria-expanded="'+!!kAbertas[c.id]+'"><span>'+(kAbertas[c.id]?'Esconder compras':(n===1?'Ver a compra desta fatura':'Ver as '+n+' compras desta fatura'))+'</span>'+CHEV+'</button>'+(kAbertas[c.id]?'<div class="kclist">'+cardMore(c)+'</div>':''):'<div class="s kcnone">Nenhuma compra nesta fatura.</div>')+'</div>';
    });
    h+='<button type="button" class="btn newg" data-act="kadd">+ Novo cartão</button>';
  }
  $('#view-cards').innerHTML=h;chipsAtivo($('#view-cards'));
}
var vk=$('#view-cards'),kAbertas={};
vk.addEventListener('click',function(e){
  var ks=e.target.closest('[data-ks]');if(ks){var sl=ks.parentNode.scrollLeft;kSel=ks.dataset.ks||null;renderCards();var sg=document.querySelector('.kseg');if(sg)sg.scrollLeft=sl;return}
  var b=e.target.closest('[data-act]');if(!b)return;var a=b.dataset.act;
  if(a==='pickc'){openPicker('conta',Number(b.closest('[data-k]').dataset.k));return}
  if(a==='vedit'){var pe=S.lanc.filter(function(x){return x.id===b.dataset.id})[0];if(pe)openSheet(pe);return}
  if(a==='kreopen'){var rc=contaById(b.dataset.id),fy=fechaDoVenc(rc,cur),ps=pagsDaFatura(rc,fy);if(!ps.length){toast('Nenhum pagamento para desfazer');return}
    dialog('Reabrir '+faturaNome(rc,fy)+'?',ps.map(function(l){return money(l.valor)+' em '+dShort(l.data)}).join(', ')+(ps.length>1?' voltam':' volta')+' a ficar pendente. O valor volta para o saldo da conta, e você pode marcar como pago de novo em Lançamentos.',[{t:'Reabrir',cls:'danger',v:true},{t:'Cancelar',cls:'ghost',v:false}],function(ok){
      if(!ok)return;ps.forEach(function(l){l.pend=true});save();renderCards();toast('Fatura reaberta')});return}
  if(a==='kcomp'){kAbertas[b.dataset.id]=!kAbertas[b.dataset.id];renderCards();return}
  if(a==='kpay'){var c=contaById(b.dataset.id);pagarFatura(c.id,fechaDoVenc(c,cur));return}
  if(a==='kone'){abrirGerir({id:b.dataset.id});return}
  else if(a==='kdone'){rascunho=null;kEdit=false;$('#fab').hidden=false;render();window.scrollTo(0,0);return}
  else if(a==='kadd'){novoCartao();return}
  else if(a==='rmconta'){rmConta(Number(b.closest('[data-k]').dataset.k),function(){kEdit=false;$('#fab').hidden=false;render()});return}
  else return;
  renderCards();
});
vk.addEventListener('input',contaInput);

/* ---------- Orçamento: tetos e análise ---------- */
function shortMoney(n){if(oculto())return'•••';var a=Math.abs(n),s=a>=1e6?(a/1e6).toFixed(1).replace('.',',')+' mi':a>=1000?(a/1000).toFixed(a>=1e4?0:1).replace('.',',')+' mil':String(Math.round(a));return(n<0?'-':'')+s}
function scName(sc){
  if(sc==='k:all')return'cartões';
  if(sc.charAt(0)==='k'){var ck=contaById(sc.slice(2));return ck?(/cart/i.test(ck.nome)?ck.nome:'cartão '+ck.nome):'cartões'}
  if(sc==='total')return'despesas';
  if(sc.charAt(0)==='c'){var c=catById(sc.slice(2));return c?c.nome:'despesas'}
  var x=subIdx[sc.slice(2)];return x?x.c.nome+' › '+x.s.nome:'despesas';
}
/* gráfico de barras em SVG, sem bibliotecas. items: [{lab, vals:[{v,col}], cap, hi}] */
function barChart(items,act){
  var W=340,H=200,T=24,B=26,n=items.length,ns=items[0].vals.length,max=1;
  items.forEach(function(it){it.vals.forEach(function(x){max=Math.max(max,x.v)});if(it.cap)max=Math.max(max,it.cap)});
  max*=1.12;
  var slot=W/n,gw=slot*(ns>1?0.72:0.56),bw=(gw-(ns-1)*3)/ns,ph=H-T-B,y=function(v){return T+ph*(1-v/max)};
  var s='<svg viewBox="0 0 '+W+' '+H+'" class="chart" role="img" aria-label="Gráfico de barras por mês"><line x1="0" y1="'+(H-B)+'" x2="'+W+'" y2="'+(H-B)+'" style="stroke:var(--line)"/>';
  items.forEach(function(it,i){
    var x0=slot*i+(slot-gw)/2;
    s+='<g'+(act?' data-act="'+act+'" data-i="'+i+'" style="cursor:pointer"':'')+'><rect x="'+(slot*i)+'" y="0" width="'+slot+'" height="'+H+'" fill="transparent"/>';
    it.vals.forEach(function(x,j){var yy=y(Math.max(0,x.v));s+='<rect x="'+(x0+j*(bw+3))+'" y="'+yy+'" width="'+bw+'" height="'+Math.max(0,H-B-yy)+'" rx="4" style="fill:'+x.col+(it.hi?'':';opacity:.55')+'"/>'});
    if(it.cap)s+='<line x1="'+(x0-3)+'" x2="'+(x0+gw+3)+'" y1="'+y(it.cap)+'" y2="'+y(it.cap)+'" stroke-width="2" stroke-dasharray="4 3" style="stroke:var(--text)"/>';
    if(ns===1&&(n<=6||it.hi)&&it.vals[0].v>0)s+='<text x="'+(x0+gw/2)+'" y="'+(Math.min(y(it.vals[0].v),it.cap?y(it.cap):H)-7)+'" text-anchor="middle" font-size="11" style="fill:var(--text)">'+shortMoney(it.vals[0].v)+'</text>';
    s+='<text x="'+(slot*i+slot/2)+'" y="'+(H-8)+'" text-anchor="middle" font-size="11" style="fill:'+(it.hi?'var(--text)':'var(--muted)')+'">'+esc(it.lab)+'</text></g>';
  });
  return s+'</svg>';
}
/* mensagem de tendência: compara com o mesmo período do mês anterior */
function trendMsg(name,a,b,prevYM,isCur,day){
  var com=name==='despesas'?'':' com '+name,Com=name==='despesas'?'Despesas':'Despesas com '+name;
  var per=isCur?' até o dia '+Math.min(day,daysIn(prevYM)):'',pm=ymLabel(prevYM).toLowerCase();
  if(b<=0&&a<=0)return{cls:'',txt:'Sem despesas'+com+' neste mês nem em '+pm+'.'};
  if(b<=0)return{cls:'warn',icon:'⚠️',txt:'Em '+pm+per+' não houve despesas'+com+'. Neste mês já são '+money(a)+'.'};
  var d=(a-b)/b*100,r=Math.round(Math.abs(d));
  if(d<=-5)return{cls:'ok',icon:'🎉',txt:'Parabéns! Você gastou '+r+'% menos'+com+' do que em '+pm+per+' ('+money(b-a)+' a menos).'};
  if(d>=10)return{cls:d>=25?'bad':'warn',icon:'⚠️',txt:'Atenção: as despesas'+com+' subiram '+r+'% em relação a '+pm+per+' ('+money(a-b)+' a mais).'};
  return{cls:'acc',icon:'👍',txt:Com+' estáveis em relação a '+pm+per+' ('+(d>0?'+':'')+Math.round(d)+'%).'};
}
/* valor completo até R$ 99.999,99; acima, resumido (cabe na coluna do mês da Regra) */
/* "nov 2026" com o mês em largura fixa: o ano termina sempre no mesmo ponto */
function mesAno(ym){return'<span class="mmn">'+MES3[+ym.slice(5,7)-1]+'</span>'+ym.slice(0,4)}
function mCurta(n){return n>=1e5&&!oculto()?curSym()+' '+shortMoney(n):money(n)}
function dashHTML(){
  var isCur=cur===ymNow(),day=isCur?+todayISO().slice(8):null,prev=ymAdd(cur,-1),pday=day?Math.min(day,daysIn(prev)):null,h='';
  var cartoes=S.contas.filter(function(c){return c.tipo==='cartao'}),isK=dSc.charAt(0)==='k';
  if(dSc!=='total'&&!(dSc.charAt(0)==='c'&&catById(dSc.slice(2)))&&!(dSc==='k:all'&&cartoes.length)&&!(isK&&cartoes.some(function(c){return'k:'+c.id===dSc})))dSc='total';
  isK=dSc.charAt(0)==='k';
  var opts='<option value="total" data-ic="💸">Total de despesas</option><optgroup label="Categorias">';
  S.cats.forEach(function(c){if(c.tipo!=='d')return;
    opts+='<option value="c:'+c.id+'" data-ic="'+esc(c.icon)+'">'+esc(c.nome)+'</option>'});
  opts+='</optgroup>';
  if(cartoes.length)opts+='<optgroup label="Cartões de crédito">'+(cartoes.length>1?'<option value="k:all" data-ic="💳">Todos os cartões</option>':'')+cartoes.map(function(c){return'<option value="k:'+c.id+'" data-ic="'+esc(contaIcon(c))+'">'+esc(c.nome)+'</option>'}).join('')+'</optgroup>';
  /* Histórico conta do mês na tela para trás; Projeção, do mês na tela para a frente (o que já está lançado) */
  var P=dMode==='proj',MS=[],hiI=P?0:dN-1;for(var q=0;q<dN;q++)MS.push(P?ymAdd(cur,q):ymAdd(cur,q-dN+1));
  dOpts=opts;
  var name=scName(dSc),a=spentScope(dSc,cur,day),b=spentScope(dSc,prev,pday),m=trendMsg(name,a,b,prev,isCur,day);
  if(!P)h+='<div class="card"><div class="ttl">Tendência · '+esc(ymLabel(cur))+'</div><div class="trend '+m.cls+'">'+(m.icon?'<span class="tic">'+svgI(m.icon)+'</span>':'')+'<span>'+esc(m.txt)+'</span></div>'+
    '<div class="grid2" style="margin-top:12px"><div><div class="l">'+esc(ymShort(cur))+(isCur?' (até hoje)':'')+'</div><div class="v sm">'+money(a)+'</div></div><div><div class="l">'+esc(ymShort(prev))+(isCur?' (até dia '+pday+')':'')+'</div><div class="v sm">'+money(b)+'</div></div></div></div>';
  /* não desenha teto em meses anteriores ao primeiro lançamento (antes de começar a usar o app) */
  var first=S.lanc.reduce(function(m,l){var y=l.data.slice(0,7);return!m||y<m?y:m},null)||ymNow(),items=[];
  MS.forEach(function(ym,i){var v=spentScope(dSc,ym),cp=ym<first?0:capScope(dSc,ym);items.push({ym:ym,lab:MES3[+ym.slice(5,7)-1],cap:cp,hi:i===hiI,vals:[{v:v,col:cp>0&&v>cp?'var(--bad)':'var(--accent)'}]})});
  var sel=(dSel!=null&&items[dSel])?items[dSel]:items[hiI];if(dSel!=null&&items[dSel])items.forEach(function(it,i){it.hi=i===dSel});
  h+='<div class="card"><div class="ttl">'+(P?'Despesas previstas por mês':'Despesas por mês')+(name==='despesas'?'':' · '+esc(name))+'</div>'+barChart(items,'dbar')+
    '<div class="row sp s"><span>'+(isK?'compras no mês em que entram no orçamento':'- - - teto do mês')+'</span><span>toque numa barra</span></div>'+
    '<div class="hl"><b>'+esc(ymLabel(sel.ym))+'</b>: '+money(sel.vals[0].v)+(sel.cap>0?' de '+money(sel.cap)+' ('+pctTxt(pct(sel.vals[0].v,sel.cap))+' do teto)':isK?'':' · sem teto definido')+'</div></div>';
  /* todos os cartões: quanto cada um mudou em relação ao mês anterior */
  if(!P&&dSc==='k:all'){
    h+='<div class="card"><div class="ttl">Cada cartão'+(isCur?' · mesmo período':'')+'</div>'+cartoes.map(function(c){var sc='k:'+c.id,x=spentScope(sc,cur,day),y=spentScope(sc,prev,pday),d=x-y;
      return simpleRow(contaIcon(c),'var(--accent)',c.nome,money(y)+' → '+money(x),Math.abs(d)<0.005?'=':(d>0?'▲ ':'▼ ')+(y>0?Math.round(Math.abs(d)/y*100)+'%':money(Math.abs(d))),d>0.005?'bad':d<-0.005?'ok':'')}).join('')+'</div>';
  }
  if(P&&dSc==='total')h+=projCats(MS);
  if(!P&&dSc==='total'){
    var vs=[];
    S.cats.forEach(function(c){if(c.tipo!=='d')return;var sc='c:'+c.id,x=spentScope(sc,cur,day),y=spentScope(sc,prev,pday);if(x||y)vs.push({c:c,a:x,b:y,d:x-y})});
    var up=vs.filter(function(x){return x.d>0}).sort(function(p,q){return q.d-p.d}).slice(0,3),dn=vs.filter(function(x){return x.d<0}).sort(function(p,q){return p.d-q.d}).slice(0,3);
    var row=function(x){var pp=x.b>0?Math.round(Math.abs(x.d)/x.b*100)+'%':money(Math.abs(x.d));return simpleRow(x.c.icon,x.c.cor,x.c.nome,money(x.b)+' → '+money(x.a),(x.d>0?'▲ ':'▼ ')+pp,x.d>0?'bad':'ok')};
    h+='<div class="card"><div class="ttl">O que mais mudou'+(isCur?' · mesmo período':'')+'</div>'+
      (dn.length?'<div class="lbl" style="margin-top:0">Economizou</div>'+dn.map(row).join(''):'')+
      (up.length?'<div class="lbl">Gastou mais</div>'+up.map(row).join(''):'')+
      (!up.length&&!dn.length?'<div class="empty">Ainda não há despesas para comparar com '+esc(ymLabel(prev).toLowerCase())+'.</div>':'')+'</div>';
  }
  var ri=[];
  var bal=0;MS.forEach(function(ymm,j){var ag=agg(ymm);bal+=ag.rec+ag.recP-ag.desp-ag.despP;ri.push({ym:ymm,lab:MES3[+ymm.slice(5,7)-1],hi:j===hiI,vals:[{v:ag.rec+ag.recP,col:'var(--ok)'},{v:ag.desp+ag.despP,col:'var(--accent)'}]})});
  var rs=rSel!=null&&ri[rSel]?ri[rSel]:null;if(rs)ri.forEach(function(it,i){it.hi=i===rSel});
  h+='<div class="card"><div class="ttl">Receitas x despesas'+(P?' previstas':'')+'</div>'+barChart(ri,'rbar')+'<div class="row sp s"><span style="display:flex;gap:16px"><span><i class="dot" style="background:var(--ok)"></i>Receitas</span><span><i class="dot" style="background:var(--accent)"></i>Despesas</span></span><span>toque numa barra</span></div>'+
    (rs?'<div class="hl rxd"><b>'+esc(ymLabel(rs.ym))+'</b><div class="rxl"><span>Receitas</span><span>'+money(rs.vals[0].v)+'</span></div><div class="rxl"><span>Despesas</span><span>'+money(rs.vals[1].v)+'</span></div><div class="rxl"><span>'+(rs.vals[0].v-rs.vals[1].v<-0.005?'Falta':'Sobra')+'</span><b class="'+(rs.vals[0].v-rs.vals[1].v<-0.005?'bad':'ok')+'">'+money(Math.abs(rs.vals[0].v-rs.vals[1].v))+'</b></div></div>':'')+
    (P?'<div class="prjbal"><span class="s">Balanço previsto '+esc(ymShort(MS[0]))+' a '+esc(ymShort(MS[MS.length-1]))+'</span><b class="'+(bal<-0.005?'bad':'ok')+'">'+(bal<-0.005?'− ':'+ ')+money(Math.abs(bal))+'</b></div>':'')+'</div>';
  /* com um mês aberto, o cabeçalho ganha "Total · limite 100%" sobre a coluna do mês */
  var R=S.config.rule,gA=gSel&&(function(){for(var q=0;q<Math.min(dN,6);q++)if(ymAdd(cur,P?q:-q)===gSel){var ga=agg(gSel);return ga.rec+ga.recP>0}return false})(),rows='<div class="rrow rhd"><span class="rm">'+(gA?'<span class="rp rht">Total<i>limite 100%</i></span>':'')+'</span>'+['n','d','p'].map(function(k){return'<span class="rp">'+GN[k]+'<i>'+(k==='p'?'meta ':'limite ')+R[k]+'%</i></span>'}).join('')+'</div>';
  for(var k=0;k<Math.min(dN,6);k++){
    var y2=ymAdd(cur,P?k:-k),g=agg(y2);
    var gb=g.rec+g.recP;
    if(!(gb>0)){rows+='<div class="rrow"><span class="rm">'+mesAno(y2)+'</span><span class="s">sem receitas lançadas</span></div>';continue}
    var pill=function(key){var p=Math.round((g.g[key]+g.gP[key])/gb*100),lim=R[key],c=key==='p'?(p>=lim?'ok':'acc'):(p>lim?'bad':p>=lim*0.9?'warn':'ok');return'<span class="rp '+c+'">'+p+'%</span>'};
    /* tocado: o mês vira título e embaixo vêm 4 colunas (total + 3 faixas), cada uma com %, valor e limite */
    var ab=gSel===y2;rows+='<button type="button" class="rrow rbt'+(ab?' on':'')+'" data-act="rgm" data-ym="'+y2+'" aria-expanded="'+ab+'" aria-label="'+(ab?'Fechar':'Ver')+' valores de '+esc(ymShort(y2))+'">'+(ab?'<span class="rmt">'+mesAno(y2)+'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg></span>':'<span class="rm">'+mesAno(y2)+'</span>'+pill('n')+pill('d')+pill('p'))+'</button>';
    if(ab){var tg=g.g.n+g.gP.n+g.g.d+g.gP.d+g.g.p+g.gP.p;rows+='<div class="rrow rval"><span class="rm rv rvt"><span class="rvpt'+(tg>gb+0.005?' bad':'')+'">'+Math.round(tg/gb*100)+'%</span><b>'+mCurta(tg)+'</b><i>de '+mCurta(gb)+'</i></span>'+['n','d','p'].map(function(key){var v=g.g[key]+g.gP[key],l=gb*R[key]/100;return'<span class="rv">'+pill(key)+'<b>'+money(v)+'</b><i>de '+money(l)+'</i></span>'}).join('')+'</div>'}
  }
  h+='<div class="card"><div class="ttl">Regra '+R.n+'/'+R.d+'/'+R.p+' por mês</div><div class="s" style="margin:-2px 0 8px">Previsto do mês em % da receita · toque num mês para ver em R$</div>'+rows+'</div>';
  if(P)h+='<div class="note" style="margin:10px 4px 0">A projeção conta só o que já está lançado: recorrentes, parcelas e pendentes. Gastos do dia a dia ainda não lançados não entram; a linha tracejada do teto mostra quanto falta planejar.</div>';
  return h;
}
/* projeção: cada categoria mês a mês, com um minigráfico e se o previsto sobe, cai, começa ou acaba no período */
function spark(v,cls){var W=56,H=20,mx=Math.max.apply(null,v)||1,st=v.length>1?W/(v.length-1):0;
  return'<svg class="spk" viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" aria-hidden="true"><polyline fill="none" style="stroke:var(--'+(cls||'muted')+')" stroke-width="1.6" stroke-linejoin="round" points="'+v.map(function(y,i){return(i*st).toFixed(1)+','+(H-2-(H-4)*y/mx).toFixed(1)}).join(' ')+'"/></svg>'}
function projCats(MS){
  var n=MS.length,mm=function(i){return MES3[+MS[i].slice(5,7)-1]},L=[];
  S.cats.forEach(function(c){if(c.tipo!=='d')return;var v=MS.map(function(ym){return spentScope('c:'+c.id,ym)}),tt=v.reduce(function(a,b){return a+b},0);if(tt>0.005)L.push({c:c,v:v,t:tt})});
  var h='<div class="card"><div class="ttl">Cada categoria · '+mm(0)+' → '+mm(n-1)+'</div>';
  if(!L.length)return h+'<div class="empty">Nenhuma despesa lançada nestes meses.</div></div>';
  L.sort(function(a,b){return b.t-a.t});
  return h+L.map(function(x){var v=x.v,nz=[];v.forEach(function(y,i){if(y>0.005)nz.push(i)});var a=nz[0],z=nz[nz.length-1],tag,cls='',sub;
    if(nz.length===1){tag='só '+mm(a);sub=money(v[a])+' em '+mm(a)}
    else if(z<n-1){tag='até '+mm(z);cls='ok';sub=money(v[a])+' → '+money(v[z])+' em '+mm(z)}
    else if(a>0){tag='a partir de '+mm(a);cls='bad';sub=money(v[a])+' em '+mm(a)+' → '+money(v[z])}
    else{var d=v[z]-v[a];cls=d>0.005?'bad':d<-0.005?'ok':'';tag=!cls?'estável':(d>0?'▲ ':'▼ ')+Math.round(Math.abs(d)/v[a]*100)+'%';sub=money(v[a])+' → '+money(v[z])}
    return simpleRow(x.c.icon,x.c.cor,x.c.nome,esc(sub),spark(v,cls)+'<span class="ptag">'+esc(tag)+'</span>',cls+' prj','data-dsc="c:'+x.c.id+'" aria-label="Ver '+esc(x.c.nome)+' mês a mês"')}).join('')+'</div>';
}
var bGrp='all';
var BGN={all:'Tudo',n:'Necessidades',d:'Desejos',p:'Poupança'};
/* Orçamento = planejar: cada faixa com o limite, a soma dos tetos e as categorias; o acompanhamento fica no Início */
function orcHTML(){
  var a=agg(cur),R=S.config.rule,rec=a.rec+a.recP,h='',dc=S.cats.filter(function(c){return c.tipo==='d'});
  h+='<div class="note rnote">'+(rec>0?'Receita do mês '+money(rec)+' · ':'')+'valores valem a partir de '+esc(ymLabel(cur).toLowerCase())+'</div>';
  if(!(rec>0))h+='<div class="note">Lance a receita do mês para ver o limite de cada faixa.</div>';
  /* total da regra: soma de tetos e metas das três faixas contra 100% da receita (só com o filtro Tudo) */
  if(bGrp==='all'){var tt0=0;dc.forEach(function(c){if(['n','d','p'].indexOf(c.grupo||'d')>=0)tt0+=catCap(c,cur)});
    var df0=rec-tt0,ov0=df0<-0.005;
    h+='<div class="card ocad otot"><div class="ochd"><span class="t">Total da regra</span><span class="s">'+R.n+'/'+R.d+'/'+R.p+(rec>0?' · '+money(rec):'')+'</span></div>'+
      (rec>0?'<i class="obar"><i style="width:'+Math.min(tt0/rec*100,100)+'%;background:'+(ov0?'var(--bad)':'var(--accent)')+'"></i></i>':'')+
      '<div class="osum"><span>Tetos e metas <b>'+money(tt0)+'</b>'+(rec>0?' · '+Math.round(tt0/rec*100)+'%':'')+'</span>'+(rec>0?(ov0?'<span class="bad">passa '+money(-df0)+'</span>':'<span class="ok">resta '+money(df0)+'</span>'):'')+'</div></div>'}
  ['n','d','p'].forEach(function(g){
    if(bGrp!=='all'&&bGrp!==g)return;
    var cats=dc.filter(function(c){return(c.grupo||'d')===g}),alvo=R[g]/100*rec,plan=0,P=g==='p';
    cats.forEach(function(c){plan+=catCap(c,cur)});
    var dif=alvo-plan,st='',bc;
    if(rec>0){
      if(P){st=dif>0.005?'<span class="warn">falta '+money(dif)+'</span>':'<span class="ok">meta coberta</span>';bc='var(--ok)'}
      else{st=dif>=-0.005?'<span class="ok">resta '+money(dif)+'</span>':'<span class="bad">passa '+money(-dif)+'</span>';bc=dif<-0.005?'var(--bad)':'var(--accent)'}
    }
    h+='<div class="card ocad"><div class="ochd"><span class="t">'+GN[g]+'</span><span class="s">'+(P?'meta ':'limite ')+R[g]+'%'+(rec>0?' · '+money(alvo):'')+'</span></div>'+
      (rec>0?'<i class="obar"><i style="width:'+Math.min(alvo>0?plan/alvo*100:0,100)+'%;background:'+bc+'"></i></i>':'')+
      '<div class="osum"><span>'+(P?'Metas':'Tetos')+' <b>'+money(plan)+'</b>'+(rec>0?' · '+Math.round(plan/rec*100)+'%':'')+'</span>'+st+'</div>';
    cats.forEach(function(c){var tt=catCap(c,cur);
      h+='<button type="button" class="orow" data-act="e1" data-id="'+c.id+'" aria-label="Editar '+esc(c.nome)+'"><span class="on">'+(c.icon?svgI(c.icon):'')+esc(c.nome)+'</span>'+(tt>0?'<b>'+money(tt)+'</b>':'<span class="s">'+(P?'sem meta':'sem teto')+'</span>')+'</button>'});
    if(!cats.length)h+='<div class="empty">Nenhuma categoria nesta faixa.</div>';
    h+='<button type="button" class="onew" data-act="addcat" data-t="d" data-g="'+g+'">+ Nova categoria</button></div>';
  });
  return h;
}
function renderBudget(){$('#hTitle').textContent=tituloAba();
  if(bView==='regra')bView='tetos';
  /* cabeçalho enxuto (como em Lançamentos): Tetos | Histórico | Projeção e o botão Filtros */
  var T=bView==='tetos',P=dMode==='proj',corpo=T?orcHTML():dashHTML(),at=0,AT=[],v3=T?'tetos':P?'proj':'hist';
  if(T&&bGrp!=='all')AT.push(['grp',BGN[bGrp]]);
  if(!T&&dSc!=='total')AT.push(['sc',cap1(scName(dSc))]);
  if(!T&&dN!==6)AT.push(['dn',P?'Próximos '+dN+' meses':dN+' meses']);
  at=AT.length;
  var h='<div class="xtop"><div class="seg">'+[['tetos','Tetos'],['hist','Histórico'],['proj','Projeção']].map(function(v){return'<button type="button" data-bv3="'+v[0]+'" class="'+(v3===v[0]?'on':'')+'">'+v[1]+'</button>'}).join('')+'</div>'+
    '<button type="button" class="xfb'+(bFOpen||at?' on':'')+'" data-act="bfopen" aria-expanded="'+bFOpen+'" aria-label="Filtros'+(at?' ('+at+' ativos)':'')+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg>'+(at?'<b>'+at+'</b>':'')+'</button></div>';
  if(bFOpen)h+='<div class="card xfp"><div class="grid2 xfil">'+(T?
    '<label>Faixa<select id="bGrpSel">'+['all','n','d','p'].map(function(k){return'<option value="'+k+'"'+(bGrp===k?' selected':'')+'>'+BGN[k]+'</option>'}).join('')+'</select></label>':
    '<label>Despesas de<select id="dScope">'+dOpts.replace('value="'+dSc+'"','value="'+dSc+'" selected')+'</select></label>'+
    '<label>Período<select id="dNSel">'+[6,12].map(function(n){return'<option value="'+n+'"'+(dN===n?' selected':'')+'>'+(P?'Próximos '+n+' meses':'Últimos '+n+' meses')+'</option>'}).join('')+'</select></label>')+'</div></div>';
  if(at)h+='<div class="chips scroll xact">'+AT.map(function(x){return'<button type="button" class="chip on" data-brm="'+x[0]+'" aria-label="Tirar filtro '+esc(x[1])+'">'+esc(x[1])+' <span aria-hidden="true">✕</span></button>'}).join('')+(at>1?'<button type="button" class="chip xlimpa" data-act="bclear">Limpar</button>':'')+'</div>';
  h+=corpo;
  $('#view-budget').innerHTML=h;chipsAtivo($('#view-budget'));
}
var vb=$('#view-budget'),bFOpen=false,dOpts='';
vb.addEventListener('change',function(e){
  var t=e.target;
  if(t.id==='dScope'){dSc=t.value;dSel=null;rSel=null;gSel=null;renderBudget()}
  else if(t.id==='bGrpSel'){bGrp=t.value;renderBudget()}
  else if(t.id==='dNSel'){dN=Number(t.value);dSel=null;rSel=null;gSel=null;renderBudget()}
});
vb.addEventListener('click',function(e){
  var v3=e.target.closest('[data-bv3]');if(v3){var k3=v3.dataset.bv3;if(k3==='tetos')bView='tetos';else{bView='analise';dMode=k3;dSel=null}render();return}
  if(e.target.closest('[data-act=bfopen]')){bFOpen=!bFOpen;renderBudget();return}
  var br=e.target.closest('[data-brm]');if(br){var kb=br.dataset.brm;if(kb==='grp')bGrp='all';else if(kb==='sc')dSc='total';else dN=6;dSel=null;rSel=null;gSel=null;renderBudget();return}
  if(e.target.closest('[data-act=bclear]')){bGrp='all';dSc='total';dN=6;dSel=null;rSel=null;gSel=null;renderBudget();return}
  var ds=e.target.closest('[data-dsc]');if(ds){dSc=ds.dataset.dsc;dSel=null;rSel=null;gSel=null;renderBudget();window.scrollTo(0,0);return}
  var g=e.target.closest('[data-act=dbar]');if(g){dSel=Number(g.dataset.i);renderBudget();return}
  var rb=e.target.closest('[data-act=rbar]');if(rb){var ri0=Number(rb.dataset.i);rSel=rSel===ri0?null:ri0;renderBudget();return}
  var rg=e.target.closest('[data-act=rgm]');if(rg){gSel=gSel===rg.dataset.ym?null:rg.dataset.ym;renderBudget();return}
  var b=e.target.closest('[data-act]');if(!b)return;
  var a=b.dataset.act;
  /* tocar numa categoria abre o formulário dela; + Nova categoria abre o mesmo formulário, já na faixa */
  if(a==='e1'){var ec=catById(b.dataset.id);if(ec)catForm(ec,{orc:true});return}
  if(a==='addcat'){catForm(null,{tipo:'d',orc:true,g:b.dataset.g||'n'});return}
});

/* ---------- migração de dados antigos (subcategorias e Fixos) ---------- */
function fixoRec(s){return S.recs.filter(function(r){return r.sub===s.id&&!r.fim})[0]}
/* recorrências antigas ligadas a subcategoria viram Fixas; Fixo sem lançamento vira só teto */
function migrarFixos(){
  var ch=0,hj=ymNow();
  if(S.config.m7)return 0;
  S.recs.forEach(function(r){if(r.fim||!r.sub||r.tipo==='t'||r.auto)return;var x=subIdx[r.sub];if(!x)return;
    r.auto=true;x.s.modo='fixo';if(Math.abs(capFor(x.s,hj)-r.valor)>0.005)setBase(x.s,r.inicio<hj?r.inicio:hj,r.valor);ch++});
  if(!S.config.m3){S.cats.forEach(function(c){c.subs.forEach(function(s){if(s.modo==='variavel'&&!fixoRec(s)){s.modo='teto';ch++}})});S.config.m3=true;ch++}
  S.cats.forEach(function(c){c.subs.forEach(function(s){if(s.modo==='fixo'&&capFor(s,hj)>0&&!fixoRec(s)){s.modo='teto';ch++}})});
  /* Variável vira recorrente (se lançava) ou só teto */
  if(!S.config.m4){S.cats.forEach(function(c){c.subs.forEach(function(s){if(s.modo==='variavel')s.modo=fixoRec(s)?'fixo':'teto';s.diario=false})});S.config.m4=true;ch++}
  /* recorrente sem valor e sem lançamentos (padrões de fábrica) começa desmarcado */
  if(!S.config.m6){S.cats.forEach(function(c){c.subs.forEach(function(s){s.modo=fixoRec(s)?'fixo':'teto'})});S.config.m6=true;ch++}
  if(!S.config.m5){S.cats.forEach(function(c){c.subs.forEach(function(s){if(s.modo==='fixo'&&!fixoRec(s)&&!(capFor(s,hj)>0))s.modo='teto'})});S.config.m5=true;ch++}
  unirSubs();S.config.m7=true;reindex();ch++;
  return ch;
}
/* etapa 2 (2026-11-30): fim das subcategorias. O teto vira a soma dos tetos; lançamento sem descrição ganha o nome da subcategoria; subcategoria Recorrente vira recorrente da categoria */
function unirSubs(){
  var hj=ymNow();
  S.cats.forEach(function(c){
    var keep=c.subs[0],ms={},rem={},nc=c.nome.trim().toLowerCase();
    c.subs.forEach(function(x){x.hist.forEach(function(h){ms[h.from]=1});rem[x.id]=x});
    var hist=Object.keys(ms).sort().map(function(m){return{from:m,v:Math.round(c.subs.reduce(function(t,x){return t+baseFor(x,m)},0)*100)/100}});
    S.lanc.forEach(function(l){var x=rem[l.sub];if(!x)return;
      var sn=x.nome.trim();if(!l.desc&&sn.toLowerCase()!==nc&&sn!=='Geral')l.desc=sn.slice(0,60);
      l.sub=keep.id;l.cat=c.id});
    S.recs.forEach(function(r){var x=rem[r.sub];if(!x)return;
      if(r.auto){if(!r.fim&&capFor(x,hj)>0)r.valor=capFor(x,hj);delete r.auto}
      if(!r.desc)r.desc=x.nome.slice(0,60);r.sub=keep.id;r.cat=c.id});
    Object.keys(S.last).forEach(function(k){var y=S.last[k];if(y&&rem[y.sub])y.sub=keep.id});
    keep.nome=c.nome;keep.modo='teto';keep.hist=hist.length?hist:[{from:hj,v:0}];keep.mes={};keep.diario=false;delete keep.dia;delete keep.cta;
    c.subs=[keep];
  });
}

/* ---------- janelas de conta e investimento; aba Ajustes (regra, tema, moeda e backup) ---------- */
var REND_DICA='Se o valor no app do banco for diferente, digite aqui: ao tocar em Concluir, a diferença entra como rendimento.';
var AJ_DICA='Se o saldo no app do banco for diferente, digite aqui: ao tocar em Concluir, a diferença entra como "Ajuste de saldo" (não conta como receita nem despesa).';
/* prévia do rendimento enquanto digita */
function updPrev(f){
  var p=f.querySelector('.updprev');if(!p)return;var raw=f.querySelector('input').value.trim(),v=parseNum(raw);
  var aj=f.dataset.kind==='ajuste';
  if(!raw||isNaN(v)){p.textContent=aj?AJ_DICA:REND_DICA;p.className='s updprev';return}
  var d=Math.round((v-saldoConta(f.dataset.id))*100)/100;
  if(Math.abs(d)<0.005){p.textContent='Igual ao valor no Tetto: nada a registrar.';p.className='s updprev';return}
  p.textContent='Ao tocar em Concluir, '+(d>0?'+ ':'− ')+money(Math.abs(d))+' entra como '+(aj?'ajuste de saldo':d>0?'rendimento':'desvalorização')+'.';p.className='s updprev '+(d>0?'pos':'neg');
}
function invDetail(c){
  var apl=c.saldoIni,rend=0;
  S.lanc.forEach(function(l){if(l.tipo==='t'){if(l.para===c.id)apl+=l.valor;if(l.conta===c.id)apl-=l.valor}else if(l.tipo==='a'&&l.conta===c.id)rend+=l.valor});
  var pr=apl>0?rend/apl*100:null;
  /* a janela do investimento só cuida dele; aplicar é pelo + → Investir */
  return'<div class="s" style="margin-top:4px">Aplicado '+money(apl)+' · rendimento <span class="'+(rend<0?'neg':'pos')+'">'+(rend>0?'+ ':'')+money(rend)+'</span>'+(pr!=null?' ('+(pr>0?'+':'')+pr.toFixed(1).replace('.',',')+'%)':'')+'</div>'+
    '<form class="upd fbox" data-id="'+c.id+'" autocomplete="off"><label>Valor no banco hoje<input inputmode="decimal" placeholder="Digitar valor" aria-label="Valor no banco hoje"></label><div class="s updprev">'+REND_DICA+'</div></form>'+
    '<button type="button" class="btn ghost sm" data-act="ires" data-id="'+c.id+'" style="margin-top:14px">Resgatar</button>';
}
function updRule(){var R=S.config.rule,t=R.n+R.d+R.p,el=$('#ruleSum'),tt=$('#ruleTtl');if(tt)tt.textContent='Regra '+R.n+'/'+R.d+'/'+R.p;if(el)el.innerHTML='Total: <b class="'+(t===100?'ok':'warn')+'">'+t+'%</b>'+(t===100?'':' · o ideal é somar 100%')}
function renderMore(){
  var h='',contas=[],invs=[],tc=0,ti=0;
  S.contas.forEach(function(c,i){if(c.tipo==='conta'||c.tipo==='carteira')contas.push([c,i]);else if(c.tipo==='invest')invs.push([c,i])});
  /* contas e investimentos são gerenciados no Início; cartões em Cartões; categorias no Orçamento */
  var R=S.config.rule;
  h+='<div class="sec">Ajustes</div><div class="card"><div class="ttl" id="ruleTtl">Regra '+R.n+'/'+R.d+'/'+R.p+'</div><div class="note" style="margin:0 0 4px">Quanto da receita do mês cada grupo pode usar. A regra clássica é 50/30/20; ajuste como preferir.</div><div class="grid3">'+
    ['n','d','p'].map(function(g){return'<label>'+GN[g]+' %<input data-r="'+g+'" inputmode="numeric" value="'+R[g]+'"></label>'}).join('')+'</div><div class="sum" id="ruleSum"></div></div>';
  var tm=temaAtual();
  h+='<div class="card"><div class="ttl">Tema</div><div class="mini" role="radiogroup" aria-label="Tema">'+[['escuro','Escuro'],['claro','Claro']].map(function(x){return'<button type="button" role="radio" aria-checked="'+(tm===x[0])+'" data-act="tema" data-t="'+x[0]+'"'+(tm===x[0]?' class="on"':'')+'>'+x[1]+'</button>'}).join('')+'</div></div>';
  h+='<div class="card"><div class="ttl">Moeda</div><label class="selapp"><span hidden>Moeda</span><select id="sCur">'+CURRENCIES.map(function(x){return'<option'+(x===S.config.currency?' selected':'')+'>'+x+'</option>'}).join('')+'</select></label></div>';
  h+='<div class="card"><div class="ttl">Backup e exportação</div><div class="note" style="margin-top:0">Tudo fica salvo só neste aparelho, sem login e sem internet. Faça um backup de vez em quando.</div>'+bkLinha()+
    '<button type="button" class="btn primary" data-act="shbk">Compartilhar backup</button><div class="note" style="margin:8px 0 12px">Envia o arquivo para onde você escolher (WhatsApp, e-mail, Google Drive...), fora do aparelho.</div><button type="button" class="btn ghost" data-act="exp">Salvar backup no aparelho (.json)</button><button type="button" class="btn ghost" data-act="imp">Importar backup</button>'+
    '<button type="button" class="btn ghost" data-act="csv">Exportar planilha (.csv)</button><button type="button" class="btn danger" data-act="rst">Apagar todos os dados</button></div>';
  $('#view-more').innerHTML=h;updRule();
}
var vm=$('#view-more');
vm.addEventListener('click',function(e){
  var b=e.target.closest('[data-act]');if(!b)return;var a=b.dataset.act;
  if(a==='pickc'){openPicker('conta',Number(b.closest('[data-k]').dataset.k));return}
  if(a==='ires'){openSheet(null,'res',{conta:b.dataset.id});return}
  if(a==='exp'){fazerBackup();renderMore();return}
  if(a==='shbk'){compartilharBackup();return}
  if(a==='tema'){try{localStorage.setItem(TEMA_KEY,b.dataset.t)}catch(_){}aplicarTema(b.dataset.t);renderMore();return}
  if(a==='csv'){download('tetto-lancamentos-'+todayISO()+'.csv',toCSV(),'text/csv;charset=utf-8');toast('Planilha salva em Downloads');return}
  if(a==='imp'){$('#fileIn').click();return}
  if(a==='rst'){ask('Apagar todos os dados?','Todos os lançamentos, contas, cartões e categorias deste aparelho serão apagados. Isso não pode ser desfeito. Se quiser guardar, exporte um backup antes.','Apagar tudo',function(){
    S=defaults();reindex();save();cur=ymNow();render();toast('Dados apagados')});return}
  if(a==='addconta'||a==='addinv'){S.contas.push({id:uid(),nome:a==='addinv'?'Novo investimento':'Nova conta',tipo:a==='addinv'?'invest':'conta',saldoIni:0});save();renderMore();focusLast(vm,'[data-f=knome]');return}
  else if(a==='rmconta'){rmConta(Number(b.closest('[data-k]').dataset.k),renderMore);return}
  else return;
  renderMore();
});
vm.addEventListener('input',function(e){
  var t=e.target;
  if(t.dataset.r){var v=parseInt(t.value,10);S.config.rule[t.dataset.r]=isNaN(v)?0:Math.max(0,Math.min(100,v));save();updRule();return}
  contaInput(e);
});
vm.addEventListener('change',function(e){
  var t=e.target;
  if(t.id==='sCur'){S.config.currency=t.value;save();renderMore();return}
});
vm.addEventListener('submit',function(e){
  e.preventDefault();var f=e.target.closest('form.upd');if(!f)return;
  var id=f.dataset.id,v=parseNum(f.querySelector('input').value);
  if(isNaN(v)||v<0){toast('Informe quanto o investimento vale hoje');return}
  var d=Math.round((v-saldoConta(id))*100)/100;
  if(Math.abs(d)<0.005){toast('O valor já está atualizado');return}
  S.lanc.push({id:uid(),ts:Date.now(),tipo:'a',valor:d,data:todayISO(),conta:id,desc:d>=0?'Rendimento':'Desvalorização'});
  save();renderMore();toast((d>=0?'Rendimento de ':'Variação de ')+money(d)+' registrado');
});
$('#fileIn').addEventListener('change',function(e){
  var f=e.target.files[0];e.target.value='';if(!f)return;
  var rd=new FileReader();rd.onload=function(){
    var d=null;try{d=clean(JSON.parse(rd.result))}catch(_){}
    if(!d){info('Arquivo inválido','Use um backup exportado pelo Tetto.');return}
    ask('Importar backup?','Os dados atuais deste aparelho serão substituídos pelos do arquivo.','Importar',function(){
      S=d;reindex();migrarFixos();ensureRecs();save();render();toast('Backup importado')});
  };rd.readAsText(f);
});

/* ---------- Seletor de ícone e cor (categorias e contas) ---------- */
var pk=null;
function pkTarget(){return pk.kind==='cat'?S.cats[pk.i]:S.contas[pk.i]}
function renderPicker(){
  var t=pkTarget(),isCat=pk.kind==='cat',icon=isCat?t.icon:contaIcon(t),cor=isCat?t.cor:'var(--accent)';
  $('#pkIco').innerHTML=svgI(icon);$('#pkIco').style.setProperty('--cc',cor);$('#pkName').textContent=t.nome;
  $('#pkColorBox').hidden=true;$('#pkTitle').textContent='Ícone';
  if(isCat)$('#pkColors').innerHTML=COLORS.map(function(c){return'<button type="button" class="colorb'+(c===t.cor?' on':'')+'" data-cor="'+c+'" style="background:'+c+'" aria-label="Cor '+c+'"></button>'}).join('');
  $('#pkBkL').hidden=$('#pkBk').hidden=isCat;
  if(!isCat)$('#pkBk').innerHTML=Object.keys(BANCOS).map(function(k){var x='b:'+k;return'<button type="button" class="'+(x===icon?'on':'')+'" data-ic="'+x+'" aria-label="'+esc(BANCOS[k][0])+'">'+bancoI(x)+'<span>'+esc(BANCOS[k][0])+'</span></button>'}).join('');
  $('#pkGrid').innerHTML=ICONS.map(function(x){return'<button type="button" class="'+(x===icon?'on':'')+'" data-ic="'+x+'" aria-label="'+x+'">'+svgI(x)+'</button>'}).join('');
}
function openPicker(kind,i){
  pk={kind:kind,i:i};renderPicker();
  $('#picker').scrollTop=0;$('#picker').classList.add('on');$('#backdrop').classList.add('on');
  history.pushState({sheet:1},'');
}
function pickerChanged(){save();reindex();render()}
['#pkGrid','#pkBk'].forEach(function(id){$(id).addEventListener('click',function(e){var b=e.target.closest('[data-ic]');if(!b||!pk)return;pkTarget().icon=b.dataset.ic;pickerChanged();closeSheet()})});
$('#pkColors').addEventListener('click',function(e){var b=e.target.closest('[data-cor]');if(!b||!pk)return;pkTarget().cor=b.dataset.cor;pickerChanged();renderPicker()});
$('#pkDone').addEventListener('click',function(){closeSheet()});

/* ---------- Lançamentos: menu de ações e formulários curtos ---------- */
/* cada ação mostra só os campos dela */
var MODES={
  d:{t:'d',title:'Nova despesa',from:['conta','carteira'],fromLbl:'Pago com',cat:true,rep:true,pg:'Pago',ok:'Despesa salva'},
  r:{t:'r',title:'Nova receita',from:['conta','carteira'],fromLbl:'Recebido em',cat:true,rep:true,pg:'Recebido',ok:'Receita salva'},
  c:{t:'d',title:'Compra no cartão',from:['cartao'],fromLbl:'Cartão',cat:true,rep:true,parc:true,ok:'Compra lançada'},
  est:{t:'d',title:'Estorno no cartão',from:['cartao'],fromLbl:'Cartão',cat:true,ok:'Estorno lançado: volta como crédito na fatura'},
  i:{t:'t',title:'Investir',from:['conta','carteira'],fromLbl:'Sai da conta',to:['invest'],toLbl:'Investimento',rep:true,pg:'Aplicado',ok:'Aplicação registrada'},
  res:{t:'t',title:'Resgatar investimento',from:['invest'],fromLbl:'Investimento',to:['conta','carteira'],toLbl:'Vai para a conta',ok:'Resgate registrado'},
  /* Transferir (no +) só entre contas; pagar fatura tem formulário próprio, aberto pelo cartão, Pendentes ou pela compra */
  t:{t:'t',title:'Transferir',from:['conta','carteira'],fromLbl:'Da conta',to:['conta','carteira'],toLbl:'Para',rep:true,pg:'Feita',ok:'Transferência salva'},
  pf:{t:'t',title:'Pagar fatura',from:['conta','carteira'],fromLbl:'Da conta',to:['cartao'],toLbl:'Cartão',rep:true,pg:'Paga',ok:'Pagamento da fatura salvo'}
};
var fParMode=null,fRecMode=null,fRef=null,fForce=false,fRec=false,fM='d',fT='d',fCat=null,fSub=null,editId=null,fPago=true,fPagoMan=false,fFat=null;
function modeOf(l){
  var co=contaById(l.conta),pa=contaById(l.para);
  if(l.tipo==='r')return'r';
  if(l.tipo==='d')return l.est?'est':co&&co.tipo==='cartao'?'c':'d';
  if(pa&&pa.tipo==='invest'&&!(co&&co.tipo==='invest'))return'i';
  if(co&&co.tipo==='invest')return'res';
  if(pa&&pa.tipo==='cartao')return'pf';
  return't';
}
function contaOptsT(types,sel){
  var L=S.contas.filter(function(c){return types.indexOf(c.tipo)>=0}),keep=contaById(sel);
  if(keep&&L.indexOf(keep)<0)L.push(keep);
  if(!L.some(function(c){return c.id===sel}))sel=L.length?L[0].id:null;
  return L.map(function(c){return'<option value="'+c.id+'"'+(c.id===sel?' selected':'')+' data-ic="'+esc(contaIcon(c))+'">'+esc(c.nome)+'</option>'}).join('');
}
function renderSheet(){
  var M=MODES[fM];fT=M.t;
  $('#sheetTitle').textContent=editId?'Editar · '+M.title.replace(/^Nova |^Novo /,'').toLowerCase():M.title;
  $('#fCatBox').hidden=!M.cat;$('#fParaL').hidden=!M.to;
  $('#fContaLbl').textContent=M.fromLbl;if(M.to)$('#fParaLbl').textContent=M.toLbl;
  $('#fConta').innerHTML=contaOptsT(M.from,$('#fConta').value);
  if(M.to)$('#fPara').innerHTML=contaOptsT(M.to,$('#fPara').value);
  var ed=editId?S.lanc.filter(function(x){return x.id===editId})[0]:null;
  $('#fParcL').hidden=!(M.parc&&!editId);
  $('#fParcInfo').hidden=!(ed&&(ed.pt>1||ed.rec));
  if(ed&&ed.pt>1)$('#fParcInfo').textContent='Parcela '+ed.pn+' de '+ed.pt+'. A alteração vale só para esta parcela. Para mudar o parcelamento, exclua a compra e lance de novo.';
  else if(ed&&ed.rec){var rp=recPos(ed);$('#fParcInfo').textContent=(rp?'Este lançamento se repete por '+rp.n+' meses; este é o '+rp.k+'º.':'Este lançamento se repete todo mês.')+' Ao salvar uma mudança, o app pergunta se ela vale só para este mês ou também para os próximos.'}
  /* Repetir todo mês: cria um recorrente (aluguel, salário...) */
  /* também num lançamento avulso já feito (não parcela nem estorno) */
  $('#fRepL').hidden=!(M.rep&&(!editId||(ed&&!ed.rec&&!(ed.pt>1)&&!ed.est)));if(fRec)$('#sheetTitle').textContent='Nova recorrência · '+M.title.replace(/^Nova |^Novo /,'').toLowerCase();
  if(!$('#fRepL').hidden&&$('#fRep').value!=='0')$('#fParcL').hidden=true;
  $('#fRepNL').hidden=$('#fRepL').hidden||$('#fRep').value!=='n';
  $('#fPagoBox').hidden=!M.pg;
  $('#fPago').setAttribute('aria-checked',fPago?'true':'false');if(M.pg)$('#fPagoLbl').textContent=M.pg;
  $('#fEstornar').hidden=!(ed&&fM==='c');
  /* compra no cartão: situação da fatura e atalho para pagá-la */
  var edC=ed&&fM==='c'&&!ed.est?contaById(ed.conta):null,fsE=edC&&edC.tipo==='cartao'?fatSit(edC,cicloL(edC,ed)):null;
  $('#fFatSitRow').hidden=!fsE;$('#fPagFat').hidden=!(fsE&&!fsE.pago);
  if(fsE){$('#fFatSit').innerHTML=fsE.pago?'<span class="ok">Fatura paga</span>':fsE.atras?'<span class="bad">Fatura atrasada</span>':'<span class="warn">Fatura em aberto</span>';$('#fPagFat').dataset.id=edC.id;$('#fPagFat').dataset.fat=fsE.fy}
  /* pagamento de cartão: escolher qual fatura está sendo paga */
  var pc=fT==='t'&&M.to?contaById($('#fPara').value):null,isFat=!!(pc&&pc.tipo==='cartao');
  var cc=(fM==='c'||fM==='est')?contaById($('#fConta').value):null,isCompra=!!(cc&&cc.tipo==='cartao');
  $('#fFatL').hidden=!(isFat||isCompra);$('#fFatL').firstChild.textContent='Fatura';
  if(isFat){if(!fFat)fFat=fatPadrao(pc,editId);$('#fFat').innerHTML=fatOpts(pc,fFat,editId);updFatHint(pc)}
  if(isCompra)fatCompra(cc);
  updParcHint();updRepHint();updTeto();
  if(!M.cat)return;
  var cats=S.cats.filter(function(c){return c.tipo===fT&&!(fT==='d'&&c.grupo==='p')}),c=catById(fCat);
  if(!c||c.tipo!==fT){c=cats[0];fCat=c.id}
  fSub=c.subs[0].id;
  /* lista de categorias agrupada pela faixa da regra */
  var opt=function(x){return'<option value="'+x.id+'"'+(x.id===fCat?' selected':'')+' data-ic="'+esc(x.icon)+'">'+esc(x.nome)+'</option>'};
  $('#fCats').innerHTML=fT==='d'?['n','d'].map(function(g){var L=cats.filter(function(x){return(x.grupo||'d')===g});return L.length?'<optgroup label="'+GN[g]+'">'+L.map(opt).join('')+'</optgroup>':''}).join(''):cats.map(opt).join('');
  updTeto();
}
/* formulário único de categoria (lançamento e Orçamento): ícone, nome, faixa e teto; Excluir no Orçamento (despesas) e na lista do lançamento (receitas, que não estão no Orçamento) */
function catForm(c,o){
  o=o||{};var tipo=o.tipo||(c?c.tipo:fT),desp=tipo==='d',novo=!c,orc=!!o.orc;
  var nome=o.nome!=null?o.nome:(c?c.nome:''),g=o.g||(c?(c.grupo||'d'):'n'),ic=o.ic||(c?c.icon:'🏷️');
  var tv=o.teto!=null?o.teto:(c&&desp?showNum(baseFor(c.subs[0],cur)||null):'');
  var FX=orc?['n','d','p']:['n','d'];if(FX.indexOf(g)<0)g='n';
  var h='<div class="cfrow"><button type="button" class="ico" id="cfIco" data-ic="'+esc(ic)+'" aria-label="Trocar ícone">'+svgI(ic)+'</button>'+
    '<label class="cfl cfn">Nome<input id="cfNome" maxlength="30" enterkeyhint="done" value="'+esc(nome)+'" placeholder="'+(desp?'Ex.: Pet':'Ex.: Freelas')+'"></label>'+
    (desp?'<label class="cfl cft"><span id="cfTetoL">'+(g==='p'?'Meta':'Teto')+'/mês</span><input id="cfTeto" inputmode="decimal" enterkeyhint="done" value="'+esc(tv)+'" placeholder="0,00"></label>':'')+'</div>'+
    '<div class="emogrid cfgrid" id="cfGrid" hidden>'+ICONS.map(function(x){return'<button type="button" class="'+(x===ic?'on':'')+'" data-ci="'+x+'" aria-label="'+x+'">'+svgI(x)+'</button>'}).join('')+'</div>'+
    (desp?'<label class="cfl cfgl">Faixa da regra<select id="cfGs">'+FX.map(function(k){return'<option value="'+k+'"'+(k===g?' selected':'')+'>'+GN[k]+'</option>'}).join('')+'</select></label>':'')+
    (desp?'<div class="s cfresta" id="cfResta" data-id="'+(c?c.id:'')+'"></div><div class="s cfvale">'+(g==='p'?'Meta':'Teto')+' vale a partir de '+esc(ymLabel(cur).toLowerCase())+(orc?'':'; é opcional e pode ser mudado no Orçamento')+'.</div>':'');
  var B=[{t:'Salvar',cls:'primary',v:'ok'}];if((orc||!desp)&&!novo)B.push({t:'Excluir categoria',cls:'ghost dz',v:'rm'});
  dialog(novo?(desp?'Nova categoria de despesa':'Nova categoria de receita'):'Editar categoria',{html:h},B,function(v){
    if(v==='rm'){if(orc)rmCat(c);else rmCatLista(c,o.volta);return}
    if(v!=='ok')return;
    var nm=($('#cfNome').value||'').trim(),gb=$('#cfGs'),gg=gb?gb.value:null,ni=$('#cfIco').dataset.ic,ti=$('#cfTeto'),tvs=ti?ti.value:null;
    var de={tipo:tipo,orc:orc,nome:nm,g:gg,ic:ni,teto:tvs,volta:o.volta,voltaNovo:o.voltaNovo};
    if(!nm){toast('Digite o nome da categoria');catForm(c,de);return}
    var dup=S.cats.some(function(x){return x!==c&&x.tipo===tipo&&x.nome.toLowerCase()===nm.toLowerCase()});
    if(dup){toast('Já existe uma categoria com esse nome');catForm(c,de);return}
    if(novo){c=mkCat(tipo,nm,ni,COLORS[S.cats.length%COLORS.length],desp?gg:null,[mkSub('Geral','teto')]);c.subs[0].hist=[{from:cur,v:0}];S.cats.push(c)}
    else{c.nome=nm;c.icon=ni;if(desp)c.grupo=gg}
    if(ti){var tn=parseNum(tvs);setBase(c.subs[0],cur,isNaN(tn)||tn<0?0:tn)}
    reindex();save();
    if(orc)render();else{if(novo){fCat=c.id;fSub=null}renderSheet()}
    toast(novo?'Categoria criada':'Categoria atualizada');
    /* editada pela lista: volta para a lista, ainda no modo Editar */
    if(!novo&&o.volta)o.volta();
  },function(){/* fechou sem salvar: volta para a lista de onde veio */if(o.volta)o.volta();else if(o.voltaNovo)o.voltaNovo()});
  updResta();
  setTimeout(function(){var i=$('#cfNome');if(i&&novo)i.focus()},50);
}
/* no formulário de categoria: quanto resta na faixa da regra, já contando o teto digitado */
function updResta(){
  var el=$('#cfResta'),gs=$('#cfGs');if(!el||!gs)return;
  var g=gs.value,a=agg(cur),rec=a.rec+a.recP,P=g==='p';
  if(!(rec>0)){el.innerHTML='Lance a receita do mês para ver quanto resta em '+GN[g]+'.';return}
  var alvo=S.config.rule[g]/100*rec,plan=0,id=el.dataset.id,tv=parseNum($('#cfTeto')?$('#cfTeto').value:'');
  S.cats.forEach(function(x){if(x.tipo==='d'&&(x.grupo||'d')===g&&x.id!==id)plan+=catCap(x,cur)});
  var r=alvo-plan-(isNaN(tv)?0:tv);
  el.innerHTML=GN[g]+': '+(P?(r>0.005?'falta <b class="warn">'+money(r)+'</b> para a meta':'<b class="ok">meta coberta</b>'):(r>=-0.005?'resta <b class="ok">'+money(r)+'</b> para distribuir':'passa <b class="bad">'+money(-r)+'</b> do limite'));
}
$('#dlgM').addEventListener('input',function(e){if(e.target.id==='cfTeto')updResta()});
/* excluir categoria (apaga também os lançamentos dela, com confirmação) */
function rmCat(c,depois,volta){
  if(S.cats.filter(function(x){return x.tipo===c.tipo}).length<=1){info('Não dá para excluir','É preciso ter pelo menos uma categoria de '+(c.tipo==='d'?'despesa':'receita')+'.',volta);return}
  var n=S.lanc.filter(function(l){return l.cat===c.id}).length;
  ask('Excluir "'+c.nome+'"?','A categoria será apagada.'+(n?' Os '+n+' lançamentos dela também.':''),'Excluir',function(){
    S.cats.splice(S.cats.indexOf(c),1);S.lanc=S.lanc.filter(function(l){return l.cat!==c.id});S.recs=S.recs.filter(function(r){return r.cat!==c.id});reindex();save();
    if(depois)depois();else{$('#fab').hidden=false;render()}toast('Categoria excluída')},volta);
}
/* excluir pela lista do lançamento (categorias de receita): o lançamento aberto continua; desistir volta para a lista */
function rmCatLista(c,volta){
  var ed=editId&&S.lanc.filter(function(l){return l.id===editId})[0];
  if(ed&&ed.cat===c.id){info('Não dá para excluir agora','Este lançamento usa "'+c.nome+'". Escolha outra categoria para ele, salve, e depois exclua.',volta);return}
  rmCat(c,function(){if(fCat===c.id){var p=S.cats.filter(function(x){return x.tipo===c.tipo})[0];fCat=p?p.id:null;fSub=null}renderSheet();if(volta)volta()},volta);
}
$('#dlgM').addEventListener('click',function(e){
  if(e.target.closest('#cfIco')){var gr=$('#cfGrid');gr.hidden=!gr.hidden;return}
  var ci=e.target.closest('[data-ci]');if(ci){var bi=$('#cfIco');bi.dataset.ic=ci.dataset.ci;bi.innerHTML=svgI(ci.dataset.ci);$('#cfGrid').querySelectorAll('[data-ci]').forEach(function(x){x.classList.toggle('on',x===ci)});$('#cfGrid').hidden=true;return}
});
/* faixa da regra escolhida na lista: Poupança usa "Meta" em vez de "Teto" */
$('#dlgM').addEventListener('change',function(e){if(e.target.id!=='cfGs')return;
  var tl=$('#cfTetoL'),vl=document.querySelector('.cfvale'),pm=e.target.value==='p'?'Meta':'Teto';if(tl)tl.textContent=pm+'/mês';if(vl)vl.textContent=vl.textContent.replace(/^(Meta|Teto)/,pm);updResta()});
/* parcelamento: valor informado é o total da compra; mostra quanto fica cada parcela */
$('#fParc').innerHTML='<option value="1">À vista (1x)</option>'+Array.from({length:23},function(_,i){return'<option value="'+(i+2)+'">'+(i+2)+'x</option>'}).join('');
/* teto da categoria no mês do lançamento: quanto fica com este gasto e quanto ainda resta */
function updTeto(){
  var el=$('#fTeto'),x=fSub&&subIdx[fSub],d=$('#fData').value;
  if(fT!=='d'||fM==='est'||!x||!isISO(d)){el.hidden=true;return}
  var ym=mesOrc({tipo:'d',conta:$('#fConta').value,data:d,fat:(fM==='c'||fM==='est')&&fFat||undefined}),cap=capFor(x.s,ym),a=agg(ym),ja=(a.cat[x.c.id]||0)+(a.catP[x.c.id]||0),v=valorCampo(),n=(!$('#fParcL').hidden?Number($('#fParc').value)||1:1);
  if(editId){var o=S.lanc.filter(function(l){return l.id===editId})[0];if(o&&o.tipo==='d'&&o.cat===x.c.id&&mesOrc(o)===ym)ja-=o.valor}
  v=v>0?v/n:0;var com=ja+v,rest=cap-com;el.hidden=false;el.className='tetoln';
  if(!(cap>0)){el.innerHTML=esc(x.c.nome)+': sem teto definido'+(ja?' · '+money(ja)+' já em '+ymShort(ym):'');return}
  var noMes=ym!==d.slice(0,7)?' (fatura de '+MESES[+ym.slice(5,7)-1].toLowerCase()+')':'';
  el.innerHTML=esc(x.c.nome)+noMes+' · teto '+money(cap)+' · '+(v?'com este gasto':'já usado')+': '+money(com)+' · '+
    (rest>=0?'<b class="'+(com>=cap*0.8?'warn':'ok')+'">restam '+money(rest)+'</b>':'<b class="bad">passa '+money(-rest)+' do teto</b>');
}
function updParcHint(){
  var n=Number($('#fParc').value)||1,v=valorCampo(),el=$('#fParcHint');
  el.textContent=(n>1&&v>0)?n+'x de '+money(v/n)+' · uma parcela em cada fatura, a partir desta':'';
}
$('#fParc').addEventListener('change',function(){if(Number($('#fParc').value)>1)$('#fRep').value='0';renderSheet()});
/* "Por alguns meses": quantas vezes repetir (2 a 120) */
function repQtd(){var n=Math.round(Number($('#fRepN').value)||0);return Math.max(2,Math.min(120,n||2))}
function updRepHint(){
  var d=$('#fData').value,el=$('#fRepHint');
  var rv=$('#fRep').value,pend=MODES[fM].pg?', pendente até você marcar como pago':'';
  if(rv==='n'&&isISO(d)){var nq=repQtd(),ini=d.slice(0,7);el.textContent='Lançado todo dia '+(+d.slice(8))+', '+nq+' vezes: de '+ymShort(ini)+' a '+ymShort(ymAdd(ini,nq-1))+pend+'. Depois disso para sozinho. Para mudar, toque no lançamento de qualquer mês.'}
  else el.textContent='';
}
$('#fRep').addEventListener('change',function(){if($('#fRep').value!=='0')$('#fParc').value='1';renderSheet()});
$('#fRepN').addEventListener('input',updRepHint);
$('#fRepN').addEventListener('change',function(){$('#fRepN').value=repQtd();updRepHint()});
$('#fData').addEventListener('change',function(){if(!fPagoMan&&!editId){fPago=$('#fData').value<=todayISO();renderSheet()}else updRepHint()});
$('#fPago').addEventListener('click',function(){fPago=!fPago;fPagoMan=true;renderSheet()});
/* marcar como pago: se a data ainda não chegou, o pagamento fica com a data de hoje */
$('#fEstornar').addEventListener('click',function(){
  var l=S.lanc.filter(function(x){return x.id===editId})[0];if(!l)return;var x=subIdx[l.sub];
  editId=null;fM='est';fCat=l.cat;fSub=l.sub;fRef=l.id;
  $('#fConta').innerHTML=contaOptsT(['cartao'],l.conta);
  $('#fAmount').value=showNum(l.valor);
  $('#fDesc').value=('Estorno: '+(l.desc||(x?x.c.nome:'compra'))+(l.pt>1?' ('+l.pn+'/'+l.pt+')':'')).slice(0,60);
  $('#fData').value=todayISO();
  $('#fDel').hidden=true;renderSheet();$('#fAmount').focus();
  toast('Confira o valor devolvido e salve');
});
$('#fPagFat').addEventListener('click',function(){var b=this;closeSheet();setTimeout(function(){pagarFatura(b.dataset.id,b.dataset.fat)},250)});
$('#fAmount').addEventListener('input',function(){if(!$('#fParcL').hidden)updParcHint();updTeto()});
/* transferir: origem e destino nunca iguais ao abrir ou ao trocar a origem */
function outraPara(){if(fM!=='t')return;var p=$('#fPara'),de=$('#fConta').value;if(p.value!==de)return;var o=[].filter.call(p.options,function(x){return x.value!==de})[0];if(o)p.value=o.value}
$('#fConta').addEventListener('change',function(){if(fM==='c'||fM==='est')fFat=null;renderSheet();outraPara()});
/* compra no cartão: a fatura vem sugerida pela data e pode ser trocada */
function fatCompra(c){
  var d=$('#fData').value,base=isISO(d)?cicloDe(c,d):cicloDe(c,todayISO()),sel=fFat||base,L=[];
  for(var k=-2;k<=3;k++)L.push(ymAdd(base,k));if(L.indexOf(sel)<0)L.push(sel);L.sort();
  $('#fFat').innerHTML=L.map(function(y){var dt=datasFatura(c,y);return'<option value="'+y+'"'+(y===sel?' selected':'')+'>'+cap1(faturaNome(c,y))+(y===base?' (pela data)':'')+'</option>'}).join('');
  var dt=datasFatura(c,sel),n=Number($('#fParc').value)||1;
  $('#fFatHint').textContent=(dt.ok?'Fecha '+dShort(dt.fe)+' · vence '+dShort(dt.ve)+'.':'Datas aproximadas: informe em Cartões o dia de fechamento e de vencimento deste cartão.')+(n>1&&!$('#fParcL').hidden?' Primeira parcela nesta fatura, as outras nas seguintes.':'');
}
function updFatHint(c){var t=faturaTotal(c,fFat),f=faltaFat(c,fFat,editId);
  $('#fFatHint').textContent=t<=0?'Esta fatura não tem compras.':f<=0?'Esta fatura já está paga. O valor fica como crédito no cartão.':'Total '+money(t)+' · falta pagar '+money(f)}
/* ao trocar de fatura ou de cartão, sugere o valor que falta pagar */
function sugerirFat(){var c=contaById($('#fPara').value);if(!c||c.tipo!=='cartao'||editId)return;var f=faltaFat(c,fFat);$('#fAmount').value=f>0?showNum(f):''}
$('#fFat').addEventListener('change',function(){fFat=$('#fFat').value;renderSheet();sugerirFat()});
$('#fData').addEventListener('change',function(){if(fM==='c'||fM==='est'){fFat=null;renderSheet()}});
$('#fPara').addEventListener('change',function(){fFat=null;renderSheet();sugerirFat()});
/* mesma data N meses depois (dia 31 vira o último dia do mês, quando preciso) */
function addMonthsKeep(date,k){var ym=ymAdd(date.slice(0,7),k);return ym+'-'+pad(Math.min(+date.slice(8),daysIn(ym)))}
$('#fCats').addEventListener('change',function(e){fCat=e.target.value;fSub=null;renderSheet()});
/* ---------- calculadora no campo do valor (ex.: 1.200/10 ou 350+89,90) ---------- */
/* conta feita sem eval: números no formato brasileiro e + − × ÷, com × e ÷ antes de + e − */
function calcExpr(str){
  var t=String(str||'').replace(/\s/g,'').replace(/[xX*]/g,'×').replace(/\//g,'÷').replace(/-/g,'−');
  if(!/[+−×÷]/.test(t.replace(/^−/,'')))return parseNum(t.replace(/^−/,'-'));
  var toks=t.match(/[+−×÷]|[^+−×÷]+/g);if(!toks)return NaN;
  if(toks[0]==='−'){toks.shift();if(!toks.length)return NaN;toks[0]='-'+toks[0]}
  var nums=[],ops=[];
  for(var i=0;i<toks.length;i++){if(i%2===0){var n=parseNum(toks[i]);if(isNaN(n))return NaN;nums.push(n)}else ops.push(toks[i])}
  if(nums.length!==ops.length+1)return NaN;
  var a=[nums[0]],o2=[];
  for(var j=0;j<ops.length;j++){var op=ops[j],b=nums[j+1];if(op==='×')a[a.length-1]*=b;else if(op==='÷'){if(b===0)return NaN;a[a.length-1]/=b}else{o2.push(op);a.push(b)}}
  var r=a[0];for(var k=0;k<o2.length;k++)r=o2[k]==='+'?r+a[k+1]:r-a[k+1];
  return Math.round(r*100)/100;
}
function valorCampo(){return calcExpr($('#fAmount').value)}
/* resolve a conta digitada e mostra o resultado no campo */
function calcIgual(){var v=$('#fAmount').value;if(/[+−×÷*\/xX]|.-/.test(v)){var r=calcExpr(v);if(!isNaN(r)&&r>0)$('#fAmount').value=showNum(r)}$('#fCalcRes').textContent=''}
(function(){
  var K=['7','8','9','÷','4','5','6','×','1','2','3','−',',','0','⌫','+','C','='];
  $('#fCalc').innerHTML=K.map(function(k){return'<button type="button" data-k="'+k+'" class="'+(/[÷×−+=]/.test(k)?'op':'')+(k==='='?' eq':'')+'">'+k+'</button>'}).join('');
  var abrir=function(on){$('#fCalc').hidden=!on;$('#fCalcBtn').classList.toggle('on',on);$('#fAmount').inputMode=on?'none':'decimal';if(on)$('#fAmount').blur()};
  $('#fCalcBtn').addEventListener('click',function(){abrir($('#fCalc').hidden)});
  $('#fCalc').addEventListener('click',function(e){var b=e.target.closest('[data-k]');if(!b)return;var k=b.dataset.k,el=$('#fAmount'),v=el.value;
    if(k==='='){calcIgual();abrir(false);el.dispatchEvent(new Event('input',{bubbles:true}));return}
    if(k==='C')v='';else if(k==='⌫')v=v.slice(0,-1);
    else if(/[÷×−+]/.test(k)){if(!v)return;v=/[÷×−+]$/.test(v)?v.slice(0,-1)+k:v+k}
    else v+=k;
    el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));
    var r=calcExpr(v);$('#fCalcRes').textContent=/[÷×−+]/.test(v)&&!isNaN(r)?'= '+money(r):''});
  $('#fAmount').addEventListener('blur',function(){if($('#fCalc').hidden)calcIgual()});
})();
var fSubst=null; /* pagamentos pendentes que o novo pagamento substitui (Pagar com outra conta) */
function openSheet(l,m,pre){
  pre=pre||{};fRecMode=null;fParMode=null;editId=l?l.id:null;fM=l?modeOf(l):m;
  var M=MODES[fM],L=l?{}:(S.last[fM]||{});
  $('#curSym').textContent=curSym();
  $('#fAmount').value=l?showNum(Math.abs(l.valor)):(pre.valor>0?showNum(pre.valor):'');
  $('#fCalc').hidden=true;$('#fCalcBtn').classList.remove('on');$('#fAmount').inputMode='decimal';$('#fCalcRes').textContent='';
  $('#fDesc').value=l?(l.desc||''):(pre.desc||'');
  $('#fData').value=l?l.data:todayISO();
  fCat=l?(l.cat||null):(L.cat||null);fSub=l?(l.sub||null):(L.sub||null);
  $('#fConta').innerHTML=contaOptsT(M.from,l?l.conta:(pre.conta||L.conta));
  $('#fPara').innerHTML=M.to?contaOptsT(M.to,l?l.para:(pre.para||L.para)):'';
  if(!l)outraPara();
  $('#fParc').value='1';$('#fRep').value='0';$('#fRepN').value='12';
  fPago=l?!l.pend:($('#fData').value<=todayISO());fPagoMan=false;
  fRec=!!(preRep&&M.rep&&!l);$('#fRep').value=fRec?'n':'0';preRep=false;
  fFat=l?(l.fat||null):(pre.fat||null);fRef=null;fSubst=l?null:(pre.subst||null);
  renderSheet();
  if(!l&&!(pre.valor>0))sugerirFat();
  $('#fDel').hidden=!l;
  var fromActs=$('#acts').classList.contains('on');$('#acts').classList.remove('on');
  $('#sheet').scrollTop=0;$('#sheet').classList.add('on');$('#backdrop').classList.add('on');
  if(fromActs)history.replaceState({sheet:1},'');else history.pushState({sheet:1},'');
  if(!l&&!(pre.valor>0))$('#fAmount').focus();
}
function hideSheet(){
  if($('#picker').classList.contains('on')&&$('#msheet').classList.contains('on')){$('#picker').classList.remove('on');pk=null;renderGerir();return}
  var eraM=$('#msheet').classList.contains('on');if(eraM)descartarRascunho();
  ['#sheet','#picker','#acts','#msheet','#psheet','#backdrop'].forEach(function(s){$(s).classList.remove('on')});pk=null;if(document.activeElement)document.activeElement.blur();
  if(eraM)render();
}
function closeSheet(){if(history.state&&history.state.sheet)history.back();else hideSheet()}
/* botão Voltar do celular: fecha um nível por vez (aviso → janela → aba → Início) e só sai do app no Início */
function sheetAberta(){return['#sheet','#picker','#acts','#msheet','#psheet'].some(function(x){return $(x).classList.contains('on')})}
function emEdicao(){return kEdit}
function precisaVoltar(){return tab!=='home'||emEdicao()||$('#dlg').classList.contains('on')}
/* deixa uma "página" no histórico enquanto houver para onde voltar dentro do app */
function syncVoltar(){var st=history.state||{};if(precisaVoltar()&&!st.g&&!st.sheet)history.pushState({g:1},'')}
/* depois de cada toque (abrir edição, trocar de aba...), confere se precisa da página de voltar */
document.addEventListener('click',function(){setTimeout(syncVoltar,0)});
window.addEventListener('popstate',function(){
  if($('#dlg').classList.contains('on')){if(dlgCb)dlgCb(-1);else $('#dlg').classList.remove('on');if(sheetAberta())history.pushState({sheet:1},'');else syncVoltar();return}
  if(sheetAberta()){hideSheet();return}
  if(emEdicao()){descartarRascunho();kEdit=false;$('#fab').hidden=false;render();window.scrollTo(0,0);return}
  if(tab!=='home'){setTab('home');window.scrollTo(0,0);return}
});
$('#fab').addEventListener('click',function(){preRep=false;$('#actsTitle').textContent='O que você quer lançar?';$('#acts').classList.add('on');$('#backdrop').classList.add('on');history.pushState({sheet:1},'')});
$('#acts').addEventListener('click',function(e){
  var b=e.target.closest('[data-m]');if(!b)return;var m=b.dataset.m;
  var tem=function(tp){return S.contas.some(function(c){return c.tipo===tp})};
  if(m==='c'&&!tem('cartao')){closeSheet();setTab('cards');toast('Cadastre um cartão primeiro');return}
  if(m==='i'&&!tem('invest')){$('#acts').classList.remove('on');setTab('home');abrirGerir({replace:true,novoInv:true});toast('Dê um nome ao investimento e toque em Concluir');return}
  openSheet(null,m);
});
$('#backdrop').addEventListener('click',closeSheet);
$('#sheet').addEventListener('submit',function(e){
  e.preventDefault();
  var M=MODES[fM];calcIgual();var amt=parseNum($('#fAmount').value);
  if(!(amt>0)){var a=$('.amt');a.classList.remove('shake');void a.offsetWidth;a.classList.add('shake');$('#fAmount').focus();toast('Informe o valor');return}
  var data=$('#fData').value;if(!isISO(data)){toast('Informe a data');return}
  if(!$('#fConta').value||(M.to&&!$('#fPara').value)){toast('Cadastre a conta antes');return}
  var o={tipo:fT,valor:Math.round(amt*100)/100,data:data,conta:$('#fConta').value,desc:$('#fDesc').value.trim().slice(0,60)};
  if(fM==='est'){o.valor=-o.valor;o.est=true;
    var oldE=editId?S.lanc.filter(function(x){return x.id===editId})[0]:null,refE=fRef||(oldE&&oldE.ref);if(refE)o.ref=refE}
  if(fT==='t'){o.para=$('#fPara').value;if(o.para===o.conta){toast('Escolha contas diferentes');return}
    if(!$('#fFatL').hidden&&/^\d{4}-\d{2}$/.test($('#fFat').value))o.fat=$('#fFat').value}
  else{o.cat=fCat;o.sub=fSub;
    var cco=contaById(o.conta);if((fM==='c'||fM==='est')&&cco&&cco.tipo==='cartao'&&fFat&&fFat!==cicloDe(cco,data))o.fat=fFat}
  if(M.pg&&!fPago)o.pend=true;else if(M.pg&&data>todayISO())o.pg=true;
  if(fM==='d'&&(o.pend||o.pg))o.vc=true;
  var was0=editId,np=(!editId&&!$('#fParcL').hidden)?(Number($('#fParc').value)||1):1;
  var rep=!$('#fRepL').hidden&&$('#fRep').value!=='0',repN=rep&&$('#fRep').value==='n'?repQtd():0;
  if(editId&&!fParMode){var oP=S.lanc.filter(function(x){return x.id===editId})[0];
    if(oP&&oP.grp&&oP.pt>1&&fT==='d'&&(Math.abs(oP.valor-o.valor)>0.005||oP.conta!==o.conta||(oP.desc||'')!==o.desc||oP.cat!==o.cat||oP.sub!==o.sub)){
      var grP=S.lanc.filter(function(x){return x.grp===oP.grp}),futP=grP.filter(function(x){return x.pn>=oP.pn}),opP=[{t:'Só esta parcela ('+oP.pn+'/'+oP.pt+')',cls:'ghost',v:'one'}];
      if(futP.length>1&&futP.length<grP.length)opP.push({t:'Esta e as seguintes ('+futP.length+' parcelas)',cls:'ghost',v:'fut'});
      opP.push({t:'Todas as parcelas ('+grP.length+')',cls:'primary',v:'all'},{t:'Cancelar',cls:'ghost'});
      dialog('Compra parcelada','Esta é a parcela '+oP.pn+' de '+oP.pt+'. A mudança vale para:',opP,function(v){if(v){fParMode=v;$('#sheet').requestSubmit()}});
      return;
    }
  }
  /* recorrente: ao mudar, pergunta se vale só para este mês ou também para os próximos */
  if(editId&&!fRecMode){var oR=S.lanc.filter(function(x){return x.id===editId})[0];
    if(oR&&oR.rec&&(Math.abs(oR.valor-o.valor)>0.005||oR.conta!==o.conta||(oR.desc||'')!==o.desc||oR.cat!==o.cat||oR.para!==o.para||oR.data.slice(8)!==o.data.slice(8))){
      dialog('Lançamento recorrente','Este lançamento se repete todo mês. A mudança vale para:',[{t:'Só este mês',cls:'ghost',v:'one'},{t:'Este e os próximos',cls:'primary',v:'fut'},{t:'Cancelar',cls:'ghost'}],function(v){if(v){fRecMode=v;$('#sheet').requestSubmit()}});
      return;
    }
  }
  /* trava da regra: gasto que faz Necessidades ou Desejos passar do limite do mês só entra se você confirmar */
  if(fT==='d'&&!fForce&&fM!=='est'){
    var xg=subIdx[o.sub],gg=xg&&xg.c.grupo,ym0=mesOrc(o),v0=np>1?Math.round(amt/np*100)/100:o.valor,L0=gg?limiteRegra(gg,ym0,editId):null;
    /* na edição, só avisa se a mudança aumenta o gasto da faixa no mês (marcar como pago, por exemplo, não avisa) */
    var oE=editId?S.lanc.filter(function(x){return x.id===editId})[0]:null,xE=oE&&subIdx[oE.sub],antes=(oE&&oE.tipo==='d'&&xE&&xE.c.grupo===gg&&mesOrc(oE)===ym0)?oE.valor:0;
    if(L0&&v0>antes+0.005&&L0.usado+v0>L0.lim+0.005){
      dialog('Passa do limite de '+GN[gg],'Com este gasto, '+GN[gg]+' chega a '+money(L0.usado+v0)+' em '+ymShort(ym0)+' (já contando os previstos). O limite da regra é '+money(L0.lim)+', '+S.config.rule[gg]+'% da receita do mês: fica '+money(L0.usado+v0-L0.lim)+' acima.',
        [{t:'Cancelar',cls:'primary',v:false},{t:'Lançar mesmo assim',cls:'danger',v:true}],function(ok){if(ok){fForce=true;$('#sheet').requestSubmit()}});
      return;
    }
  }
  fForce=false;
  if(editId&&!rep){var i=S.lanc.findIndex(function(x){return x.id===editId});if(i>=0){var old=S.lanc[i];o.id=editId;o.ts=old.ts;if(old.vc&&o.tipo==='d')o.vc=true;if(old.pt>1&&fT==='d'){o.grp=old.grp;o.pn=old.pn;o.pt=old.pt}if(old.rec){o.rec=old.rec;if(old.data.slice(0,7)!==o.data.slice(0,7)){var rro=S.recs.filter(function(x){return x.id===old.rec})[0];if(rro)rro.skip[old.data.slice(0,7)]=true}if(old.man||Math.abs(old.valor-o.valor)>0.005)o.man=true;
      if(fRecMode==='fut'){var rF=S.recs.filter(function(x){return x.id===old.rec})[0];if(rF){delete o.man;
        var diaN=+o.data.slice(8),diaMudF=o.data.slice(8)!==old.data.slice(8),om=o.data.slice(0,7),hjF=todayISO(),nF=0;
        rF.valor=o.valor;rF.conta=o.conta;rF.desc=o.desc;if(diaMudF)rF.dia=diaN;if(o.tipo==='t')rF.para=o.para;else{rF.cat=o.cat;rF.sub=o.sub}
        var cardF=(contaById(rF.conta)||{}).tipo==='cartao';if(cardF)delete rF.pend;else if(rF.tipo!=='t'||rF.pend)rF.pend=true;
        S.lanc.forEach(function(l){if(l.rec!==rF.id||l.id===o.id||l.data.slice(0,7)<=om||!(l.pend||(l.data>hjF&&!l.pg)))return;
          var ym=l.data.slice(0,7);l.valor=rF.valor;l.conta=rF.conta;l.desc=rF.desc;delete l.man;if(diaMudF)l.data=ym+'-'+pad(Math.min(rF.dia,daysIn(ym)));
          if(rF.tipo==='t')l.para=rF.para;else{l.cat=rF.cat;l.sub=rF.sub}if(cardF)delete l.pend;nF++});
        var msgR='Atualizado este mês e '+nF+(nF===1?' seguinte':' seguintes')}}}S.lanc[i]=o}}
  else if(rep){
    /* lançamento avulso + Repetir: vira o primeiro mês da recorrência */
    if(editId){var iE=S.lanc.findIndex(function(x){return x.id===editId});if(iE>=0)S.lanc.splice(iE,1)}
    /* recorrência: guarda o modelo e gera os meses (o primeiro é a data escolhida) */
    var r={id:uid(),tipo:fT,valor:o.valor,dia:+data.slice(8),conta:o.conta,desc:o.desc,inicio:data.slice(0,7),fim:repN?ymAdd(data.slice(0,7),repN-1):null,skip:{}};
    if(repN)r.qtd=repN;
    if(fT==='t')r.para=o.para;else{r.cat=o.cat;r.sub=o.sub}
    if(M.pg)r.pend=true;
    S.recs.push(r);ensureRecs();
    /* o primeiro mês segue a situação escolhida no formulário */
    S.lanc.forEach(function(x){if(x.rec===r.id&&x.data.slice(0,7)===r.inicio){if(M.pg&&!fPago)x.pend=true;else delete x.pend}});
  }
  else if(np>1){
    /* compra parcelada: uma parcela por mês, a partir da data da compra; a última ajusta os centavos */
    var tot=Math.round(amt*100),base=Math.floor(tot/np),g=uid(),t0=Date.now();
    for(var k=0;k<np;k++){var pk={id:uid()+k,ts:t0+k,tipo:'d',valor:(k===np-1?tot-base*(np-1):base)/100,data:addMonthsKeep(data,k),conta:o.conta,desc:o.desc,cat:o.cat,sub:o.sub,grp:g,pn:k+1,pt:np};if(o.fat)pk.fat=ymAdd(o.fat,k);S.lanc.push(pk)}
  }
  else{o.id=uid();o.ts=Date.now();S.lanc.push(o)}
  /* parcelas: leva nome, valor, categoria e cartão para as parcelas escolhidas (as datas não mudam) */
  if(fParMode&&fParMode!=='one'&&o.grp){var nP=0;S.lanc.forEach(function(x){if(x.grp!==o.grp||x.id===o.id||(fParMode==='fut'&&x.pn<o.pn))return;
      if(x.conta!==o.conta){x.conta=o.conta;delete x.fat}x.desc=o.desc;x.cat=o.cat;x.sub=o.sub;x.valor=o.valor;nP++});
    var msgP=nP?'Atualizada esta e mais '+nP+(nP===1?' parcela':' parcelas'):'';}
  fParMode=null;
  if(o.est&&!was0){var cE=contaById(o.conta),fyE=cicloL(cE,o),xE=subIdx[o.sub];
    var msgE='Estorno: crédito na '+faturaNome(cE,fyE)+(xE?' · volta ao teto de '+xE.c.nome+' em '+ymShort(mesOrc(o)):'');}
  if(fSubst&&!editId){var sb=fSubst;S.lanc=S.lanc.filter(function(x){return!(sb.indexOf(x.id)>=0&&x.pend)})}
  fSubst=null;
  S.last[fM]={cat:o.cat,sub:o.sub,conta:o.conta,para:o.para};
  save();var was=editId;closeSheet();render();
  if(typeof msgE!=='undefined'&&msgE){toast(msgE);return}
  if(typeof msgR!=='undefined'&&msgR){fRecMode=null;toast(msgR);return}
  if(typeof msgP!=='undefined'&&msgP){toast(msgP);return}
  fRecMode=null;
  toast(rep?(was?'Agora se repete todo mês a partir de ':'Programado todo mês a partir de ')+ymShort(data.slice(0,7)):was?'Lançamento atualizado':np>1?'Compra em '+np+'x de '+money(amt/np)+' lançada':M.ok+(data.slice(0,7)!==cur?' em '+ymShort(data.slice(0,7)):''));
});
$('#fDel').addEventListener('click',function(){
  var l=S.lanc.filter(function(x){return x.id===editId})[0];if(!l)return;
  var feito=function(msg){save();closeSheet();render();toast(msg)};
  if(l.pt>1&&l.grp){
    var gr=S.lanc.filter(function(x){return x.grp===l.grp}),fut=gr.filter(function(x){return x.pn>=l.pn}),op=[{t:'Só esta parcela ('+l.pn+'/'+l.pt+')',cls:'ghost',v:'one'}];
    if(fut.length>1)op.push({t:'Esta e as seguintes ('+fut.length+' parcelas)',cls:'ghost',v:'fut'});
    op.push({t:'A compra inteira ('+gr.length+' parcelas)',cls:'danger',v:'all'},{t:'Cancelar',cls:'ghost'});
    dialog('Excluir parcela','Esta é a parcela '+l.pn+' de '+l.pt+'. "Esta e as seguintes" serve para quando você quita a compra antes.',op,function(v){
      if(v==='all'){S.lanc=S.lanc.filter(function(x){return x.grp!==l.grp});feito('Compra parcelada excluída')}
      else if(v==='fut'){S.lanc=S.lanc.filter(function(x){return!(x.grp===l.grp&&x.pn>=l.pn)});feito(fut.length+' parcelas excluídas')}
      else{S.lanc=S.lanc.filter(function(x){return x.id!==l.id});feito('Parcela excluída')}
    });return;
  }
  if(l.rec){
    var r=S.recs.filter(function(x){return x.id===l.rec})[0],m=l.data.slice(0,7);
    dialog('Excluir lançamento recorrente','Este lançamento se repete todo mês.',[{t:'Só o de '+ymShort(m),cls:'ghost',v:'one'},{t:'Este e os meses seguintes',cls:'danger',v:'fut'},{t:'Cancelar',cls:'ghost'}],function(v){
      if(v==='fut'){if(r)r.fim=ymAdd(m,-1);S.lanc=S.lanc.filter(function(x){return!(x.rec===l.rec&&x.data.slice(0,7)>=m)});feito('Repetição encerrada a partir de '+ymShort(m))}
      else{if(r)r.skip[m]=true;S.lanc=S.lanc.filter(function(x){return x.id!==l.id});feito('Lançamento excluído')}
    });return;
  }
  ask('Excluir lançamento?','Essa ação não pode ser desfeita.','Excluir',function(){S.lanc=S.lanc.filter(function(x){return x.id!==l.id});feito('Lançamento excluído')});
});
document.addEventListener('click',function(e){
  var b=e.target.closest('button.ex');if(!b)return;
  var l=S.lanc.filter(function(x){return x.id===b.dataset.id})[0];if(!l)return;
  if(l.tipo==='a'){ask('Excluir esta atualização de valor?','Rendimento de '+money(l.valor)+' em '+dShort(l.data)+'.','Excluir',function(){S.lanc=S.lanc.filter(function(x){return x.id!==l.id});save();render();toast('Atualização excluída')});return}
  openSheet(l);
});

/* ---------- abas ---------- */
var TABS=['home','list','cards','budget','more'];
function setTab(t){
  if(t!=='cards'){if(kEdit)descartarRascunho();kEdit=false}
  tab=t;
  document.querySelectorAll('nav button').forEach(function(b){b.classList.toggle('on',b.dataset.tab===t)});
  TABS.forEach(function(x){$('#view-'+x).hidden=x!==t});
  $('#fab').hidden=t==='more'||(t==='cards'&&!!kEdit);
  render();window.scrollTo(0,0);
}
document.querySelectorAll('nav button').forEach(function(b){b.addEventListener('click',function(){if(b.dataset.tab==='cards')kSel=null;setTab(b.dataset.tab)})});
/* olhinho no topo: vale em todas as abas */
function renderOlho(){var b=$('#olho');if(!b)return;var OC=oculto();b.setAttribute('aria-pressed',String(OC));b.setAttribute('aria-label',OC?'Mostrar valores':'Ocultar valores');
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+(OC?'<path d="M2 12s3.5-7 10-7c2 0 3.7.6 5.1 1.5M22 12s-3.5 7-10 7c-2 0-3.7-.6-5.1-1.5"/><path d="M3 3l18 18"/>':'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>')+'</svg>'}
$('#olho').addEventListener('click',function(){try{localStorage.setItem(OCULTO_KEY,oculto()?'0':'1')}catch(_){}render();if($('#msheet').classList.contains('on'))renderGerir()});
function render(){
  renderHeader();renderOlho();
  $('nav [data-tab=more]').classList.toggle('bkdot',!!bkAtraso());
  if(tab==='home')renderHome();else if(tab==='list')renderList();else if(tab==='cards')renderCards();else if(tab==='budget')renderBudget();else renderMore();
  syncVoltar();
}

/* ao voltar para o app em outro dia/mês, atualiza o "hoje" e o mês atual */
var lastDay=todayISO();
document.addEventListener('visibilitychange',function(){if(!document.hidden&&todayISO()!==lastDay){if(cur===lastDay.slice(0,7))cur=ymNow();lastDay=todayISO();if(ensureRecs())save();render()}});

render();

if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(function(){});
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){
  /* quando chega uma versão nova do app, recarrega uma vez para já mostrá-la;
     com um formulário ou lista aberta, espera o app sair da tela para não perder o que foi digitado */
  var hadCtrl=!!navigator.serviceWorker.controller,reloaded=false,relPend=false,swReg=null,ultCheck=Date.now();
  var algoAberto=function(){return!!document.querySelector('.sheet.on,#dlg.on,.selov')||emEdicao()};
  navigator.serviceWorker.addEventListener('controllerchange',function(){if(!hadCtrl||reloaded)return;if(algoAberto()){relPend=true;return}reloaded=true;location.reload()});
  navigator.serviceWorker.register('sw.js').then(function(r){swReg=r}).catch(function(){});
  /* o celular costuma só trazer de volta o app parado (sem abrir de novo): ao voltar para a tela, pergunta se há versão nova (no máximo 1 vez por minuto) */
  document.addEventListener('visibilitychange',function(){
    if(document.visibilityState==='hidden'){if(relPend&&!reloaded){reloaded=true;location.reload()}return}
    if(swReg&&Date.now()-ultCheck>60000){ultCheck=Date.now();swReg.update().catch(function(){})}});
}
/* listas dos campos do +: abre a lista do app (de baixo para cima, com grupos e ✓) em vez da do sistema */
function selNome(lb){var c=lb.cloneNode(true);c.querySelectorAll('select,input,.s').forEach(function(x){x.remove()});return c.textContent.trim()}
function selSheet(sel,emEd){
  var lb=sel.closest('label'),cur=sel.value,cat=sel.id==='fCats';
  var it=function(o){var on=o.value===cur,ic=o.dataset.ic||'',tx=o.textContent,mm=!ic&&tx.match(/^(\S+)\s+(.+)$/);if(mm&&/\p{Extended_Pictographic}|⇄/u.test(mm[1])){ic=mm[1];tx=mm[2]}
    return'<button type="button" class="seli'+(on?' on':'')+'" data-v="'+esc(o.value)+'"'+(o.disabled?' disabled':'')+'><span class="seln">'+(ic?'<span class="selic">'+svgI(ic)+'</span>':'')+'<span>'+esc(tx)+'</span></span>'+(on?'<b>✓</b>':'')+(cat?'<span class="selpen" aria-hidden="true"><svg class="si" viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"/></svg></span>':'')+'</button>'};
  var h='<div class="selbox" role="dialog" aria-modal="true" aria-label="'+esc(lb?selNome(lb):'Escolher')+'"><div class="grab"></div><h3>'+esc(lb?selNome(lb):'Escolher')+'</h3><div class="sellist">';
  Array.prototype.forEach.call(sel.children,function(ch){
    if(ch.tagName==='OPTGROUP'){if(!ch.children.length)return;h+='<div class="selg">'+esc(ch.label)+'</div>';Array.prototype.forEach.call(ch.children,function(o){h+=it(o)})}
    else h+=it(ch);
  });
  /* lista de categorias do lançamento: criar ou editar ali mesmo, sem poluir o formulário */
  if(cat)h+='<div class="selcat"><button type="button" class="onew" data-cnew="1">+ Nova categoria</button><button type="button" class="onew" data-ced="1">Editar</button></div>';
  var ov=document.createElement('div');ov.className='selov';ov.innerHTML=h+'</div></div>';document.body.appendChild(ov);
  if(cat&&emEd){ov.classList.add('ed');ov.querySelector('[data-ced]').textContent='Concluir';ov.querySelector('h3').textContent='Toque para editar'}
  var fecha=function(){ov.classList.remove('on');document.removeEventListener('keydown',esc1,true);setTimeout(function(){ov.remove()},200);sel.focus()};
  var esc1=function(e){if(e.key==='Escape'){e.stopPropagation();e.preventDefault();fecha()}};
  document.addEventListener('keydown',esc1,true);
  requestAnimationFrame(function(){ov.classList.add('on');var o=ov.querySelector('.seli.on');if(o)o.scrollIntoView({block:'center'});else{var f=ov.querySelector('.seli');if(f)f.focus()}});
  ov.addEventListener('click',function(e){
    if(e.target.closest('[data-cnew]')){fecha();catForm(null,{tipo:fT,voltaNovo:function(){selSheet(sel)}});return}
    var ce=e.target.closest('[data-ced]');if(ce){var ed=ov.classList.toggle('ed');ce.textContent=ed?'Concluir':'Editar';ov.querySelector('h3').textContent=ed?'Toque para editar':selNome(lb);return}
    var bc=cat&&ov.classList.contains('ed')&&e.target.closest('.seli');if(bc){var cc=catById(bc.dataset.v);fecha();if(cc)catForm(cc,{tipo:fT,volta:function(){selSheet(sel,true)}});return}
    var b=e.target.closest('.seli');
    if(b){if(b.dataset.v!==sel.value){sel.value=b.dataset.v;sel.dispatchEvent(new Event('change',{bubbles:true}))}fecha();return}
    if(e.target===ov)fecha()});
}
/* o campo fica sem clique próprio (CSS); tocar em qualquer parte da linha abre a lista do app */
document.addEventListener('click',function(e){var lb=e.target.closest('label');if(!lb)return;var sel=lb.querySelector(':scope>select');if(!sel||sel.disabled)return;e.preventDefault();selSheet(sel)});
document.addEventListener('keydown',function(e){var sel=e.target;if(sel.tagName!=='SELECT'||!sel.closest('label'))return;if(e.key==='Enter'||e.key===' '||e.key==='ArrowDown'&&e.altKey){e.preventDefault();selSheet(sel)}});
/* arrastar para baixo pela barrinha (ou pelo título) fecha as folhas de baixo e o detalhe da regra/categoria */
(function(){var d=null;
  document.addEventListener('pointerdown',function(e){
    var box=e.target.closest('.sheet.on, #dlg.on .dlgbox, .selov.on .selbox');if(!box||d)return;
    if(box.classList.contains('dlgbox')&&!box.querySelector('.gdet,.cfrow'))return;
    if(e.target.closest('input,button,select,textarea,a,label'))return;
    if(e.clientY-box.getBoundingClientRect().top>60)return;
    d={box:box,y0:e.clientY,t0:Date.now(),dy:0,id:e.pointerId};box.style.transition='none';
    try{box.setPointerCapture(e.pointerId)}catch(_){}
  });
  document.addEventListener('pointermove',function(e){if(!d||e.pointerId!==d.id)return;d.dy=Math.max(0,e.clientY-d.y0);d.box.style.transform=d.dy?'translateY('+d.dy+'px)':''});
  function solta(e){if(!d||e.pointerId!==d.id)return;var x=d;d=null;x.box.style.transition='';
    var vel=x.dy/Math.max(1,Date.now()-x.t0),fecha=x.dy>Math.min(140,x.box.offsetHeight*0.3)||(x.dy>40&&vel>0.6);
    if(x.box.classList.contains('selbox')){x.box.style.transform='';if(fecha)x.box.parentElement.click();return}
    if(x.box.classList.contains('dlgbox')){
      if(fecha){x.box.style.transform='translateY(110%)';setTimeout(function(){if(dlgCb)dlgCb(-1);x.box.style.transform=''},180)}else x.box.style.transform='';return}
    x.box.style.transform='';if(fecha)closeSheet();
  }
  document.addEventListener('pointerup',solta);document.addEventListener('pointercancel',solta);
})();
})();
