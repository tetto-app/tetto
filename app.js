/* Tetto: lógica do app (sem bibliotecas). Os dados ficam só no aparelho (localStorage). */
(function(){
'use strict';
var KEY='tetto.v1';
var COLORS=['#7c9cff','#34d399','#f472b6','#fbbf24','#60a5fa','#a78bfa','#fb923c','#2dd4bf','#f87171'];
var CURRENCIES=['BRL','EUR','USD','GBP'];
var MESES=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
var MES3=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
var WD=['dom','seg','ter','qua','qui','sex','sáb'];
var GN={n:'Necessidades',d:'Desejos',p:'Poupança'};
var GDESC={n:'fixas e essenciais',d:'variáveis e lazer',p:'investimentos e reserva'};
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

/* ícones de traço (SVG, uma cor só). O dado continua sendo o emoji; aqui só muda o desenho */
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
function svgI(e){var m=SVGI[String(e||'').replace(/\uFE0F/g,'')];return m?'<svg class="si" viewBox="0 0 24 24" aria-hidden="true">'+m+'</svg>':'<span class="sie">'+esc(e)+'</span>'}
var CHEV='<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>';

/* ---------- utilidades ---------- */
function $(s){return document.querySelector(s)}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
/* fileiras de filtros que rolam para o lado: depois de redesenhar, centraliza o filtro escolhido para ele não ficar cortado */
function chipsAtivo(root){
  root.querySelectorAll('.chips.scroll').forEach(function(r){
    var on=r.querySelector('.chip.on');if(!on||r.scrollWidth<=r.clientWidth)return;
    var a=on.getBoundingClientRect(),b=r.getBoundingClientRect();
    r.scrollLeft+=(a.left-b.left)-(r.clientWidth-a.width)/2;
  });
}
function pad(n){return String(n).padStart(2,'0')}
function iso(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function todayISO(){return iso(new Date())}
function parseISO(s){var p=s.split('-').map(Number);return new Date(p[0],p[1]-1,p[2])}
function dShort(s){var d=parseISO(s);return pad(d.getDate())+'/'+pad(d.getMonth()+1)}
function dLong(s){return WD[parseISO(s).getDay()]+', '+dShort(s)}
function ymNow(){return todayISO().slice(0,7)}
function ymAdd(ym,n){var y=+ym.slice(0,4),m=+ym.slice(5,7)-1+n;y+=Math.floor(m/12);m=((m%12)+12)%12;return y+'-'+pad(m+1)}
function ymLabel(ym){return MESES[+ym.slice(5,7)-1]+' '+ym.slice(0,4)}
function ymShort(ym){return MES3[+ym.slice(5,7)-1]+'/'+ym.slice(2,4)}
function daysIn(ym){return new Date(+ym.slice(0,4),+ym.slice(5,7),0).getDate()}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function parseNum(v){var s=String(v==null?'':v).trim().replace(/[^\d.,-]/g,'');if(!s)return NaN;if(s.indexOf(',')>=0)s=s.replace(/\./g,'').replace(',','.');return Number(s)}
/* valores em dinheiro sempre com duas casas depois da vírgula (12,50 e não 12,5) */
function showNum(n){return(n==null||isNaN(n))?'':(Math.round(n*100)/100).toFixed(2).replace('.',',')}
/* ao sair de um campo de valor, completa as duas casas ("12,5" vira "12,50"); contas da calculadora ficam como estão */
document.addEventListener('focusout',function(e){var t=e.target;if(!t||t.tagName!=='INPUT'||t.inputMode!=='decimal'||!/^\s*-?[\d.,]+\s*$/.test(t.value))return;var v=parseNum(t.value);if(!isNaN(v))t.value=showNum(v)});
function isISO(s){return typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)}
function isYM(s){return typeof s==='string'&&/^\d{4}-\d\d$/.test(s)}

/* ---------- dados padrão (sugestões editáveis) ---------- */
function mkSub(nome,modo,diario){return{id:uid(),nome:nome,modo:modo,hist:[{from:ymNow(),v:0}],mes:{},diario:!!diario}}
/* a categoria guarda o teto num registro interno (subs[0]); o app não tem mais subcategorias visíveis */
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
    /* recorrência criada por uma subcategoria Fixa (valor = valor da subcategoria em cada mês) */
    if(rc.auto===true)ro.auto=true;
    recs.push(ro);}
  var last={};
  if(d.last&&typeof d.last==='object')['d','r','t','c','i','res'].forEach(function(t){var x=d.last[t];if(x&&typeof x==='object'){var y={};['cat','sub','conta','para'].forEach(function(f){if(okId(x[f]))y[f]=x[f]});last[t]=y}});
  var cfg={currency:c.currency,rule:{n:R.n,d:R.d,p:R.p}};if(isISO(c.lastBackup))cfg.lastBackup=c.lastBackup;if(c.m3===true)cfg.m3=true;if(c.m4===true)cfg.m4=true;if(c.m5===true)cfg.m5=true;if(c.m6===true)cfg.m6=true;if(c.m7===true)cfg.m7=true;
  return{v:1,config:cfg,contas:contas,cats:cats,lanc:lanc,recs:recs,last:last};
}
function load(){try{var s=clean(JSON.parse(localStorage.getItem(KEY)));if(s)return s}catch(e){}return defaults()}
var S=load();
(function(){var mud=false;S.contas.forEach(function(c){if(c.tipo==='cartao'&&c.saldoIni<0&&!c.devFat){c.devFat=cicloDe(c,todayISO());mud=true}});
  /* compra no cartão não tem pago/pendente: quem é paga é a fatura. Tira a marca "pendente" que sobrou de versões antigas */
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
      /* meses gerados pela repetição ficam pendentes até você marcar como pagos (exceto no cartão) */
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
function save(){fatSitC={};try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){info('Não foi possível salvar','O navegador recusou guardar os dados neste aparelho. Faça um backup agora em Mais.')}}

/* ---------- moeda ---------- */
var nfCache={};
function nf(){var c=S.config.currency;if(!nfCache[c]){try{nfCache[c]=new Intl.NumberFormat('pt-BR',{style:'currency',currency:c})}catch(e){nfCache[c]=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'})}}return nfCache[c]}
function money(n){return nf().format(n||0)}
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
/* teto do mês: variável pode ter um valor só daquele mês */
function capFor(s,ym){return(s.modo!=='fixo'&&typeof s.mes[ym]==='number')?s.mes[ym]:baseFor(s,ym)}
var MODO_TXT={fixo:'fixo',variavel:'variável',teto:'só teto'};
function setBase(s,ym,v){var h=s.hist.filter(function(x){return x.from!==ym});h.push({from:ym,v:v});h.sort(function(a,b){return a.from<b.from?-1:1});s.hist=h}
function catCap(c,ym){return c.subs.reduce(function(a,s){return a+capFor(s,ym)},0)}
function dailyCap(s,ym){return s.diario?capFor(s,ym)/daysIn(ym):null}
function isInv(id){var c=contaById(id);return!!c&&c.tipo==='invest'}
/* realizado = pago e com data até hoje; o resto (pendente ou com data futura) é previsto */
function isReal(l){return!l.pend&&(l.data<=todayISO()||l.pg===true)}
/* pago de verdade: compra no cartão só conta como paga quando a fatura dela foi paga; o resto segue isReal */
function isPagoL(l){var c=l.tipo==='d'?contaById(l.conta):null;if(c&&c.tipo==='cartao')return fatSit(c,cicloL(c,l)).pago;return isReal(l)}
/* despesas do mês separadas em pagas e a pagar (para os resumos do Início e dos Lançamentos) */
function despPaga(ym){var o={pago:0,aPagar:0};S.lanc.forEach(function(l){if(l.tipo!=='d'||mesOrc(l)!==ym)return;if(isPagoL(l))o.pago+=l.valor;else o.aPagar+=l.valor});return o}
/* totais do mês separados em realizado e previsto.
   Aplicação líquida: transferências de contas para investimentos menos resgates */
/* mês em que o lançamento conta no orçamento (saldo do mês, tetos, regra e análise):
   compra no cartão entra no mês de vencimento da fatura, como o dinheiro sai de fato; o resto, na própria data */
function mesOrc(l){
  if(l.est&&l.ref){var o=S.lanc.filter(function(x){return x.id===l.ref&&!x.est})[0];if(o)return mesOrc(o)}
  if(l.tipo==='d'){var c=contaById(l.conta);if(c&&c.tipo==='cartao')return vencYM(c,cicloL(c,l))}
  return l.data.slice(0,7);
}
function agg(ym){
  var a={rec:0,desp:0,recP:0,despP:0,apo:0,apoP:0,g:{n:0,d:0,p:0},gP:{n:0,d:0,p:0},sub:{},cat:{},subP:{},catP:{}};
  S.lanc.forEach(function(l){
    if(mesOrc(l)!==ym)return;var R=isReal(l);
    if(l.tipo==='r'){if(R)a.rec+=l.valor;else a.recP+=l.valor}
    else if(l.tipo==='d'){var x=subIdx[l.sub],S1=R?a.sub:a.subP,C1=R?a.cat:a.catP;
      if(R)a.desp+=l.valor;else a.despP+=l.valor;S1[l.sub]=(S1[l.sub]||0)+l.valor;
      if(x){C1[x.c.id]=(C1[x.c.id]||0)+l.valor;if(x.c.grupo!=='p')(R?a.g:a.gP)[x.c.grupo]+=l.valor}}
    else if(l.tipo==='t'){var de=isInv(l.conta),pa=isInv(l.para),v=pa&&!de?l.valor:de&&!pa?-l.valor:0;if(R)a.apo+=v;else a.apoP+=v}
  });
  a.g.p+=a.apo;a.gP.p+=a.apoP;
  return a;
}
/* regra 50/30/20 como trava: quanto Necessidades ou Desejos podem usar no mês (receita recebida + prevista).
   semId: ignora um lançamento que está sendo editado. Poupança é meta mínima, não limite. */
function limiteRegra(g,ym,semId){
  if(g!=='n'&&g!=='d')return null;var a=agg(ym),base=a.rec+a.recP;if(!(base>0))return null;
  var usado=a.g[g]+a.gP[g];
  if(semId){var o=S.lanc.filter(function(l){return l.id===semId})[0];if(o&&o.tipo==='d'&&mesOrc(o)===ym){var xo=subIdx[o.sub];if(xo&&xo.c.grupo===g)usado-=o.valor}}
  return{lim:S.config.rule[g]/100*base,usado:usado,base:base};
}
/* tetos planejados de uma parte da regra no mês x limite da regra */
function planoRegra(g,ym){
  var a=agg(ym),base=a.rec+a.recP,plan=0;
  S.cats.forEach(function(c){if(c.tipo==='d'&&(c.grupo||'d')===g)plan+=catCap(c,ym)});
  return{plan:plan,lim:base>0?S.config.rule[g]/100*base:null};
}
/* despesas previstas (pago + a pagar, como no Início) de um escopo (total, categoria, cartão) no mês, opcionalmente só até um dia */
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
/* fatura de uma compra no cartão: a escolhida no lançamento (l.fat) ou, se não houver, a que a data indica */
function cicloL(c,l){return l.fat||cicloDe(c,l.data)}
function cicloDe(c,date){var ym=date.slice(0,7);if(!c.fecha)return ym;return +date.slice(8)<=fechaDia(c,ym)?ym:ymAdd(ym,1)}
function vencYM(c,closeYM){return(c.fecha&&c.vence&&c.vence<=c.fecha)?ymAdd(closeYM,1):closeYM}
/* "Já devia ao começar": entra como saldo anterior na fatura que estava aberta quando foi informado */
function devFatura(c,closeYM){var d=Math.max(0,-(c.saldoIni||0));return d>0&&closeYM===(c.devFat||cicloDe(c,todayISO()))?d:0}
function faturaTotal(c,closeYM){return devFatura(c,closeYM)+S.lanc.reduce(function(t,l){return l.tipo==='d'&&l.conta===c.id&&cicloL(c,l)===closeYM?t+l.valor:t},0)}
/* fatura separada em já gasto (até hoje) e programado (parcelas com data futura) */
function faturaPartes(c,closeYM){var h=todayISO(),g=devFatura(c,closeYM),p=0;S.lanc.forEach(function(l){if(l.tipo==='d'&&l.conta===c.id&&cicloL(c,l)===closeYM){if(l.data<=h)g+=l.valor;else p+=l.valor}});return{g:g,p:p,t:g+p}}
function parcelasFuturas(c){var h=todayISO();return S.lanc.reduce(function(t,l){return l.tipo==='d'&&l.conta===c.id&&l.pt>1&&l.data>h?t+l.valor:t},0)}
/* mês de fechamento da fatura que vence no mês informado */
function fechaDoVenc(c,ym){return(c.fecha&&c.vence&&c.vence<=c.fecha)?ymAdd(ym,-1):ym}
/* situação da fatura hoje: aberta (antes do fechamento), fechada (até o vencimento) ou vencida */
/* pagamentos feitos ao cartão abatem as faturas da mais antiga para a mais nova
   (primeiro a dívida de quando começou a usar o app). Devolve {ym:valor pago} e a sobra (crédito) */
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
function sitTag(sit){var w=sitPalavra(sit);return w?'<span class="sittag '+w+'">'+cap1(w)+'</span>':''}
/* linha de datas da fatura no Início: sempre fechamento e vencimento; a situação fica à direita, embaixo do valor */
function linhaDatas(c,fy){var d=datasFatura(c,fy);return 'fecha '+dShort(d.fe)+' · vence '+dShort(d.ve)}
/* botão da fatura (Pagar ou Reabrir) que fica na altura do nome do cartão, na aba Cartões */
function cardAcao(c){var fy=fechaDoVenc(c,cur),tt=faturaTotal(c,fy),falta=Math.max(0,tt-pagoDe(c,fy));
  /* aberta: cinza; fechada: azul (hora de pagar); atrasada: vermelho (urgente) */
  var w=sitPalavra(situacaoFatura(c,fy)),urg=w==='fechada'?' urgf':w==='atrasada'?' urga':'';
  if(falta>0.005&&tt>0)return '<button type="button" class="chip apchip'+urg+'" data-act="kpay" data-id="'+c.id+'">Pagar</button>';
  if(tt>0)return '<button type="button" class="chip apchip apsec" data-act="kreopen" data-id="'+c.id+'">Reabrir</button>';
  return ''}
function sitPalavra(sit){var w=sit.txt.split(' ')[0];return w==='vencida'?'atrasada':w==='aberta'||w==='fechada'?w:''}
function faturaNome(c,closeYM){return'fatura de '+MESES[+vencYM(c,closeYM).slice(5,7)-1].toLowerCase()+(vencYM(c,closeYM).slice(0,4)!==ymNow().slice(0,4)?' '+vencYM(c,closeYM).slice(0,4):'')}
function aggDay(date){var m={};S.lanc.forEach(function(l){if(l.tipo==='d'&&l.data===date&&!l.pend)m[l.sub]=(m[l.sub]||0)+l.valor});return m}
function pct(g,t){return t>0?g/t*100:null}
function st(p){return p==null?'':p===Infinity?'warn':p>100?'bad':p>=70?'warn':'ok'}
function pctTxt(p){return p==null?'—':p===Infinity?'sem teto':Math.round(p)+'%'}
/* % do teto; gasto em algo sem teto vira "sem teto" (barra cheia em amarelo) em vez de sumir */
function pctC(g,t){return t>0?g/t*100:(g>0?Infinity:null)}
/* velocímetro (meio arco) do resumo do Orçamento: azul, amarelo a partir de 90%, vermelho acima de 100% */
function gauge(p,pos,sm,txt){var c=pos?'ok':p>100?'bad':p>=90?'warn':'ok',f=p==null?0:Math.max(0,Math.min(p,100)),d='M12 64 A48 48 0 0 1 108 64';
  return'<svg class="gauge '+c+'" width="'+(sm?96:120)+'" height="'+(sm?58:72)+'" viewBox="0 0 120 72" aria-hidden="true"><path class="gt" d="'+d+'"/>'+(f>0?'<path class="gf" d="'+d+'" pathLength="100" stroke-dasharray="'+f+' 100"/>':'')+'<text x="60" y="58" text-anchor="middle">'+(txt!=null?txt:p==null?'—':Math.round(p)+'%')+'</text></svg>'}
/* velocímetro de duas camadas (Início): cor forte = pago, cor clara = a pagar; o número é o previsto.
   vermelho quando o previsto passa do limite (pago ou não), amarelo a partir de 90% */
function gauge2(pp,pv,pos,txt){var c=pos?'ok':pv>100.05?'bad':pv>=90?'warn':'ok',cl=function(x){return Math.max(0,Math.min(x||0,100))},fp=cl(pp),fv=cl(pv),d='M12 64 A48 48 0 0 1 108 64';
  return'<svg class="gauge '+c+'" width="96" height="58" viewBox="0 0 120 72" aria-hidden="true"><path class="gt" d="'+d+'"/>'+(fv>fp?'<path class="gf gfp" d="'+d+'" pathLength="100" stroke-dasharray="'+fv+' 100"/>':'')+(fp>0?'<path class="gf" d="'+d+'" pathLength="100" stroke-dasharray="'+fp+' 100"/>':'')+'<text x="60" y="58" text-anchor="middle">'+txt+'</text></svg>'}
/* bloco velocímetro + valor principal + linha de apoio (resumo de cada parte da regra) */
function gaugeBox(p,pos,head,tri){return'<div class="ghd"><div class="ghl">'+head+'</div>'+gauge(p,pos,true)+'</div><div class="grid3 gm">'+tri.map(function(x){return'<div><div class="l">'+x[0]+'</div><div class="v sm">'+x[1]+'</div></div>'}).join('')+'</div>'}
function remCls(r){return r<0?'bad':'ok'}
/* saldo de hoje: lançamentos programados (data futura) não entram, exceto no cartão,
   onde compras parceladas já ocupam o limite, como nos bancos */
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

/* saldo das contas (não cartão, não investimento) no fim de um mês, acumulando tudo desde o começo.
   comPrev=false: só o que já foi pago; comPrev=true: inclui também os pendentes e programados até o fim do mês */
function saldoContasFim(ym,comPrev){
  var ids={},fim=ym+'-31',v=0;
  S.contas.forEach(function(c){if(c.tipo==='conta'||c.tipo==='carteira'){ids[c.id]=1;v+=c.saldoIni}});
  S.lanc.forEach(function(l){
    if(l.data>fim||(!comPrev&&!isReal(l)))return;
    if((l.tipo==='r'||l.tipo==='a')&&ids[l.conta])v+=l.valor;
    else if(l.tipo==='d'&&ids[l.conta])v-=l.valor;
    else if(l.tipo==='t'){if(ids[l.conta])v-=l.valor;if(ids[l.para])v+=l.valor}
  });
  return v;
}

/* ---------- estado da interface ---------- */
var cur=ymNow(),mode='mes',tab='home',openCats={},xf='all',xConta='all',openK={},dSc='total',dN=6,dSel=null,bView='tetos',bEdit=false,bOne=null,kEdit=false,mEdit=false,hEdit=false,openRec={},preRep=false;
function toast(m){var t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(function(){t.classList.remove('on')},1700)}
function cap1(s){return s.charAt(0).toUpperCase()+s.slice(1)}

/* ---------- cabeçalho: mês e modo ---------- */
/* título do topo diz o que está na tela (como no Mobills), já que a aba destacada embaixo mostra onde se está:
   em Lançamentos e Orçamento ele acompanha o balão de filtro escolhido */
function tituloAba(){
  if(tab==='list')return{all:'Transações',d:'Despesas',r:'Receitas',t:'Transferências'}[xf]||'Transações';
  if(tab==='budget'){if(bEdit)return bOne?'Editar categoria':bGrp==='all'?'Editar categorias':'Editar '+BGN[bGrp];if(bView==='analise')return'Análise';return{all:'Tetos',r:'Receitas',n:'Necessidades',d:'Desejos',p:'Poupança'}[bGrp]||'Tetos'}
  if(tab==='cards'&&kEdit)return'Editar cartão';
  return{home:'Tetto',cards:'Cartões',more:'Ajustes'}[tab];
}
function renderHeader(){
  var SUB={cards:'Faturas, limites e parcelas',more:'Regra, moeda e backup'};
  $('#hTitle').textContent=tituloAba();
  var showM=tab==='home'||tab==='list'||tab==='budget'||(tab==='cards'&&!kEdit);
  $('#mnav').hidden=!showM;$('#hSub').hidden=showM;$('#hSub').textContent=SUB[tab]||'';
  var isCur=cur===ymNow();
  $('#mLabel').textContent=ymLabel(cur);
  $('#mSub').textContent=tab==='cards'?'Faturas que vencem neste mês':isCur?('Mês atual · dia '+(+todayISO().slice(8))+' de '+daysIn(cur)):(cur<ymNow()?'Mês encerrado':'Mês futuro');
  var segOn=false;$('#seg').hidden=!segOn;if(!segOn)mode='mes';
  $('#mMes').classList.toggle('on',mode==='mes');$('#mHoje').classList.toggle('on',mode==='hoje');
}
function goMonth(n){cur=n===0?ymNow():ymAdd(cur,n);dSel=null;render()}
$('#mPrev').addEventListener('click',function(){goMonth(-1)});
$('#mNext').addEventListener('click',function(){goMonth(1)});
$('#mCur').addEventListener('click',function(){goMonth(0)});
$('#mMes').addEventListener('click',function(){mode='mes';render()});
$('#mHoje').addEventListener('click',function(){mode='hoje';render()});
/* deslizar o dedo para os lados troca o mês */
['#view-home','#view-list','#view-budget'].forEach(function(sel){var x0=null,y0=0,el=$(sel);
  /* arrastar numa fileira que rola para o lado (filtros) não troca o mês */
  el.addEventListener('touchstart',function(e){if(e.touches.length>1||e.target.closest('.chips.scroll')){x0=null;return}x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
  el.addEventListener('touchend',function(e){if(x0==null||bEdit)return;var dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=null;
    if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.5)goMonth(dx<0?1:-1)},{passive:true});
});
/* botões "Ver ..." levam para outra aba */
document.addEventListener('click',function(e){var g=e.target.closest('[data-go]');if(g)setTab(g.dataset.go)});

/* ---------- peças visuais comuns ---------- */
function ring(p){
  var r=46,C=2*Math.PI*r,f=Math.min(p||0,100)/100,col=st(p)?'var(--'+st(p)+')':'var(--muted)';
  return'<div class="ring"><svg viewBox="0 0 112 112" width="112" height="112"><circle cx="56" cy="56" r="'+r+'" fill="none" stroke="var(--card2)" stroke-width="11"/>'+
    (f>0?'<circle cx="56" cy="56" r="'+r+'" fill="none" stroke="'+col+'" stroke-width="11" stroke-linecap="round" stroke-dasharray="'+(C*f)+' '+C+'"/>':'')+
    '</svg><div class="c '+st(p)+'">'+pctTxt(p)+'</div></div>';
}
function bar(p,cls){return'<div class="bar"><i class="'+(cls||st(p))+'" style="width:'+Math.min(p||0,100)+'%"></i></div>'}
/* barra com duas partes: realizado (cor cheia) e previsto (mais clara) */
function bar2(pr,pp,cls){pr=Math.max(0,Math.min(pr||0,100));pp=Math.max(0,Math.min(pp||0,100-pr));cls=cls||st(pr+pp);
  return'<div class="bar"><i class="'+cls+'" style="width:'+pr+'%"></i><i class="'+cls+' prev" style="width:'+pp+'%"></i></div>'}
/* Início: resumo da regra em três linhas, sem barras; tocar abre a parte no Orçamento, onde fica o detalhe */
function ruleCard(a){
  var R=S.config.rule,base=a.rec+a.recP,h='<div class="card"><div class="ttl">Regra '+R.n+'/'+R.d+'/'+R.p+' · da receita do mês</div>';
  ['n','d','p'].forEach(function(g){
    var tot=a.g[g]+a.gP[g],p=base>0?tot/base*100:null,lim=R[g],cls='';
    if(p!=null)cls=g==='p'?(p>=lim?'ok':''):(p>lim?'bad':p>=lim*0.9?'warn':'ok');
    h+='<button type="button" class="rlin" data-act="vgrp" data-g="'+g+'" aria-label="Abrir '+GN[g]+' no Orçamento"><span class="n">'+GN[g]+'</span><span class="s">'+(g==='p'?'meta ':'limite ')+lim+'%</span><b class="'+cls+'">'+(p==null?'—':Math.round(p)+'%')+'</b>'+CHEV+'</button>';
  });
  if(!(base>0))h+='<div class="note">Sem receita lançada em '+esc(ymLabel(cur).toLowerCase())+'. As porcentagens aparecem quando houver receita no mês.</div>';
  return h+'</div>';
}
function lItem(l){
  var ico,col,t1,t2,amt,co=contaById(l.conta);
  if(l.tipo==='a'&&co&&co.tipo!=='invest'){ico='⚖️';col='#9aa3b2';t1=l.desc||'Ajuste de saldo';t2=co.nome+' · fora das receitas e despesas';amt='<span class="a">'+(l.valor>=0?'+ ':'− ')+money(Math.abs(l.valor))+'</span>'}
  else if(l.tipo==='a'){ico='📈';col='#34d399';t1=l.desc||'Rendimento';t2='Atualização de valor · '+(co?co.nome:'?');amt='<span class="a'+(l.valor>=0?' pos':' neg')+'">'+(l.valor>=0?'+ ':'− ')+money(Math.abs(l.valor))+'</span>'}
  else if(l.tipo==='t'){var b=contaById(l.para),apl=isInv(l.para)&&!isInv(l.conta),res=isInv(l.conta)&&!isInv(l.para),pag=b&&b.tipo==='cartao';
    ico=apl?'📈':res?'↩️':pag?'💳':'⇄';col=(apl||res)?'#34d399':'#9aa3b2';
    t1=l.desc||(apl?'Aplicação':res?'Resgate':pag?'Pagamento de fatura':'Transferência');t2=(co?co.nome:'?')+' → '+(b?b.nome:'?')+(pag&&l.fat?' · '+faturaNome(b,l.fat):'');amt='<span class="a">'+money(l.valor)+'</span>'}
  else{var x=subIdx[l.sub]||{c:{nome:'?',icon:'•',cor:'#888888'},s:{nome:'?'}};ico=x.c.icon;col=x.c.cor;t1=l.desc||x.c.nome;t2=x.c.nome;
    amt='<span class="a'+(l.tipo==='r'||l.est?' pos':' neg')+'">'+(l.tipo==='r'||l.est?'+ ':'− ')+money(Math.abs(l.valor))+'</span>';if(l.est&&!/estorno/i.test(t1))t1+=' · estorno'}
  if(l.pt>1)t1+=' ('+l.pn+'/'+l.pt+')';
  if(l.tipo==='d'){var mo=mesOrc(l);if(mo!==l.data.slice(0,7))t2+=' · conta em '+MESES[+mo.slice(5,7)-1].toLowerCase()}
  /* etiquetas: pendente (ainda não pago), atrasado (pendente com data já passada) ou programado (data futura) */
  var hj=todayISO(),pill='';
  /* como no Mobills: a situação fica em letra pequena embaixo do valor, sem etiqueta ao lado do nome */
  /* dois estados: feito (pago/recebido) ou pendente (atrasado se a data já passou) */
  /* situação em um ícone só, sem texto: círculo verde com ✓ = pago/recebido; anel = pendente (vermelho se atrasado).
     O nome completo fica no title e no aria-label */
  var sti=function(k,t){return'<span class="sti '+k+'" role="img" title="'+t+'" aria-label="'+t+'"></span>'};
  var atr=false;
  if(l.pend||(!isReal(l)&&!(co&&co.tipo==='cartao'))){pill=sti('pend',l.tipo==='r'?'A receber':'Pendente');atr=l.data<hj}
  /* compra no cartão: um cartãozinho cinza fixo ao lado e o mesmo ícone de situação dos outros, seguindo a fatura em que cai */
  if(l.tipo==='d'&&!l.est&&co&&co.tipo==='cartao'){var fs0=fatSit(co,cicloL(co,l));pill='<span class="stc" aria-hidden="true"></span>'+(fs0.pago?sti('ok','Cartão · fatura paga'):sti('pend',fs0.atras?'Cartão · fatura atrasada':'Cartão · fatura em aberto'));atr=!fs0.pago&&fs0.atras}
  if(!pill&&!l.est){var pa0=l.tipo==='t'?contaById(l.para):null;if(l.tipo==='d'||(pa0&&pa0.tipo==='cartao'))pill=sti('ok','Pago');else if(l.tipo==='r')pill=sti('ok','Recebido')}
  /* linha enxuta: nome e valor em cima; embaixo, numa linha só, categoria, conta ou cartão e o mês em que conta */
  var naCartao=l.tipo==='d'&&co&&co.tipo==='cartao',sub2=esc(t2);
  if(l.tipo==='d'||l.tipo==='r'){var xs=subIdx[l.sub],mo2=l.tipo==='d'?mesOrc(l):l.data.slice(0,7);
    var rot=xs?xs.c.nome:'';if(rot&&rot.toLowerCase()===t1.replace(/ \(\d+\/\d+\)$/,'').toLowerCase())rot='';
    sub2=(rot?esc(rot)+' · ':'')+(naCartao?'<b class="vcard">'+esc(co.nome)+'</b>':esc(co?co.nome:'?'))+
      (mo2!==l.data.slice(0,7)?' · conta em '+MESES[+mo2.slice(5,7)-1].slice(0,3).toLowerCase():'');}
  return'<button class="ex'+(isReal(l)?'':' pnd')+(naCartao?' excard':'')+'" data-id="'+l.id+'"><span class="ico" style="--cc:'+col+'">'+svgI(ico)+(naCartao?'<span class="icard" aria-hidden="true">💳</span>':'')+'</span><span class="t"><div class="n nf"><span class="nt">'+esc(t1)+(l.rec?' <span class="s" title="Recorrente">↻'+(function(p){return p?' '+p.k+'/'+p.n:''})(recPos(l))+'</span>':'')+'</span></div><div class="s">'+(atr?'<span class="st late">atrasado</span> · ':'')+sub2+'</div></span>'+(pill?'<span class="aw">'+amt+pill+'</span>':amt)+'</button>';
}
function tcard(f,rot,cls,feito,falta,rf,rp,so){
  var tot=feito+falta,tg=so?'div':'button';
  return(so?'<div class="bal-it so">':'<button type="button" class="bal-it" data-filtro="'+f+'" aria-label="Ver '+rot.toLowerCase()+' no extrato">')+'<div><div class="l">'+rot+'</div><div class="bal-n '+cls+'">'+money(tot)+'</div>'+
    
    '<div class="tl"><span>'+rf+'</span><b>'+money(feito)+'</b></div><div class="tl"><span>'+rp+'</span><b>'+money(falta)+'</b></div></div></'+tg+'>'}
function sortL(a,b){return a.data<b.data?1:a.data>b.data?-1:(b.ts||0)-(a.ts||0)}
/* attr (opcional): a linha vira um botão tocável, com seta */
function simpleRow(ico,cor,nome,sub,val,cls,attr){var tg=attr?'button type="button" '+attr:'div',fe=attr?'button':'div';
  return'<div class="krow"><'+tg+' class="khead"><span class="ico" style="--cc:'+cor+'">'+svgI(ico)+'</span><span class="t"><div class="n">'+esc(nome)+'</div>'+(sub?'<div class="s">'+sub+'</div>':'')+'</span><span class="a '+(cls||'')+'">'+val+'</span>'+(attr?CHEV:'')+'</'+fe+'></div>'}

/* ---------- backup ---------- */
function fazerBackup(){S.config.lastBackup=todayISO();save();download('tetto-backup-'+todayISO()+'.json',JSON.stringify(S,null,2),'application/json');toast('Backup salvo em Downloads')}
function compartilharBackup(){
  /* abre o menu de compartilhar do celular. Se não abrir, salva em Downloads e mostra o motivo (para descobrir o que o aparelho recusou) */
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
function backupBanner(){
  var hj=todayISO(),reais=S.lanc.filter(function(l){return l.data<=hj});
  if(reais.length<5)return'';
  var lb=S.config.lastBackup,desde=lb||reais.reduce(function(m,l){return l.data<m?l.data:m},hj),d=diasEntre(desde,hj);
  if(d<30)return'';
  return'<div class="hl row sp" style="margin-top:12px"><span>'+svgI('💾')+(lb?'Seu último backup foi há '+d+' dias.':'Você ainda não fez nenhum backup.')+'</span><button type="button" class="chip" data-act="bk" style="flex:0 0 auto">Fazer backup</button></div>';
}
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
/* Início: só as categorias que passaram do teto ou estão perto (90% ou mais); o detalhe fica no Orçamento */
/* barra com a porcentagem gasta, discreta, ao lado */
function barP(barHtml,p){return'<div class="barp">'+barHtml+'<span class="bp">'+(p==null?'':p===Infinity?'—':Math.round(p)+'%')+'</span></div>'}
/* (em cada categoria, ao lado do nome, quanto ela ocupa da receita do mês, como no Mobills; soma com a regra) */
/* Início, último bloco: orçamento do mês, no mesmo estilo de "Onde está meu dinheiro":
   sem painéis dentro do card, sem setas, e cor só quando passa do limite (vermelho) */
function orcMesCard(a){
  var R=S.config.rule,base=a.rec+a.recP,h='<div class="card"><div class="ttl">Orçamento do mês</div>';
  h+='<div class="lbl" style="margin-top:0">Regra '+R.n+'/'+R.d+'/'+R.p+' · previsto do mês em % da receita</div>';
  if(!(base>0))h+='<div class="s" style="padding:4px 0 8px">Aparece quando houver receita lançada no mês.</div>';
  else{var somaP=0,somaG=0;h+='<div class="rgau">';['n','d','p'].forEach(function(g){
    var pg=a.g[g]/base*100,p=(a.g[g]+a.gP[g])/base*100,lim=R[g];somaP+=p;somaG+=pg;
    h+='<button type="button" data-act="vgrp" data-g="'+g+'" aria-label="Ver valores de '+GN[g]+'">'+gauge2(lim>0?pg/lim*100:0,lim>0?p/lim*100:0,g==='p',Math.round(p)+'%')+'<span class="n">'+GN[g]+'</span><span class="s">'+(g==='p'?'meta ':'limite ')+lim+'%</span></button>';
  });h+='</div><div class="gleg"><span><i></i>pago</span><span><i class="lt"></i>a pagar</span></div>';
    /* soma das três partes: dá para ver se o que passou numa parte foi compensado nas outras (até 100% da receita) */
    var tot=Math.round(somaP),ov=somaP>100.5;
    h+='<div class="rtot'+(ov?' ov':'')+'"><div class="rtl"><span>Total da regra</span><span class="rtv"><b>'+tot+'%</b><span class="rtlim">limite 100%</span></span></div><i class="rtb"><i class="lt" style="width:'+Math.min(somaP,100)+'%"></i><i style="width:'+Math.min(somaG,100)+'%"></i></i></div>'}
  var L=[];
  S.cats.forEach(function(c){if(c.tipo!=='d'||c.grupo==='p')return;var t=catCap(c,cur),gg=(a.cat[c.id]||0)+(a.catP[c.id]||0);if(t>0||gg>0)L.push({c:c,t:t,g:gg})});
  h+='<div class="lbl" style="margin-top:22px;padding-top:14px;border-top:1px solid var(--line)">Despesas previstas por categoria</div>';
  if(!L.length)h+='<div class="s" style="padding:4px 0 8px">Nenhum gasto nem teto neste mês.</div>';
  else h+='<div class="cathd"><span>Categoria · teto</span><span>Previsto</span></div>';
  L.sort(function(x,y){return y.g-x.g||y.t-x.t});
  /* agrupadas pela faixa da regra: o título do grupo mostra quanto a faixa usa da receita e o limite dela,
     e cada categoria mostra quanto usa da receita (ex.: Mercado 23% dentro dos 50% de Necessidades) */
  ['n','d'].forEach(function(gk){var LG=L.filter(function(x){return(x.c.grupo||'d')===gk});if(!LG.length)return;
    var pg=base>0?Math.round((a.g[gk]+a.gP[gk])/base*100):null,lim=S.config.rule[gk];
    h+='<div class="cfx"><span>'+GN[gk]+'</span><span'+(pg!=null&&pg>lim?' class="bad"':'')+'>'+(pg!=null?pg+'% de '+lim+'%':'limite '+lim+'%')+'</span></div>';
  LG.forEach(function(x){var over=x.t>0&&x.g>x.t+0.005;
    h+='<button type="button" class="olin" data-act="ecat" data-id="'+x.c.id+'" aria-label="Ver detalhes de '+esc(x.c.nome)+'"><span class="c2"><span class="nm">'+svgI(x.c.icon)+esc(x.c.nome)+'</span><span class="s">'+(x.t>0?'teto '+money(x.t):'sem teto')+'</span></span><span class="c2 r"><b'+(over?' class="bad"':'')+'>'+money(x.g)+'</b>'+(base>0&&x.g>0?'<span class="s">'+(x.g/base*100<1?'<1':Math.round(x.g/base*100))+'% da receita</span>':'')+'</span></button>'})});
  return h+'</div>';
}
/* detalhe de uma parte da regra, ao tocar no velocímetro do Início: previsto, pago, a pagar, limite e quanto resta */
/* os mesmos números, com as mesmas palavras e na mesma ordem, no Início (ao tocar no velocímetro) e no card da regra do Orçamento */
function gRows(g,a){
  var R=S.config.rule,base=a.rec+a.recP,pago=a.g[g],prev=pago+a.gP[g],lim=base*R[g]/100,P=g==='p';
  var pc=function(v){return base>0?'<em class="gdp">'+Math.round(v/base*100)+'%</em>':''};
  var row=function(sw,l,v,extra,cls){return'<div class="gdr"><span class="gdk">'+(sw?'<i class="gsw'+(sw==='lt'?' lt':'')+'"></i>':'')+l+'</span><span class="gdv">'+(extra||'')+'<b'+(cls?' class="'+cls+'"':'')+'>'+money(v)+'</b></span></div>'};
  var r=lim-prev;
  /* Limite e Previsto lado a lado para comparar; Pago + A pagar são as duas partes do previsto (recuadas, com a cor do arco) */
  var h=row('',P?'Meta da regra':'Limite da regra',lim,'<em class="gdp">'+R[g]+'%</em>')+row('','Previsto',prev,pc(prev))+
    '<div class="gdl"></div><div class="gdsub">'+row('dk',P?'Guardado':'Pago',pago,pc(pago))+row('lt',P?'A guardar':'A pagar',prev-pago,base>0?'<em class="gdp">'+Math.max(0,Math.round(prev/base*100)-Math.round(pago/base*100))+'%</em>':'')+'</div>'+
    '<div class="gdl"></div>'+
    (P?(r>0.005?row('','Falta para a meta',r,'','warn'):r<-0.005?row('','Acima da meta',-r,'','ok'):row('','Meta atingida',lim,'','ok')):(r>=-0.005?row('','Resta até o limite',r,'','ok'):row('','Passa do limite',-r,'','bad')));
  return'<div class="gdet">'+h+'</div>';
}
/* detalhe de uma categoria (Início): teto, previsto e, dentro dele, pago e a pagar; por fim resta ou passa do teto.
   Mesmo formato do detalhe do velocímetro: na tela fica o resumo, ao tocar aparece o detalhe */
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
    if(v==='ls'){xf='d';xConta='all';xCat=c.id;xDia=null;setTab('list');window.scrollTo(0,0)}
  });
}
function gDet(g){
  dialog(GN[g],{html:gRows(g,agg(cur))},[{t:'Ver no Orçamento',cls:'primary',v:'orc'},{t:'Fechar',cls:'ghost'}],function(v){if(v==='orc'){bView='tetos';bGrp=g;bEdit=false;bOne=null;setTab('budget')}});
}
/* ruleCard e alertsCard antigos ficam sem uso no Início */
function alertsCard(a){return''}
function renderHome(){
  var a=agg(cur),h=backupBanner(),hj=todayISO();
  var capT=S.cats.reduce(function(x,c){return c.tipo==='d'?x+catCap(c,cur):x},0);
  if(!S.lanc.length&&capT===0)h+='<div class="card"><div class="ttl">Comece por aqui</div><ol class="steps"><li>Defina os tetos em <b>Orçamento</b></li><li>Confira suas contas e investimentos aqui no Início e seus cartões em <b>Cartões</b></li><li>Toque no <b>+</b> e lance a receita do mês</li></ol></div>';
  var dp=despPaga(cur),pr=pct(dp.pago,a.rec),now=ymNow(),bm=a.rec-dp.pago,bmP=a.rec+a.recP-a.desp-a.despP;
  /* como no Mobills: em destaque o SALDO EM CONTAS (dinheiro real, acumulado dos meses anteriores);
     o balanço do mês (receitas − despesas do mês) fica numa linha abaixo */
  var sRot,sV,sPrev=null;
  if(cur===now){sRot='Saldo em contas';sV=saldoContasFim(cur,false);sPrev=saldoContasFim(cur,true);if(Math.abs(sPrev-sV)<0.005)sPrev=null}
  else if(cur<now){sRot='Saldo em contas no fim do mês';sV=saldoContasFim(cur,false)}
  else{sRot='Saldo previsto em contas no fim do mês';sV=saldoContasFim(cur,true)}
  h+='<div class="card bal tetocard"><div class="bal-l">'+sRot+'</div><div class="bal-v '+(sV<0?'neg':'')+'">'+money(sV)+'</div>'+
    (sPrev!==null?'<div class="bal-pv">Previsto no fim do mês: <b class="'+(sPrev<0?'neg':'')+'">'+money(sPrev)+'</b></div>':'')+
    '<div class="bal-row">'+tcard('r','Receitas','pos',a.rec,a.recP,'recebido','a receber')+tcard('d','Despesas','neg',dp.pago,dp.aPagar,'pago','a pagar')+'</div>'+
    '<div class="row sp s btot" style="margin-top:12px"><span>Balanço previsto do mês</span><b class="'+(bmP<0?'neg':'pos')+'">'+money(bmP)+'</b></div>'+
    (a.recP||dp.aPagar>0.005?'<div class="row sp s"><span>Balanço até agora</span><b class="'+(bm<0?'neg':'')+'">'+money(bm)+'</b></div>':'')+
    (a.apo?'<div class="row sp s" style="margin-top:8px"><span>'+svgI('📈')+(a.apo>0?'Aplicado em investimentos':'Resgatado de investimentos')+'</span><b class="'+(a.apo>0?'pos':'')+'">'+money(Math.abs(a.apo))+'</b></div>':'')+'</div>';
  /* Início: resumo do mês → onde está o dinheiro (contas e investimentos) → cartões de crédito (faturas) → a pagar (contas pendentes) → orçamento do mês */
  var tc=0,ti=0,rows='',irows='';
  S.contas.forEach(function(c){var v=saldoConta(c.id);
    if(c.tipo==='conta'||c.tipo==='carteira'){tc+=v;rows+=simpleRow(contaIcon(c),'var(--accent)',c.nome,'',money(v),v<0?'neg':'','data-act="gerir1" data-id="'+c.id+'" aria-label="Editar '+esc(c.nome)+'"')}
    else if(c.tipo==='invest'){ti+=v;irows+=simpleRow(contaIcon(c),'#34d399',c.nome,'',money(v),'','data-act="gerir1" data-id="'+c.id+'" aria-label="Abrir '+esc(c.nome)+'"')}});
  h+='<div class="card"><div class="ttl">Onde está meu dinheiro</div>'+
    '<div class="lbl" style="margin-top:0">Contas · saldo hoje</div>'+rows+
    '<div class="lbl">Investimentos</div>'+(irows||'<div class="empty">Nenhum investimento ainda.</div>')+
    '<div class="saldos" style="margin-top:12px"><div class="row sp s"><span>Em contas</span><b class="'+(tc<0?'neg':'')+'">'+money(tc)+'</b></div>'+
    '<div class="row sp s"><span>Investido</span><b>'+money(ti)+'</b></div>'+
    '<div class="row sp" style="margin-top:6px"><span class="l">Patrimônio (contas + investimentos)</span><b class="v sm">'+money(tc+ti)+'</b></div></div>'+
    '<div class="grid2" style="margin-top:12px"><button type="button" class="btn newg sm" data-act="addconta">+ Conta</button><button type="button" class="btn newg sm" data-act="addinv">+ Investimento</button></div></div>';
  h+=faturasCard();
  h+=vencCard();
  h+=orcMesCard(a);
  $('#view-home').innerHTML=h;
}
$('#view-home').addEventListener('click',function(e){
  if(e.target.closest('[data-act=bk]')){compartilharBackup();return}
  /* tocar em Receitas ou Despesas abre o extrato do mês já filtrado */
  var f=e.target.closest('[data-filtro]');if(f){xf=f.dataset.filtro;xConta='all';xCat='all';setTab('list');return}
  var b=e.target.closest('[data-act]');if(!b)return;var a=b.dataset.act;
  if(a==='tgk'){openK[b.dataset.id]=!openK[b.dataset.id];renderHome()}
  else if(a==='iapl')openSheet(null,'i',{para:b.dataset.id});
  else if(a==='ires')openSheet(null,'res',{conta:b.dataset.id});
  else if(a==='gerir1')abrirGerir({id:b.dataset.id});
  /* atalhos: alerta abre a categoria, conta abre a edição dela, cartão abre a fatura */
  else if(a==='ecat'){cDet(b.dataset.id)}
  else if(a==='vcard'){kSel=b.dataset.id;setTab('cards')}
  else if(a==='addconta'||a==='addinv'){var nc0={id:uid(),nome:a==='addinv'?'Novo investimento':'Nova conta',tipo:a==='addinv'?'invest':'conta',saldoIni:0};S.contas.push(nc0);save();rascunho=nc0.id;renderHome();abrirGerir({id:nc0.id,foco:true})}
  else if(a==='ver-regra'){bView='tetos';setTab('budget')}
  else if(a==='vgrp'){gDet(b.dataset.g)}
  else if(a==='apnew'){apmOpen[b.dataset.id]=true;renderHome()}
  /* vencimentos: marcar como pago (se a data ainda não chegou, fica com a data de hoje) ou abrir o pagamento da fatura */
  else if(a==='vpago'){var vl=S.lanc.filter(function(x){return x.id===b.dataset.id})[0];if(vl){delete vl.pend;if(vl.data>todayISO())vl.pg=true;save();renderHome();toast(vl.tipo==='r'?'Marcado como recebido':'Marcado como pago')}}
  else if(a==='vfat'){pagarFatura(b.dataset.id,b.dataset.fat)}
  /* tocar no item abre para editar; na fatura, abre o cartão no mês do vencimento com as compras */
  else if(a==='vedit'){var ve=S.lanc.filter(function(x){return x.id===b.dataset.id})[0];if(ve)openSheet(ve)}
  else if(a==='vverfat'){cur=b.dataset.ym;kSel=b.dataset.id;setTab('cards')}
  else if(a==='apcancel'){apmOpen[b.dataset.id]=false;renderHome()}
  else if(a==='apsave'){var ic=contaById(b.dataset.id);if(ic&&salvarAporte(ic,b.closest('[data-apm]')))renderHome()}
  else if(a==='apstop'){var ic2=contaById(b.dataset.id);dialog('Parar o aporte mensal?','Os meses pendentes ou futuros serão excluídos. Os que já foram feitos continuam.',[{t:'Parar',cls:'danger',v:true},{t:'Cancelar',cls:'ghost',v:false}],function(ok){if(ok){pararAporte(ic2);save();toast('Aporte mensal encerrado')}renderHome()})}
});
/* gerenciar contas e investimentos numa janela por cima do Início (opts.novoInv: já cria um investimento para nomear) */
/* edição de uma conta ou investimento numa janela por cima do Início (gerId = qual) */
var gerId=null,gerNovo=false,gerIni=false;
/* conta, investimento ou cartão recém-criado: só fica salvo ao tocar em Concluir; fechar de outro jeito descarta */
var rascunho=null;
function descartarRascunho(){if(!rascunho)return;var id=rascunho;rascunho=null;var i=S.contas.findIndex(function(c){return c.id===id});if(i>=0){S.contas.splice(i,1);save();reindex()}}
function novoCartao(){var nk={id:uid(),nome:'Novo cartão',tipo:'cartao',saldoIni:0};S.contas.push(nk);save();rascunho=nk.id;kEdit=nk.id;kSel=null;$('#fab').hidden=true;
  if(tab!=='cards')setTab('cards');else render();window.scrollTo(0,0);focusLast($('#view-cards'),'[data-f=knome]')}
/* conta ou investimento sem nenhum lançamento: o valor de hoje é o próprio valor inicial */
function semLanc(c){return!S.lanc.some(function(l){return l.conta===c.id||l.para===c.id})}
function renderGerir(){
  var c=contaById(gerId);if(!c){closeSheet();return}
  var inv=c.tipo==='invest',k=S.contas.indexOf(c),novo=gerNovo;
  $('#mTitle').textContent=gerNovo?(inv?'Novo investimento':'Nova conta'):(inv?'Editar investimento':'Editar conta');
  var h='<div class="ssub" data-k="'+k+'"><div class="row">'+iconBtn(c)+'<input data-f="knome" value="'+esc(c.nome)+'" maxlength="30" aria-label="Nome"><button type="button" class="x" data-act="rmconta" aria-label="Excluir">✕</button></div>';
  if(novo){
    /* criando (ou ainda sem lançamentos): um campo só, quanto tem hoje */
    h+='<div class="fbox"><label>'+(inv?'Quanto tem nele hoje':'Saldo hoje')+'<input data-f="kini" inputmode="decimal" value="'+showNum(c.saldoIni)+'" placeholder="R$ 0,00"></label></div></div>'+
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
    rascunho=null;closeSheet();renderHome();return}
  if(a==='gini'){gerIni=true;renderGerir();focusLast(mb,'[data-f=kini]');return}
  if(a==='iapl'||a==='ires'){$('#msheet').classList.remove('on');$('#acts').classList.add('on');
    if(a==='iapl')openSheet(null,'i',{para:b.dataset.id});else openSheet(null,'res',{conta:b.dataset.id});return}
  if(a==='apnew'){$('#msheet').classList.remove('on');$('#acts').classList.add('on');preRep=true;openSheet(null,'i',{para:b.dataset.id});return}
  if(a==='apver'){var al=S.lanc.filter(function(x){return x.id===b.dataset.id})[0];if(!al)return;$('#msheet').classList.remove('on');$('#acts').classList.add('on');openSheet(al);return}
  if(a==='apcancel'){apmOpen[b.dataset.id]=false;renderGerir();return}
  if(a==='apsave'){var ic=contaById(b.dataset.id);if(ic&&salvarAporte(ic,b.closest('[data-apm]'))){renderGerir();renderHome()}return}
  if(a==='apstop'){var ic2=contaById(b.dataset.id);dialog('Parar o aporte mensal?','Os meses pendentes ou futuros serão excluídos. Os que já foram feitos continuam.',[{t:'Parar',cls:'danger',v:true},{t:'Cancelar',cls:'ghost',v:false}],function(ok){if(ok){pararAporte(ic2);save();toast('Aporte mensal encerrado')}renderGerir();renderHome()});return}
  if(a==='pickc'){openPicker('conta',Number(b.closest('[data-k]').dataset.k));return}
  if(a==='rmconta'){rmConta(Number(b.closest('[data-k]').dataset.k),function(){closeSheet();renderHome()});return}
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
  /* reajuste de saldo: a diferença vira um lançamento "Ajuste de saldo" hoje (não conta como receita nem despesa) */
  if(isNaN(v)||(!aj&&v<0)){toast(aj?'Informe o saldo real da conta hoje':'Informe quanto o investimento vale hoje');return false}
  var d=Math.round((v-saldoConta(id))*100)/100;
  if(Math.abs(d)<0.005)return true;
  S.lanc.push({id:uid(),ts:Date.now(),tipo:'a',valor:d,data:todayISO(),conta:id,desc:aj?'Ajuste de saldo':d>=0?'Rendimento':'Desvalorização'});
  save();renderHome();if($('#msheet').classList.contains('on'))renderGerir();toast(aj?'Saldo ajustado em '+(d>0?'+ ':'− ')+money(Math.abs(d)):(d>=0?'Rendimento de ':'Variação de ')+money(d)+' registrado');return true;
}

/* ---------- Lançamentos (extrato) ---------- */
/* calendário de contas a pagar, como uma agenda: despesas com vencimento (recorrentes, pendentes, programadas
   ou lançadas para pagar depois) e faturas dos cartões. Receitas e gastos do dia a dia ficam só no extrato.
   Cores: amarelo = a pagar, vermelho = atrasado, verde = pago. Tocar num dia mostra o que vence nele, com Pagar e Mudar dia.
   A data é uma só: mudar pelo calendário ou pelo lançamento vale para o app todo. */
var xDia=null,xCat='all',xMove=null;
function ehConta(l){
  if(l.tipo!=='d'||l.est)return false;var co=contaById(l.conta);if(co&&co.tipo==='cartao')return false;
  return!!(l.rec||l.vc||l.pend||l.pg||l.data>todayISO());
}
function nomeL(l){var sb=subIdx[l.sub];return l.desc||(sb?sb.c.nome:'?')}
function vencDoMes(){
  var it={},add=function(d,o){(it[d]=it[d]||[]).push(o)};
  var vD=xf!=='r',vR=xf!=='d';
  S.lanc.forEach(function(l){if(l.data.slice(0,7)!==cur||(xf==='rec'&&!l.rec))return;
    if(vD&&ehConta(l))add(l.data,{l:l,d:l.data,pago:isReal(l)});
    else if(vR&&l.tipo==='r'&&!l.est)add(l.data,{l:l,d:l.data,pago:isReal(l),rc:true})});
  if(vD&&xf!=='rec')S.contas.forEach(function(c){if(c.tipo!=='cartao')return;var fy=fechaDoVenc(c,cur),tt=faturaTotal(c,fy);if(!(tt>0))return;
    var d=datasFatura(c,fy),falta=tt-pagoDe(c,fy);add(d.ve,{c:c,fy:fy,d:d.ve,v:tt,pago:falta<=0.005,falta:falta})});
  return it;
}
function calHTML(){
  var y=+cur.slice(0,4),m=+cur.slice(5,7),n=daysIn(cur),first=new Date(y,m-1,1).getDay(),hj=todayISO(),it=vencDoMes();
  var mv=xMove?S.lanc.filter(function(l){return l.id===xMove})[0]:null;if(xMove&&!mv)xMove=null;
  var h='<div class="card cal" id="calCard"><div class="ttl">'+(xf==='d'?'Contas':xf==='r'?'Receitas':xf==='rec'?'Recorrentes':'Contas e receitas')+' de '+esc(ymLabel(cur).toLowerCase())+'</div>';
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
    h+='<div class="lbl">'+dShort(xDia)+'</div>';
    if(!D.length)h+='<div class="empty">Nada neste dia.</div>';
    D.forEach(function(x){
      var sti=function(k,t){return'<span class="sti '+k+'" role="img" title="'+t+'" aria-label="'+t+'"></span>'};
      var stt=(x.pago?sti('ok',x.rc?'Recebido':'Pago'):sti('pend',x.rc?'A receber':'A pagar')),atrC=!x.pago&&x.d<hj?'<span class="st late">atrasado</span>':'';
      if(x.c)h+='<div class="vrow"><button type="button" class="t vt" data-act="vverfat" data-id="'+x.c.id+'" data-ym="'+vencYM(x.c,x.fy)+'"><div class="n">'+svgI('💳')+esc(x.c.nome)+' · '+faturaNome(x.c,x.fy)+'</div><div class="s">'+atrC+'<span class="vg"><span>'+money(x.v)+(x.pago||!(x.falta<x.v-0.005)?'':' · falta '+money(x.falta))+'</span>'+stt+'</span></div></button>'+
        (x.pago?'':'<button type="button" class="chip" data-act="vfat" data-id="'+x.c.id+'" data-fat="'+x.fy+'">Pagar</button>')+'</div>';
      else{var l=x.l;
        h+='<div class="vrow"><button type="button" class="t vt" data-act="vedit" data-id="'+l.id+'"><div class="n">'+esc(nomeL(l))+'</div><div class="s">'+atrC+'<span class="vg"><span class="'+(x.rc?'pos':'neg')+'">'+money(l.valor)+'</span>'+stt+'</span></div></button>'+
          (x.pago?'':'<button type="button" class="chip" data-act="xpagar" data-id="'+l.id+'">'+(x.rc?'Receber':'Pagar')+'</button>')+
          '<button type="button" class="chip" data-act="xmove" data-id="'+l.id+'">Mudar dia</button></div>'}
    });
  }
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
function renderList(){$('#hTitle').textContent=tituloAba();
  if(xDia&&xDia.slice(0,7)!==cur)xDia=null;
  var F=[['all','Tudo'],['d','Despesas'],['r','Receitas'],['rec','Recorrentes'],['t','Transferências']];
  if(xConta!=='all'&&!contaById(xConta))xConta='all';if(xCat!=='all'&&!catById(xCat))xCat='all';
  var h='<div class="chips scroll" style="margin-top:8px">'+F.map(function(f){return'<button class="chip'+(xf===f[0]?' on':'')+'" data-xf="'+f[0]+'">'+f[1]+'</button>'}).join('')+'</div>'+
    '<div class="grid2 xfil"><label>Conta ou cartão<select id="xConta"><option value="all">Todas</option>'+S.contas.map(function(c){return'<option value="'+c.id+'"'+(xConta===c.id?' selected':'')+' data-ic="'+esc(contaIcon(c))+'">'+esc(c.nome)+'</option>'}).join('')+'</select></label>'+
    '<label>Categoria<select id="xCat"><option value="all">Todas</option>'+[['d','Despesas'],['r','Receitas']].map(function(t){return'<optgroup label="'+t[1]+'">'+S.cats.filter(function(c){return c.tipo===t[0]}).map(function(c){return'<option value="'+c.id+'"'+(xCat===c.id?' selected':'')+' data-ic="'+esc(c.icon)+'">'+esc(c.nome)+'</option>'}).join('')+'</optgroup>'}).join('')+'</select></label></div>';
  /* tocar num dia do calendário mostra no extrato tudo o que aconteceu naquele dia (inclusive gastos avulsos) */
  /* pagamento de fatura não aparece na lista (as compras já aparecem uma a uma e ficam com ✓ quando a fatura é paga); a fatura inteira fica em Cartões. Só aparece no filtro Transferências */
  var pagFat=function(l){if(l.tipo!=='t'||xf==='t')return false;var p=contaById(l.para);return!!(p&&p.tipo==='cartao')};
  var L=S.lanc.filter(function(l){return!pagFat(l)&&(xDia?l.data===xDia:mesOrc(l)===cur)&&(xf==='all'||l.tipo===xf||(xf==='t'&&l.tipo==='a')||(xf==='rec'&&l.rec))&&(xConta==='all'||l.conta===xConta||l.para===xConta)&&(xCat==='all'||l.cat===xCat)}).sort(sortL);
  var rec=0,desp=0,recP=0,despP=0;
  S.lanc.forEach(function(l){if(mesOrc(l)!==cur||!(xf==='all'||l.tipo===xf||(xf==='rec'&&l.rec))||!(xConta==='all'||l.conta===xConta||l.para===xConta)||!(xCat==='all'||l.cat===xCat))return;var R=isReal(l);
    if(l.tipo==='r'){if(R)rec+=l.valor;else recP+=l.valor}else if(l.tipo==='d'){if(isPagoL(l))desp+=l.valor;else despP+=l.valor}});
  var filtrado=xf!=='all'||xConta!=='all'||xCat!=='all'||!!xDia,fdesc=[];
  if(xDia)fdesc.push('dia '+dShort(xDia));
  if(xf!=='all')fdesc.push(F.filter(function(f){return f[0]===xf})[0][1]);
  if(xConta!=='all')fdesc.push(contaById(xConta).nome);
  if(xCat!=='all')fdesc.push(catById(xCat).nome);
  if(filtrado)h+='<div class="hl row sp"><span>Filtro ativo: <b>'+esc(fdesc.join(' · '))+'</b></span><button type="button" class="chip" data-act="xclear">Limpar filtros</button></div>';
  /* resumo do mês com cada número nomeado (como no Mobills): o que já aconteceu, o que falta e o total */
  var colR=tcard('r','Receitas','pos',rec,recP,'recebido','a receber',true),colD=tcard('d','Despesas','neg',desp,despP,'pago','a pagar',true);
  /* no filtro Tudo, uma linha só: total de receitas − total de despesas do mês (inclui o que ainda vai entrar ou sair) */
  var bal=rec+recP-desp-despP;
  h+='<div class="card lres"><div class="bal-row'+(xf==='r'||xf==='d'?' one':'')+'">'+(xf==='r'?colR:xf==='d'?colD:colR+colD)+'</div>'+
    (xf==='all'?'<div class="row sp s btot" style="margin-top:12px"><span>Balanço previsto do mês</span><b class="'+(bal<0?'neg':'pos')+'">'+money(bal)+'</b></div>':'')+'</div>';
  h+=calHTML();
  if(!L.length)h+='<div class="card"><div class="empty">'+(filtrado?'Nenhum lançamento com esse filtro neste mês.':'Nenhum lançamento neste mês. Toque no + para lançar.')+'</div></div>';
  var groups={},order=[];
  L.forEach(function(l){if(!groups[l.data]){groups[l.data]=[];order.push(l.data)}groups[l.data].push(l)});
  order.forEach(function(d){
    var net=groups[d].reduce(function(x,l){return x+(l.tipo==='r'?l.valor:l.tipo==='d'?-l.valor:0)},0);
    h+='<div class="card"><div class="grp"><span>'+dLong(d)+'</span><b class="'+(net<0?'neg':'pos')+'">'+(net<0?'− ':net>0?'+ ':'')+money(Math.abs(net))+'</b></div>'+groups[d].map(lItem).join('')+'</div>';
  });
  $('#view-list').innerHTML=h;chipsAtivo($('#view-list'));
}
$('#view-list').addEventListener('click',function(e){
  var b=e.target.closest('[data-xf]');if(b){xf=b.dataset.xf;renderList();return}
  var ca=e.target.closest('[data-act=xmove],[data-act=xmvcancel],[data-act=xpagar],[data-act=vfat]');
  if(ca){var A=ca.dataset.act;
    if(A==='xmove'){xMove=ca.dataset.id;renderList();var cc=$('#calCard');if(cc)cc.scrollIntoView({block:'start'})}
    else if(A==='xmvcancel'){xMove=null;renderList()}
    else if(A==='vfat')openSheet(null,'t',{para:ca.dataset.id,desc:'Pagamento da fatura',fat:ca.dataset.fat});
    else{var pl=S.lanc.filter(function(x){return x.id===ca.dataset.id})[0];if(pl){delete pl.pend;if(pl.data>todayISO())pl.pg=true;if(pl.tipo==='d')pl.vc=true;save();renderList();toast(pl.tipo==='r'?'Marcado como recebido':'Marcado como pago')}}
    return}
  var dd=e.target.closest('[data-dia]');if(dd){if(xMove){moverDia(dd.dataset.dia);return}xDia=xDia===dd.dataset.dia?null:dd.dataset.dia;renderList();return}
  if(e.target.closest('[data-act=xclear]')){xf='all';xConta='all';xCat='all';xDia=null;renderList()}
  var va=e.target.closest('[data-act=vedit],[data-act=vverfat]');
  if(va){if(va.dataset.act==='vedit'){var vl=S.lanc.filter(function(x){return x.id===va.dataset.id})[0];if(vl)openSheet(vl)}else{cur=va.dataset.ym;openK[va.dataset.id]=true;setTab('cards')}return}
});
$('#view-list').addEventListener('change',function(e){if(e.target.id==='xConta'){xConta=e.target.value;renderList()}else if(e.target.id==='xCat'){xCat=e.target.value;renderList()}});

/* ---------- edição de contas e cartões (usada em Cartões e em Mais) ---------- */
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
function dialog(title,msg,btns,cb){
  $('#dlgT').textContent=title;if(msg&&msg.html)$('#dlgM').innerHTML=msg.html;else $('#dlgM').textContent=msg||'';$('#dlgM').hidden=!msg;
  $('#dlgB').innerHTML=btns.map(function(b,i){return'<button type="button" class="btn '+(b.cls||'ghost')+'" data-i="'+i+'">'+esc(b.t)+'</button>'}).join('');
  dlgCb=function(i){dlgCb=null;$('#dlg').classList.remove('on');var b=btns[i];if(cb&&b&&b.v!==undefined)cb(b.v)};
  $('#dlg').classList.add('on');syncVoltar();
}
$('#dlgB').addEventListener('click',function(e){var b=e.target.closest('[data-i]');if(b&&dlgCb)dlgCb(Number(b.dataset.i))});
$('#dlg').addEventListener('click',function(e){if(e.target.id==='dlg'&&dlgCb)dlgCb(-1)});
function ask(title,msg,okTxt,cb){dialog(title,msg,[{t:okTxt||'Confirmar',cls:'danger',v:true},{t:'Cancelar',cls:'ghost'}],function(){cb()})}
function info(title,msg){dialog(title,msg,[{t:'Entendi',cls:'primary'}])}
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
/* campo de nome cresce para mostrar o nome inteiro (até 2 linhas ou mais) */
function autoAlt(el){el.style.height='auto';el.style.height=el.scrollHeight+'px'}
function focusLast(root,sel){var ins=root.querySelectorAll(sel);ins=ins[ins.length-1];if(ins){ins.focus();ins.select()}}

/* ---------- Cartões: tudo de cartão num só lugar ---------- */
/* a aba Cartões mostra só a fatura que vence no mês escolhido no topo (como no Mobills) */
function isoAdd(d,n){var x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return x.getFullYear()+'-'+pad(x.getMonth()+1)+'-'+pad(x.getDate())}
/* o que está atrasado, vence hoje ou nos próximos 3 dias: pendentes e faturas de cartão ainda não pagas */
/* Início, "A pagar": contas e receitas pendentes e faturas de cartão não pagas que estão atrasadas ou vencem nos próximos 3 dias, cada uma com Pagar ou Receber */
function vencCard(){
  var hj=todayISO(),lim=isoAdd(hj,3),it=[];
  S.lanc.forEach(function(l){if(l.pend&&l.data<=lim)it.push({d:l.data,l:l})});
  S.contas.forEach(function(c){if(c.tipo!=='cartao')return;var m=ymNow();[fechaDoVenc(c,ymAdd(m,-1)),fechaDoVenc(c,m)].forEach(function(fy,i,arr){if(i&&fy===arr[0])return;
    var falta=faturaTotal(c,fy)-pagoDe(c,fy),ve=datasFatura(c,fy).ve;if(falta>0.005&&ve<=lim&&!pendPagFat(c,fy).length)it.push({d:ve,f:{c:c,fy:fy,v:falta}})})});
  it.sort(function(a,b){return a.d<b.d?-1:a.d>b.d?1:0});
  var h='<div class="card"><div class="ttl">A pagar · atrasados e próximos 3 dias</div>';
  if(!it.length)h+='<div class="empty" style="padding:8px 0 10px">Nada atrasado nem vencendo nos próximos 3 dias.</div>';
  it.forEach(function(x){
    /* atrasado: vermelho (urgente); vence hoje ou nos próximos dias: azul */
    var urg=' urgf';
    var tag=x.d<hj?'<span class="st late">atrasado</span> · ':x.d===hj?'<span class="st pend">vence hoje</span> · ':'<span class="st">dia '+dShort(x.d)+'</span> · ';
    if(x.f){var fc=x.f.c;h+='<div class="vrow"><button type="button" class="t vt" data-act="vcard" data-id="'+fc.id+'" aria-label="Ver fatura de '+esc(fc.nome)+'"><div class="n nf"><span class="nt">Fatura '+esc(fc.nome)+'</span></div><div class="s">'+tag.replace(/ · $/,'')+' · Cartão</div></button><div class="vr"><b>'+money(x.f.v)+'</b><button type="button" class="chip apchip'+urg+'" data-act="vfat" data-id="'+fc.id+'" data-fat="'+x.f.fy+'">Pagar</button></div></div>';return}
    var l=x.l,sb=subIdx[l.sub],rec=l.tipo==='r',nome=l.desc||(sb?sb.c.nome:l.tipo==='t'?'Transferência':'?');
    h+='<div class="vrow"><button type="button" class="t vt" data-act="vedit" data-id="'+l.id+'" aria-label="Editar '+esc(nome)+'"><div class="n nf"><span class="nt">'+esc(nome)+'</span></div><div class="s">'+tag.replace(/ · $/,'')+(sb?' · '+esc(sb.c.nome):'')+'</div></button><div class="vr"><b class="'+(rec?'pos':'')+'">'+(rec?'+ ':'')+money(l.valor)+'</b><button type="button" class="chip apchip'+urg+'" data-act="vpago" data-id="'+l.id+'">'+(rec?'Receber':'Pagar')+'</button></div></div>';
  });
  return h+'</div>';
}
/* Início, "Cartões de crédito": a fatura do mês de cada cartão (dívida, não saldo), à parte das contas a pagar.
   Mostra a que vence no mês escolhido e, no mês atual, a do mês anterior se ainda estiver em aberto */
function faturasCard(){
  var cards=S.contas.filter(function(c){return c.tipo==='cartao'});
  if(!cards.length)return '';
  {var tot=0,rows='';
    cards.forEach(function(c){
      var fys=[fechaDoVenc(c,cur)];if(cur===ymNow()){var fa0=fechaDoVenc(c,ymAdd(cur,-1));if(faturaTotal(c,fa0)-pagoDe(c,fa0)>0.005)fys.unshift(fa0)}
      fys.forEach(function(fy){var tt=faturaTotal(c,fy),falta=Math.max(0,tt-pagoDe(c,fy)),sit=situacaoFatura(c,fy);tot+=falta;
        rows+='<div class="vrow vfrow"><button type="button" class="t vt" data-act="vcard" data-id="'+c.id+'" aria-label="Ver '+faturaNome(c,fy)+' de '+esc(c.nome)+'"><div class="n nf"><span class="nt">'+svgI(contaIcon(c))+esc(c.nome)+'</span></div><div class="s">'+(fy!==fys[fys.length-1]?cap1(faturaNome(c,fy))+' · ':'')+linhaDatas(c,fy)+(falta>0&&falta<tt-0.005?' · falta pagar':'')+'</div></button>'+
          '<div class="vr"><b class="'+(sit.cls==='bad'?'bad':'')+'">'+money(falta>0?falta:tt)+'</b>'+(falta>0.005?(sitPalavra(sit)?'<span class="vst '+sitPalavra(sit)+'">'+cap1(sitPalavra(sit))+'</span>':''):tt>0?'<span class="vst paga">✓ Paga</span>':'')+'</div></div>'});
    });
    return '<div class="card"><div class="ttl">Cartões de crédito</div>'+rows+
      '<div class="row sp" style="margin-top:10px"><span class="s">Falta pagar nas faturas</span><b class="'+(tot>0?'neg':'')+'">'+money(tot)+'</b></div></div>';
  }
}
function datasFatura(c,fy){
  var vy=vencYM(c,fy),fe=fy+'-'+pad(c.fecha?fechaDia(c,fy):daysIn(fy)),ve=vy+'-'+pad(Math.min(c.vence||daysIn(vy),daysIn(vy)));
  return{fe:fe,ve:ve,ok:!!(c.fecha&&c.vence)};
}
function cardTop(c){
  var fy=fechaDoVenc(c,cur),fa=faturaPartes(c,fy),sit=situacaoFatura(c,fy),d=datasFatura(c,fy),ps=pagosFatura(c),h='';
  var tt=faturaTotal(c,fy),pg=pagoDe(c,fy),falta=Math.max(0,tt-pg),quit=tt>0&&falta<=0.005,sc=sit.cls==='bad'?'bad':'';
  var pags=pagosDe(c,fy);
  /* grade: cada informação com o nome em cima e o valor embaixo */
  var g=[];
  function cel(k,v,cls,act){g.push(act?'<button type="button" class="kc kbtn" data-act="vedit" data-id="'+act+'"><span class="k">'+k+'</span><span class="v'+(cls?' '+cls:'')+'">'+v+'</span></button>':'<div class="kc"><span class="k">'+k+'</span><span class="v'+(cls?' '+cls:'')+'">'+v+'</span></div>')}
  var st=quit?['Paga','ok']:sitPalavra(sit)?[cap1(sitPalavra(sit)),sitPalavra(sit)==='atrasada'?'bad':sitPalavra(sit)==='fechada'?'warn':'']:[tt>0?'—':'Sem compras',''];
  g.push('<div class="kc"><span class="k">Valor da fatura</span><b class="fv'+(sc?' bad':'')+'">'+money(fa.t)+'</b></div>');
  g.push('<div class="kc"><span class="k">Situação</span><div class="ksit"><span class="v '+st[1]+'">'+(quit?'✓ ':'')+st[0]+'</span>'+cardAcao(c)+'</div></div>');
  if(pags.length===1&&quit){var co=contaById(pags[0].conta);cel('Paga em',dShort(pags[0].data),'',pags[0].id);cel('Paga com',co?esc(co.nome):'—','',pags[0].id)}
  else if(pg>0.005&&!quit){cel('Já pago',money(pg));cel('Falta pagar',money(falta),sc)}
  cel('Fechamento',dShort(d.fe)+(d.ok?'':' (aprox.)'));
  cel('Vencimento',dShort(d.ve)+(d.ok?'':' (aprox.)'),sc);
  if(c.limite&&cur===ymNow()){var usado=Math.max(0,-saldoConta(c.id)),disp=c.limite-usado;cel('Limite disponível',money(disp),disp<0?'bad':'');cel('Limite total',money(c.limite))}
  h+='<div class="kgrid">'+g.join('')+'</div>';
  if(!(pags.length===1&&quit)){var pl=pagosLinha(c,fy);if(pl)h+='<div class="pagl">'+pl+'</div>'}
  var notas=[];
  if(devFatura(c,fy)>0)notas.push('inclui '+money(devFatura(c,fy))+' que já devia ao começar');
  if(notas.length)h+='<div class="s" style="margin-top:8px">'+cap1(notas.join(' · '))+'</div>';
  if(!d.ok)h+='<div class="s" style="margin-top:4px">Toque no nome do cartão para informar os dias de fechamento e vencimento.</div>';
  if(ps._sobra>0)h+='<div class="note">Você pagou '+money(ps._sobra)+' a mais do que as faturas somam. Esse valor fica como crédito no cartão. Se foi um pagamento lançado duas vezes, exclua um em Lançamentos.</div>';
  return h;
}
/* "Paga em 10/11 com Nubank conta": cada pagamento feito para esta fatura, com data e conta de origem; tocar abre o pagamento */
function pagosDe(c,fy){var vm=vencYM(c,fy);return S.lanc.filter(function(l){return l.tipo==='t'&&l.para===c.id&&!l.pend&&(l.fat?l.fat===fy:l.data.slice(0,7)===vm)}).sort(sortL)}
function pagosLinha(c,fy){
  var ps=pagosDe(c,fy);
  var tt=faturaTotal(c,fy),parcial=ps.length>1||(ps.length&&Math.abs(ps[0].valor-tt)>0.005);
  return ps.map(function(l){var co=contaById(l.conta);
    return '<button type="button" class="s linkish" data-act="vedit" data-id="'+l.id+'" style="display:block;background:none;border:0;padding:2px 0;text-align:left">'+(parcial?'Pago '+money(l.valor)+' em ':'Paga em ')+dShort(l.data)+(co?' com '+esc(co.nome):'')+'</button>'}).join('');
}
/* compras da fatura do mês (os pagamentos aparecem no topo da fatura: data, conta e valor) */
function cardMore(c){
  var fy=fechaDoVenc(c,cur),vm=vencYM(c,fy);
  var compras=S.lanc.filter(function(l){return l.tipo==='d'&&l.conta===c.id&&cicloL(c,l)===fy}).sort(sortL);
  return compras.length?compras.map(lItem).join(''):'<div class="empty">Nenhuma compra nesta fatura.</div>';
}
/* pagamentos que quitam a fatura: os feitos para ela; se ela foi quitada por crédito de outro pagamento,
   os pagamentos mais recentes até cobrir o valor pago */
/* pagamentos pendentes de uma fatura (por exemplo, depois de Reabrir) */
function pendPagFat(c,fy){var vm=vencYM(c,fy);return S.lanc.filter(function(l){return l.tipo==='t'&&l.para===c.id&&l.pend&&(l.fat?l.fat===fy:l.data.slice(0,7)===vm)})}
/* Pagar fatura: se já houver pagamento pendente dela, oferece marcar esse como pago em vez de criar outro (evita pagamento duplicado) */
function pagarFatura(cid,fy){var c=contaById(cid);if(!c)return;var pp=pendPagFat(c,fy);
  if(!pp.length){openSheet(null,'t',{para:c.id,desc:'Pagamento da fatura',fat:fy});return}
  var tot=pp.reduce(function(t,l){return t+l.valor},0);
  dialog('Já existe pagamento pendente','Esta fatura já tem '+(pp.length>1?pp.length+' pagamentos pendentes':'um pagamento pendente')+' de '+money(tot)+'. Marcar como pago?',[{t:'Marcar como pago',cls:'primary',v:'ok'},{t:'Lançar outro pagamento',cls:'ghost',v:'novo'},{t:'Cancelar',cls:'ghost',v:false}],function(v){
    if(v==='ok'){pp.forEach(function(l){delete l.pend;if(l.data>todayISO())l.pg=true});save();render();toast('Marcado como pago')}
    else if(v==='novo')openSheet(null,'t',{para:c.id,desc:'Pagamento da fatura',fat:fy})})}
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
/* dívida do cartão até hoje (sem parcelas futuras): sugestão de valor para pagar a fatura */
function devidoHoje(c){var hj=todayISO(),v=-c.saldoIni;S.lanc.forEach(function(l){if(!isReal(l))return;if(l.tipo==='d'&&l.conta===c.id)v+=l.valor;else if(l.tipo==='t'){if(l.para===c.id)v-=l.valor;if(l.conta===c.id)v+=l.valor}});return Math.round(Math.max(0,v)*100)/100}
function cardEditRow(c,i){
  return'<div class="ssub" data-k="'+i+'"><div class="row">'+iconBtn(c)+'<input data-f="knome" value="'+esc(c.nome)+'" maxlength="30" aria-label="Nome do cartão"><button type="button" class="x" data-act="rmconta" aria-label="Excluir cartão">✕</button></div>'+
    '<div class="fbox"><label>Limite<input data-f="klim" inputmode="decimal" value="'+showNum(c.limite)+'" placeholder="R$ 0,00"></label>'+
    '<label>Fecha no dia<input data-f="kfec" inputmode="numeric" value="'+(c.fecha||'')+'" placeholder="ex.: 5"></label>'+
    '<label>Vence no dia<input data-f="kven" inputmode="numeric" value="'+(c.vence||'')+'" placeholder="ex.: 12"></label></div>'+
    '<div class="fbox"><label>Já devia ao começar<input data-f="kdev" inputmode="decimal" value="'+showNum(-c.saldoIni||null)+'" placeholder="R$ 0,00"></label></div>'+
    '<div class="s kdevn">Fatura em aberto no dia em que você começou a usar o Tetto.</div></div>';
}
/* Cartões, no mesmo jeito do Orçamento: cada cartão mostra a fatura do mês e as compras dela;
   tocar no cartão abre a edição só dele (kEdit = id do cartão); "+ Novo cartão" fica sempre no fim */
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
    if(cards.length>1)h+='<div class="chips scroll" style="margin-top:4px">'+[['','Todos']].concat(cards.map(function(x){return[x[0].id,x[0].nome]})).map(function(k){return'<button type="button" class="chip'+((kSel||'')===k[0]?' on':'')+'" data-ks="'+k[0]+'">'+esc(k[1])+'</button>'}).join('')+'</div>';
    if(cards.length>1&&!kSel)h+=cardsSummary(cards.map(function(x){return x[0]}));
    if(kSel)cards=cards.filter(function(x){return x[0].id===kSel});
    cards.forEach(function(x){var c=x[0],fy=fechaDoVenc(c,cur),pg=pagoDe(c,fy),tt=faturaTotal(c,fy),quit=tt>0&&pg>=tt-0.005,n=nLancFat(c);
      h+='<div class="card"><div class="khd"><button type="button" class="row khead" data-act="kone" data-id="'+c.id+'" aria-label="Editar '+esc(c.nome)+'" style="padding:0;min-height:0"><span class="ico" style="--cc:var(--accent)">'+svgI(contaIcon(c))+'</span><span class="t"><div class="n" style="font-size:17px">'+esc(c.nome)+'</div></span></button><button type="button" class="kchev" data-act="kone" data-id="'+c.id+'" aria-label="Editar '+esc(c.nome)+'">'+CHEV+'</button></div>'+
        cardTop(c)+
        '<div class="lbl" style="margin-top:14px;padding-top:12px;border-top:1px solid var(--line)">Compras desta fatura'+(n?' ('+n+')':'')+'</div>'+cardMore(c)+'</div>';
    });
    h+='<button type="button" class="btn newg" data-act="kadd">+ Novo cartão</button>';
  }
  $('#view-cards').innerHTML=h;chipsAtivo($('#view-cards'));
}
var vk=$('#view-cards');
vk.addEventListener('click',function(e){
  var ks=e.target.closest('[data-ks]');if(ks){kSel=ks.dataset.ks||null;renderCards();return}
  var b=e.target.closest('[data-act]');if(!b)return;var a=b.dataset.act;
  if(a==='pickc'){openPicker('conta',Number(b.closest('[data-k]').dataset.k));return}
  if(a==='kbuy'){openSheet(null,'c',{conta:b.dataset.id});return}
  if(a==='vedit'){var pe=S.lanc.filter(function(x){return x.id===b.dataset.id})[0];if(pe)openSheet(pe);return}
  if(a==='kest'){openSheet(null,'est',{conta:b.dataset.id,desc:'Estorno'});return}
  if(a==='kreopen'){var rc=contaById(b.dataset.id),fy=fechaDoVenc(rc,cur),ps=pagsDaFatura(rc,fy);if(!ps.length){toast('Nenhum pagamento para desfazer');return}
    dialog('Reabrir '+faturaNome(rc,fy)+'?',ps.map(function(l){return money(l.valor)+' em '+dShort(l.data)}).join(', ')+(ps.length>1?' voltam':' volta')+' a ficar pendente. O valor volta para o saldo da conta, e você pode marcar como pago de novo em Lançamentos.',[{t:'Reabrir',cls:'danger',v:true},{t:'Cancelar',cls:'ghost',v:false}],function(ok){
      if(!ok)return;ps.forEach(function(l){l.pend=true});save();renderCards();toast('Fatura reaberta')});return}
  if(a==='kpay'){var c=contaById(b.dataset.id);pagarFatura(c.id,fechaDoVenc(c,cur));return}
  if(a==='tgk')openK[b.dataset.id]=!openK[b.dataset.id];
  else if(a==='kone'){kEdit=b.dataset.id;$('#fab').hidden=true;render();window.scrollTo(0,0);return}
  else if(a==='kdone'){rascunho=null;kEdit=false;$('#fab').hidden=false;render();window.scrollTo(0,0);return}
  else if(a==='kadd'){novoCartao();return}
  else if(a==='rmconta'){rmConta(Number(b.closest('[data-k]').dataset.k),function(){kEdit=false;$('#fab').hidden=false;render()});return}
  else return;
  renderCards();
});
vk.addEventListener('input',contaInput);

/* ---------- Orçamento: tetos, análise e edição de categorias ---------- */
function shortMoney(n){var a=Math.abs(n),s=a>=1e6?(a/1e6).toFixed(1).replace('.',',')+' mi':a>=1000?(a/1000).toFixed(a>=1e4?0:1).replace('.',',')+' mil':String(Math.round(a));return(n<0?'-':'')+s}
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
  var s='<svg viewBox="0 0 '+W+' '+H+'" class="chart" role="img" aria-label="Gráfico de barras por mês"><line x1="0" y1="'+(H-B)+'" x2="'+W+'" y2="'+(H-B)+'" stroke="#2c313c"/>';
  items.forEach(function(it,i){
    var x0=slot*i+(slot-gw)/2;
    s+='<g'+(act?' data-act="'+act+'" data-i="'+i+'" style="cursor:pointer"':'')+'><rect x="'+(slot*i)+'" y="0" width="'+slot+'" height="'+H+'" fill="transparent"/>';
    it.vals.forEach(function(x,j){var yy=y(Math.max(0,x.v));s+='<rect x="'+(x0+j*(bw+3))+'" y="'+yy+'" width="'+bw+'" height="'+Math.max(0,H-B-yy)+'" rx="4" style="fill:'+x.col+(it.hi?'':';opacity:.55')+'"/>'});
    if(it.cap)s+='<line x1="'+(x0-3)+'" x2="'+(x0+gw+3)+'" y1="'+y(it.cap)+'" y2="'+y(it.cap)+'" stroke="#eef1f6" stroke-width="2" stroke-dasharray="4 3"/>';
    if(ns===1&&(n<=6||it.hi)&&it.vals[0].v>0)s+='<text x="'+(x0+gw/2)+'" y="'+(Math.min(y(it.vals[0].v),it.cap?y(it.cap):H)-7)+'" text-anchor="middle" font-size="11" fill="#eef1f6">'+shortMoney(it.vals[0].v)+'</text>';
    s+='<text x="'+(slot*i+slot/2)+'" y="'+(H-8)+'" text-anchor="middle" font-size="11" fill="'+(it.hi?'#eef1f6':'#9aa3b2')+'">'+esc(it.lab)+'</text></g>';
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
  h+='<label class="selapp" style="margin-top:8px">Ver despesas de<select id="dScope">'+opts.replace('value="'+dSc+'"','value="'+dSc+'" selected')+'</select></label>';
  h+='<div class="chips" style="margin-top:10px"><button class="chip'+(dN===6?' on':'')+'" data-dn="6">6 meses</button><button class="chip'+(dN===12?' on':'')+'" data-dn="12">12 meses</button></div>';
  var name=scName(dSc),a=spentScope(dSc,cur,day),b=spentScope(dSc,prev,pday),m=trendMsg(name,a,b,prev,isCur,day);
  h+='<div class="card"><div class="ttl">Tendência · '+esc(ymLabel(cur))+'</div><div class="trend '+m.cls+'">'+(m.icon?'<span class="tic">'+svgI(m.icon)+'</span>':'')+'<span>'+esc(m.txt)+'</span></div>'+
    '<div class="grid2" style="margin-top:12px"><div><div class="l">'+esc(ymShort(cur))+(isCur?' (até hoje)':'')+'</div><div class="v sm">'+money(a)+'</div></div><div><div class="l">'+esc(ymShort(prev))+(isCur?' (até dia '+pday+')':'')+'</div><div class="v sm">'+money(b)+'</div></div></div></div>';
  /* não desenha teto em meses anteriores ao primeiro lançamento (antes de começar a usar o app) */
  var first=S.lanc.reduce(function(m,l){var y=l.data.slice(0,7);return!m||y<m?y:m},null)||ymNow(),items=[];
  for(var i=dN-1;i>=0;i--){var ym=ymAdd(cur,-i),v=spentScope(dSc,ym),cp=ym<first?0:capScope(dSc,ym);items.push({ym:ym,lab:MES3[+ym.slice(5,7)-1],cap:cp,hi:i===0,vals:[{v:v,col:cp>0&&v>cp?'var(--bad)':'var(--accent)'}]})}
  var sel=(dSel!=null&&items[dSel])?items[dSel]:items[items.length-1];
  h+='<div class="card"><div class="ttl">Despesas por mês'+(name==='despesas'?'':' · '+esc(name))+'</div>'+barChart(items,'dbar')+
    '<div class="row sp s"><span>'+(isK?'compras no mês em que entram no orçamento':'- - - teto do mês')+'</span><span>toque numa barra</span></div>'+
    '<div class="hl"><b>'+esc(ymLabel(sel.ym))+'</b>: '+money(sel.vals[0].v)+(sel.cap>0?' de '+money(sel.cap)+' ('+pctTxt(pct(sel.vals[0].v,sel.cap))+' do teto)':isK?'':' · sem teto definido')+'</div></div>';
  /* todos os cartões: quanto cada um mudou em relação ao mês anterior */
  if(dSc==='k:all'){
    h+='<div class="card"><div class="ttl">Cada cartão'+(isCur?' · mesmo período':'')+'</div>'+cartoes.map(function(c){var sc='k:'+c.id,x=spentScope(sc,cur,day),y=spentScope(sc,prev,pday),d=x-y;
      return simpleRow(contaIcon(c),'var(--accent)',c.nome,money(y)+' → '+money(x),Math.abs(d)<0.005?'=':(d>0?'▲ ':'▼ ')+(y>0?Math.round(Math.abs(d)/y*100)+'%':money(Math.abs(d))),d>0.005?'bad':d<-0.005?'ok':'')}).join('')+'</div>';
  }
  if(dSc==='total'){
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
  for(var j=dN-1;j>=0;j--){var ymm=ymAdd(cur,-j),ag=agg(ymm);ri.push({ym:ymm,lab:MES3[+ymm.slice(5,7)-1],hi:j===0,vals:[{v:ag.rec+ag.recP,col:'var(--ok)'},{v:ag.desp+ag.despP,col:'var(--accent)'}]})}
  h+='<div class="card"><div class="ttl">Receitas x despesas</div>'+barChart(ri,'')+'<div class="row s" style="gap:16px"><span><i class="dot" style="background:var(--ok)"></i>Receitas</span><span><i class="dot" style="background:var(--accent)"></i>Despesas</span></div></div>';
  var R=S.config.rule,rows='<div class="rrow rhd"><span class="rm"></span>'+['n','d','p'].map(function(k){return'<span class="rp">'+GN[k]+'<i>'+(k==='p'?'meta ':'limite ')+R[k]+'%</i></span>'}).join('')+'</div>';
  for(var k=0;k<Math.min(dN,6);k++){
    var y2=ymAdd(cur,-k),g=agg(y2);
    var gb=g.rec+g.recP;
    if(!(gb>0)){rows+='<div class="rrow"><span class="rm">'+esc(ymShort(y2))+'</span><span class="s">sem receitas lançadas</span></div>';continue}
    var pill=function(key){var p=Math.round((g.g[key]+g.gP[key])/gb*100),lim=R[key],c=key==='p'?(p>=lim?'ok':'acc'):(p>lim?'bad':p>=lim*0.9?'warn':'ok');return'<span class="rp '+c+'">'+p+'%</span>'};
    rows+='<div class="rrow"><span class="rm">'+esc(ymShort(y2))+'</span>'+pill('n')+pill('d')+pill('p')+'</div>';
  }
  h+='<div class="card"><div class="ttl">Regra '+R.n+'/'+R.d+'/'+R.p+' por mês</div><div class="s" style="margin:-2px 0 8px">Previsto do mês em % da receita</div>'+rows+'</div>';
  return h;
}
/* editor enxuto: cada categoria numa linha só (ícone, nome, teto e ✕), dentro do card da parte da regra */
function catEditor(c,ci){
  var s=c.subs[0],base=baseFor(s,cur);
  return'<div class="scat crow" data-c="'+ci+'" style="--cc:'+c.cor+'"><button type="button" class="ico" data-act="pick" style="--cc:'+c.cor+'" aria-label="Escolher ícone">'+svgI(c.icon)+'</button>'+
    '<textarea data-f="cnome" rows="1" maxlength="30" enterkeyhint="done" aria-label="Nome da categoria">'+esc(c.nome)+'</textarea>'+
    (c.tipo==='r'?'':'<span class="capw"><span class="cur">'+esc(curSym())+'</span><input data-f="base" class="capin" inputmode="decimal" value="'+showNum(base||null)+'" placeholder="teto" aria-label="Teto de '+esc(c.nome)+'"></span>')+
    '<button type="button" class="x" data-act="rmcat" aria-label="Excluir '+esc(c.nome)+'">✕</button></div>';
}
/* ---------- 50/30/20: planejado x realizado e o que compõe cada parte ---------- */
var openRg={},GCOR={n:'#60a5fa',d:'#f472b6',p:'#34d399'},GICO={n:'🏠',d:'🎉',p:'📈'};
/* Orçamento numa aba só, organizado pela regra: cada parte (limite, planejado, gasto) com as suas categorias;
   tocar numa categoria abre os lançamentos dela no mês, mover de parte e editar */
var bGrp='all';
/* uma categoria em duas colunas, como no Início: à esquerda o nome e o teto; à direita o valor e quanto resta (ou passou).
   Barra fina e cinza embaixo; amarela a partir de 90% do teto e vermelha só quando passa. Receitas: barra sempre neutra. Tocar abre a edição */
/* ---------- Recorrentes: o que se repete todo mês (aluguel, internet, salário, aporte), num lugar só ---------- */
function recRow(r){
  var x=subIdx[r.sub],co=contaById(r.conta),pa=contaById(r.para),ico=r.tipo==='t'?(isInv(r.para)?'📈':'⇄'):x?x.c.icon:'•',cor=r.tipo==='t'?'#9aa3b2':x?x.c.cor:'#888888',
    nome=r.desc||(r.tipo==='t'?'Transferência':x?x.c.nome:'?'),open=!!openRec[r.id],
    info=(r.tipo==='r'?'+ ':'')+money(r.valor)+' · dia '+r.dia+' · '+(co?co.nome:'?')+(r.tipo==='t'&&pa?' → '+pa.nome:'')+(x&&r.tipo!=='t'&&x.c.nome!==nome?' · '+x.c.nome:'')+(r.fim?' · até '+ymShort(r.fim):'');
  var h='<div class="krow'+(open?' open':'')+'" data-rec="'+r.id+'"><button type="button" class="khead" data-act="rtg"><span class="ico" style="--cc:'+cor+'">'+svgI(ico)+'</span><span class="t"><div class="n">'+esc(nome)+'</div><div class="s">'+esc(info)+'</div></span>'+CHEV+'</button>';
  if(open){
    var tipos=r.tipo==='r'?['conta','carteira']:r.tipo==='d'?['conta','carteira','cartao']:['conta','carteira'];
    h+='<div class="grid2"><label>Valor<input data-f="rv" inputmode="decimal" value="'+showNum(r.valor)+'"></label><label>Dia do mês<input data-f="rd" inputmode="numeric" value="'+r.dia+'"></label></div>'+
      '<label>'+(r.tipo==='r'?'Recebido em':r.tipo==='t'?'Da conta':'Pago com')+'<select data-f="rc">'+contaOptsT(tipos,r.conta)+'</select></label>';
    if(r.tipo==='t')h+='<label>Para<select data-f="rp">'+contaOptsT(['conta','carteira','cartao','invest'],r.para)+'</select></label>';
    else h+='<label>Categoria<select data-f="rs">'+S.cats.filter(function(c){return c.tipo===r.tipo}).map(function(c){return'<option value="'+c.subs[0].id+'"'+(c.id===r.cat?' selected':'')+' data-ic="'+esc(c.icon)+'">'+esc(c.nome)+'</option>'}).join('')+'</select></label>';
    h+='<label>Descrição<input data-f="rde" maxlength="60" value="'+esc(r.desc||'')+'" placeholder="ex.: aluguel, Netflix"></label>'+
      '<div class="note">As mudanças valem para os meses pendentes ou que ainda não chegaram. O que já foi pago não muda.</div>'+
      '<div class="grid2" style="margin-top:10px"><button type="button" class="btn primary sm" data-act="rsave">Salvar</button><button type="button" class="btn danger sm" data-act="rend">Encerrar</button></div>';
  }
  return h+'</div>';
}
/* segue o filtro do Orçamento: Receitas mostra as receitas; cada parte da regra, as despesas das categorias dela */
function recsCard(){
  var hj=ymNow(),L=S.recs.filter(function(r){
    if(r.fim&&r.fim<=hj)return false;
    if(bGrp==='all')return true;if(bGrp==='r')return r.tipo==='r';
    if(r.tipo==='t')return bGrp==='p'&&isInv(r.para);
    if(r.tipo!=='d')return false;var c=catById(r.cat);return!!c&&(c.grupo||'d')===bGrp});
  L.sort(function(a,b){var o={r:0,d:1,t:2};return o[a.tipo]-o[b.tipo]||a.dia-b.dia});
  var h='<div class="card" id="recsCard"><div class="ttl">Recorrentes'+(bGrp!=='all'?' · '+BGN[bGrp]:'')+'</div>'+
    '<div class="note" style="margin-top:0">O que se repete todo mês (aluguel, internet, salário). Cada mês aparece como pendente até você marcar como pago. Toque para mudar valor, dia, conta ou categoria.</div>';
  h+=L.length?L.map(recRow).join(''):'<div class="empty">Nenhum recorrente'+(bGrp!=='all'?' aqui':'')+'.</div>';
  return h+'<button type="button" class="btn newg" data-act="rnew">+ Novo recorrente</button></div>';
}
/* balões de filtro do Orçamento: os mesmos na visão e no editor (o filtro escolhido vale para os dois) */
var BGN={all:'Tudo',r:'Receitas',n:'Necessidades',d:'Desejos',p:'Poupança'};
function filtrosOrc(){return'<div class="chips scroll" style="margin-top:4px">'+['all','n','d','p'].map(function(k){return'<button type="button" class="chip'+(bGrp===k?' on':'')+'" data-bg="'+k+'">'+BGN[k]+'</button>'}).join('')+'</div>'}
/* Orçamento = planejar: cada faixa da regra com o limite, a soma dos tetos (quanto resta para distribuir ou quanto passa)
   e as categorias com o teto. O acompanhamento (previsto, pago, a pagar) fica no Início. */
function orcHTML(){
  if(bGrp==='r')bGrp='all';/* receitas saíram do Orçamento: lançam-se pelo + e se repetem pela edição do lançamento */
  var a=agg(cur),R=S.config.rule,rec=a.rec+a.recP,h='',dc=S.cats.filter(function(c){return c.tipo==='d'});
  h+=filtrosOrc();
  h+='<div class="note rnote">'+(rec>0?'Receita do mês '+money(rec)+' · ':'')+'valores valem a partir de '+esc(ymLabel(cur).toLowerCase())+'</div>';
  if(!(rec>0))h+='<div class="note">Lance a receita do mês para ver o limite de cada faixa.</div>';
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
  var h='';
  var one=bOne?catById(bOne):null;if(bOne&&!one)bOne=null;if(!one)bEdit=false;
  if(one){
    var oi=S.cats.indexOf(one);
    if(one.tipo!=='r')h+='<div class="note" style="margin:14px 4px 0">Tetos a partir de <b>'+esc(ymLabel(cur))+'</b>. Toque no ícone para trocar.</div>';
    h+='<div class="card">'+catEditor(one,oi)+
      (one.tipo==='d'?'<div class="lbl">Parte da regra</div><div class="seg segg">'+['n','d','p'].map(function(k){return'<button type="button" class="'+(k===(one.grupo||'d')?'on':'')+'" data-act="mvg" data-id="'+one.id+'" data-g="'+k+'">'+GN[k]+'</button>'}).join('')+'</div>':'')+'</div>';
    h+='<button type="button" class="btn primary" data-act="bedit">Concluir</button>';
  }else{
    h+='<div class="seg">'+[['tetos','Tetos'],['analise','Análise']].map(function(v){return'<button type="button" data-bv="'+v[0]+'" class="'+(bView===v[0]?'on':'')+'">'+v[1]+'</button>'}).join('')+'</div>';
    h+=bView==='tetos'?orcHTML():dashHTML();
  }
  $('#view-budget').innerHTML=h;chipsAtivo($('#view-budget'));$('#view-budget').querySelectorAll('textarea').forEach(autoAlt);
}
/* trava da regra no planejamento: se os tetos de Necessidades ou Desejos passam do limite, oferece ajustar este teto */
function checarTetoRegra(c,s,campo){
  var g=c.grupo||'d';if(g!=='n'&&g!=='d')return;var P=planoRegra(g,cur);if(P.lim==null||P.plan<=P.lim+0.005)return;
  var exc=P.plan-P.lim,atual=capFor(s,cur),novo=Math.max(0,Math.round((atual-exc)*100)/100);
  dialog('Os tetos de '+GN[g]+' passam do limite','Soma dos tetos em '+ymShort(cur)+': '+money(P.plan)+'. O limite da regra é '+money(P.lim)+' ('+S.config.rule[g]+'% da receita do mês), '+money(exc)+' a menos.'+(novo<atual?' Dá para ajustar '+s.nome+' para '+money(novo)+'.':''),
    (novo<atual?[{t:'Ajustar para '+money(novo),cls:'primary',v:true}]:[]).concat([{t:'Manter assim',cls:'ghost',v:false}]),function(ok){
      if(!ok)return;
      if(campo==='ov'&&s.modo!=='fixo')s.mes[cur]=novo;else setBase(s,cur,novo);
      if(fixoRec(s))syncFixo(s);save();renderBudget();toast(s.nome+' ajustado para '+money(novo));
    });
}
function updCatBox(box,c){
  var tt=box.querySelector('[data-total]');if(tt)tt.innerHTML='Teto da categoria em '+ymShort(cur)+': <b>'+money(catCap(c,cur))+'</b>';
  box.querySelectorAll('.ssub').forEach(function(sb){var s=c.subs[Number(sb.dataset.s)],hi=sb.querySelector('[data-hint]');if(s&&hi)hi.textContent=s.diario?money(dailyCap(s,cur)):''});
}
var vb=$('#view-budget');
vb.addEventListener('input',function(e){
  var t=e.target,v,box=t.closest('.scat');if(!box)return;
  var c=S.cats[Number(box.dataset.c)],sb=t.closest('.ssub'),s=sb?c.subs[Number(sb.dataset.s)]:c.subs[0],f=t.dataset.f;
  if(t.tagName==='TEXTAREA'){if(/\n/.test(t.value))t.value=t.value.replace(/\s*\n\s*/g,' ');autoAlt(t)}
  if(f==='cnome'){c.nome=t.value.trim()||'Categoria'}
  else if(f==='snome'&&s){s.nome=t.value.trim()||'Subcategoria'}
  else if(f==='base'&&s){v=parseNum(t.value);setBase(s,cur,isNaN(v)||v<0?0:v)}
  else if(f==='ov'&&s){v=parseNum(t.value);if(t.value.trim()===''||isNaN(v))delete s.mes[cur];else s.mes[cur]=Math.max(0,v)}
  else return;
  save();updCatBox(box,c);
});
/* nomes em campo de várias linhas: Enter só confirma (não quebra linha) */
vb.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.tagName==='TEXTAREA'){e.preventDefault();e.target.blur()}});
vb.addEventListener('change',function(e){
  var t=e.target;
  if(t.id==='dScope'){dSc=t.value;dSel=null;renderBudget();return}
  var box=t.closest('.scat');if(!box)return;var c=S.cats[Number(box.dataset.c)],sb=t.closest('.ssub'),s=sb?c.subs[Number(sb.dataset.s)]:c.subs[0];
  if(t.dataset.f==='grupo'){c.grupo=t.value;save()}
  else if(t.dataset.f==='diario'&&s){s.diario=t.checked;save();updCatBox(box,c)}
  /* trava da regra no planejamento */
  if(t.dataset.f==='base'&&s&&c.tipo==='d'){var gC=c.grupo||'d',PC=planoRegra(gC,cur);if(gC!=='p'&&PC.lim!=null&&PC.plan>PC.lim+0.005)renderBudget()}
});
vb.addEventListener('click',function(e){
  var v=e.target.closest('[data-bv]');if(v){bView=v.dataset.bv;render();return}
  var bg=e.target.closest('[data-bg]');if(bg){bGrp=bg.dataset.bg;renderBudget();if(bEdit)window.scrollTo(0,0);return}
  var dn=e.target.closest('[data-dn]');if(dn){dN=Number(dn.dataset.dn);dSel=null;renderBudget();return}
  var g=e.target.closest('[data-act=dbar]');if(g){dSel=Number(g.dataset.i);renderBudget();return}
  var b=e.target.closest('[data-act]');if(!b)return;
  var a=b.dataset.act,box=b.closest('.scat'),ci=box?Number(box.dataset.c):-1,c=box?S.cats[ci]:null,sb=b.closest('.ssub'),si=sb?Number(sb.dataset.s):-1,n;
  if(a==='rtg'){var rid0=b.closest('[data-rec]').dataset.rec;openRec[rid0]=!openRec[rid0];renderBudget();return}
  if(a==='rsave'){salvarRec(b.closest('[data-rec]'));return}
  if(a==='rnew'){preRep=true;$('#actsTitle').textContent='Novo recorrente: o que se repete?';$('#acts').classList.add('on');$('#backdrop').classList.add('on');history.pushState({sheet:1},'');return}
  if(a==='rend'){
    var rid=b.closest('[data-rec]').dataset.rec,rr=S.recs.filter(function(x){return x.id===rid})[0],hj=todayISO();if(!rr)return;
    ask('Encerrar este recorrente?','Os meses pendentes ou que ainda não chegaram serão excluídos. O que já foi pago continua.','Encerrar',function(){
      S.lanc=S.lanc.filter(function(l){return!(l.rec===rr.id&&(l.pend||(l.data>hj&&!l.pg)))});
      var rest=S.lanc.filter(function(l){return l.rec===rr.id}).map(function(l){return l.data.slice(0,7)}).sort();
      rr.fim=rest.length?rest[rest.length-1]:ymAdd(rr.inicio,-1);
      save();renderBudget();toast('Recorrente encerrado')});return;
  }
  if(a==='bedit'){bEdit=!bEdit;bOne=null;$('#fab').hidden=bEdit;render();window.scrollTo(0,0);return}
  /* tocar numa categoria abre e fecha os lançamentos dela; o botão de dentro abre a edição só dela */
  if(a==='tgc'){openCats[b.dataset.id]=!openCats[b.dataset.id];renderBudget();return}
  if(a==='rg'){openRg[b.dataset.id]=!openRg[b.dataset.id];renderBudget();return}
  if(a==='addcatr'){var nr=mkCat('r','Nova categoria','🏷️',COLORS[S.cats.length%COLORS.length],null,[mkSub('Geral','teto')]);nr.subs[0].hist=[{from:cur,v:0}];
    S.cats.push(nr);reindex();save();bOne=nr.id;bEdit=true;$('#fab').hidden=true;render();window.scrollTo(0,0);focusLast(vb.querySelector('.scat'),'[data-f=cnome]');return}
  if(a==='e1'){var ec=catById(b.dataset.id);if(ec)catForm(ec,{orc:true});return}
  if(a==='mvg'){var mc=catById(b.dataset.id);if(mc&&mc.grupo!==b.dataset.g){mc.grupo=b.dataset.g;save();renderBudget();toast(mc.nome+' agora está em '+GN[mc.grupo])}return}
  if(a==='pick'){openPicker('cat',ci);return}
  if(a==='rmcat'){
    if(S.cats.filter(function(x){return x.tipo===c.tipo}).length<=1){info('Não dá para excluir','É preciso ter pelo menos uma categoria de '+(c.tipo==='d'?'despesa':'receita')+'.');return}
    n=S.lanc.filter(function(l){return l.cat===c.id}).length;
    ask('Excluir "'+c.nome+'"?','A categoria será apagada.'+(n?' Os '+n+' lançamentos dela também.':''),'Excluir',function(){
      S.cats.splice(S.cats.indexOf(c),1);S.lanc=S.lanc.filter(function(l){return l.cat!==c.id});S.recs=S.recs.filter(function(r){return r.cat!==c.id});reindex();save();bOne=null;bEdit=false;$('#fab').hidden=false;render();window.scrollTo(0,0);toast('Categoria excluída')});return;
  }
  if(a==='addcat'&&b.dataset.t==='d'){catForm(null,{tipo:'d',orc:true,g:b.dataset.g||'n'});return}
  if(a==='addcat'){var t=b.dataset.t,nc=mkCat(t,'Nova categoria','🏷️',COLORS[S.cats.length%COLORS.length],t==='d'?(b.dataset.g||'d'):null,[mkSub('Geral','teto')]);nc.subs[0].hist=[{from:cur,v:0}];
    S.cats.push(nc);reindex();save();bOne=nc.id;bEdit=true;$('#fab').hidden=true;render();window.scrollTo(0,0);focusLast(vb.querySelector('.scat'),'[data-f=cnome]');return}
});

/* ---------- Fixos: subcategoria Fixa = mesmo valor todo mês, lançado sozinho como pendente ---------- */
function fixoRec(s){return S.recs.filter(function(r){return r.sub===s.id&&!r.fim})[0]}
function fixoContas(tipo){return tipo==='r'?['conta','carteira']:['conta','carteira','cartao']}
/* começa a lançar todo mês (a partir do mês na tela, sem repetir um mês que já tem lançamento dessa subcategoria) */
function ligarFixo(c,s){
  if(fixoRec(s))return true;var v=capFor(s,cur);if(!(v>0))return false;
  var ok=fixoContas(c.tipo),cs=contaById(s.cta),conta=(cs&&ok.indexOf(cs.tipo)>=0)?cs.id:(S.contas.filter(function(x){return x.tipo==='conta'||x.tipo==='carteira'})[0]||{}).id,ini=cur;
  S.lanc.forEach(function(l){if(l.sub===s.id&&l.rec){var y=ymAdd(l.data.slice(0,7),1);if(y>ini)ini=y}});
  if(S.lanc.some(function(l){return l.sub===s.id&&l.data.slice(0,7)===ini}))ini=ymAdd(ini,1);
  S.recs.push({id:uid(),tipo:c.tipo,valor:v,dia:s.dia||10,conta:conta,desc:s.nome,inicio:ini,fim:null,skip:{},cat:c.id,sub:s.id,auto:true,pend:true});
  ensureRecs();return true;
}
/* para de lançar: tira os meses pendentes ou futuros; o que já foi pago fica */
function desligarFixo(s){
  var r=fixoRec(s);if(!r)return;var hj=todayISO();
  S.lanc=S.lanc.filter(function(l){return!(l.rec===r.id&&(l.pend||(l.data>hj&&!l.pg)))});
  var rest=S.lanc.filter(function(l){return l.rec===r.id}).map(function(l){return l.data.slice(0,7)}).sort();
  r.fim=rest.length?rest[rest.length-1]:ymAdd(r.inicio,-1);
}
/* valor (de cada mês), dia, conta e nome acompanham a subcategoria nos meses pendentes ou futuros */
function syncFixo(s){
  var r=fixoRec(s);if(!r)return 0;var hj=todayISO(),card=(contaById(r.conta)||{}).tipo==='cartao',n=0;
  r.valor=capFor(s,ymNow());r.desc=s.nome;if(card)delete r.pend;else r.pend=true;
  S.lanc.forEach(function(l){
    if(l.rec!==r.id||!(l.pend||(l.data>hj&&!l.pg)))return;var ym=l.data.slice(0,7);
    if(!l.man)l.valor=capFor(s,ym);l.conta=r.conta;l.desc=s.nome;l.data=ym+'-'+pad(Math.min(r.dia,daysIn(ym)));
    if(card)delete l.pend;n++;
  });
  return n;
}
/* recorrências antigas ligadas a subcategoria viram subcategorias Fixas;
   Fixo antigo que era só teto (sem lançar) vira Variável com o mesmo teto */
function migrarFixos(){
  var ch=0,hj=ymNow();
  if(S.config.m7)return 0;
  S.recs.forEach(function(r){if(r.fim||!r.sub||r.tipo==='t'||r.auto)return;var x=subIdx[r.sub];if(!x)return;
    r.auto=true;x.s.modo='fixo';if(Math.abs(capFor(x.s,hj)-r.valor)>0.005)setBase(x.s,r.inicio<hj?r.inicio:hj,r.valor);ch++});
  if(!S.config.m3){S.cats.forEach(function(c){c.subs.forEach(function(s){if(s.modo==='variavel'&&!fixoRec(s)){s.modo='teto';ch++}})});S.config.m3=true;ch++}
  S.cats.forEach(function(c){c.subs.forEach(function(s){if(s.modo==='fixo'&&capFor(s,hj)>0&&!fixoRec(s)){s.modo='teto';ch++}})});
  /* simplificação: Variável vira recorrente (se lançava) ou só teto; o valor de um mês agora se muda no próprio lançamento */
  if(!S.config.m4){S.cats.forEach(function(c){c.subs.forEach(function(s){if(s.modo==='variavel')s.modo=fixoRec(s)?'fixo':'teto';s.diario=false})});S.config.m4=true;ch++}
  /* recorrente sem valor e sem lançamentos (padrões de fábrica) começa desmarcado */
  if(!S.config.m6){S.cats.forEach(function(c){c.subs.forEach(function(s){s.modo=fixoRec(s)?'fixo':'teto'})});S.config.m6=true;ch++}
  if(!S.config.m5){S.cats.forEach(function(c){c.subs.forEach(function(s){if(s.modo==='fixo'&&!fixoRec(s)&&!(capFor(s,hj)>0))s.modo='teto'})});S.config.m5=true;ch++}
  unirSubs();S.config.m7=true;reindex();ch++;
  return ch;
}
/* etapa 2 (2026-11-30): fim das subcategorias. Em cada categoria:
   - o teto passa a ser a soma dos tetos das subcategorias (mês a mês);
   - lançamento sem descrição ganha o nome da subcategoria antiga (para nada se perder);
   - subcategoria Recorrente vira um recorrente comum da categoria, com o mesmo valor, dia e conta */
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
/* aporte mensal: transferência que se repete, cadastrada no próprio investimento */
function aporteRec(c){return S.recs.filter(function(r){return r.tipo==='t'&&r.para===c.id&&!r.fim})[0]}
var apmOpen={};
/* aportes programados para este investimento: recorrências de "Investir" ainda ativas.
   Criar e mudar é pelo + → Investir → Repetir (o mesmo caminho de qualquer recorrência) */
function aportesAtivos(c){var hj=ymNow();return S.recs.filter(function(r){return r.tipo==='t'&&r.para===c.id&&(!r.fim||r.fim>=hj)})}
function aporteLanc(r){var hj=todayISO(),ls=S.lanc.filter(function(l){return l.rec===r.id}).sort(function(a,b){return a.data<b.data?-1:1});
  return ls.filter(function(l){return l.pend||l.data>=hj})[0]||ls[ls.length-1]||null}
function aporteHTML(c){
  var rs=aportesAtivos(c),h='<div class="lbl">Aporte mensal</div>';
  rs.forEach(function(r){var co=contaById(r.conta),l=aporteLanc(r),p=l?recPos(l):null;
    h+='<button type="button" class="vrow" data-act="apver" data-id="'+(l?l.id:'')+'" style="width:100%;background:none;border:0;color:inherit;text-align:left;padding:6px 0"><span class="t"><div class="n">'+money(r.valor)+' todo dia '+r.dia+'</div><div class="s">de '+esc(co?co.nome:'?')+' · '+(r.fim?'até '+ymShort(r.fim)+(p?' · ↻ '+p.k+'/'+p.n:''):'sem data para acabar')+'</div></span></button>'});
  if(!rs.length)h+='<div class="s" style="margin:2px 0 8px">Nenhum aporte programado.</div>';
  h+='<button type="button" class="btn newg sm" data-act="apnew" data-id="'+c.id+'">+ Programar aporte mensal</button>';
  if(rs.length)h+='<div class="note">Para mudar ou parar, toque no aporte: ele abre o lançamento do mês, e ao salvar ou excluir o app pergunta se vale também para os próximos.</div>';
  return h;
}
function salvarAporte(c,box){
  var v=parseNum(box.querySelector('[data-f=apv]').value),d=parseInt(box.querySelector('[data-f=apd]').value,10),co=box.querySelector('[data-f=apc]').value;
  if(!(v>0)){toast('Informe o valor do aporte');return false}
  if(!(d>=1&&d<=31)){toast('O dia deve ser de 1 a 31');return false}
  v=Math.round(v*100)/100;var r=aporteRec(c),hj=todayISO();
  if(!r){S.recs.push({id:uid(),tipo:'t',valor:v,dia:d,conta:co,para:c.id,desc:'Aporte em '+c.nome,inicio:ymNow(),fim:null,skip:{},pend:true});ensureRecs();toast('Aporte mensal programado')}
  else{r.valor=v;r.dia=d;r.conta=co;S.lanc.forEach(function(l){if(l.rec!==r.id||!(l.pend||(l.data>hj&&!l.pg)))return;var ym=l.data.slice(0,7);l.valor=v;l.conta=co;l.data=ym+'-'+pad(Math.min(d,daysIn(ym)))});toast('Aporte mensal atualizado')}
  apmOpen[c.id]=false;save();return true;
}
function pararAporte(c){
  var r=aporteRec(c),hj=todayISO();if(!r)return;
  S.lanc=S.lanc.filter(function(l){return!(l.rec===r.id&&(l.pend||(l.data>hj&&!l.pg)))});
  var rest=S.lanc.filter(function(l){return l.rec===r.id}).map(function(l){return l.data.slice(0,7)}).sort();
  r.fim=rest.length?rest[rest.length-1]:ymAdd(r.inicio,-1);
}

/* ---------- Mais: contas, investimentos, recorrentes e ajustes ---------- */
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
  /* igual à conta: a janela só cuida do próprio investimento. Aplicar (e aporte mensal) é pelo + → Investir */
  return'<div class="s" style="margin-top:4px">Aplicado '+money(apl)+' · rendimento <span class="'+(rend<0?'neg':'pos')+'">'+(rend>0?'+ ':'')+money(rend)+'</span>'+(pr!=null?' ('+(pr>0?'+':'')+pr.toFixed(1).replace('.',',')+'%)':'')+'</div>'+
    '<form class="upd fbox" data-id="'+c.id+'" autocomplete="off"><label>Valor no banco hoje<input inputmode="decimal" placeholder="Digitar valor" aria-label="Valor no banco hoje"></label><div class="s updprev">'+REND_DICA+'</div></form>'+
    '<button type="button" class="btn ghost sm" data-act="ires" data-id="'+c.id+'" style="margin-top:14px">Resgatar</button>';
}
function moreEditRow(c,i){
  return'<div class="ssub" data-k="'+i+'"><div class="row">'+iconBtn(c)+'<input data-f="knome" value="'+esc(c.nome)+'" maxlength="30" aria-label="Nome"><button type="button" class="x" data-act="rmconta" aria-label="Excluir">✕</button></div>'+
    '<label>'+(c.tipo==='invest'?'Valor ao começar':'Saldo ao começar')+'<input data-f="kini" inputmode="decimal" value="'+showNum(c.saldoIni)+'" placeholder="0"></label>'+
    (c.tipo!=='invest'?'<form class="upd row" data-id="'+c.id+'" data-kind="ajuste" style="margin-top:8px" autocomplete="off"><input inputmode="decimal" placeholder="Saldo real hoje ('+money(saldoConta(c.id))+' no app)" aria-label="Saldo real de '+esc(c.nome)+' hoje" style="margin:0"><button type="submit" class="chip" style="flex:0 0 auto">Ajustar saldo</button></form>':'')+'</div>';
}
function updRule(){var R=S.config.rule,t=R.n+R.d+R.p,el=$('#ruleSum'),tt=$('#ruleTtl');if(tt)tt.textContent='Regra '+R.n+'/'+R.d+'/'+R.p;if(el)el.innerHTML='Total: <b class="'+(t===100?'ok':'warn')+'">'+t+'%</b>'+(t===100?'':' · o ideal é somar 100%')}
function renderMore(){
  var h='',contas=[],invs=[],tc=0,ti=0;
  S.contas.forEach(function(c,i){if(c.tipo==='conta'||c.tipo==='carteira')contas.push([c,i]);else if(c.tipo==='invest')invs.push([c,i])});
  /* contas e investimentos são gerenciados no Início; cartões em Cartões; categorias no Orçamento */
  var R=S.config.rule;
  h+='<div class="sec">Ajustes</div><div class="card"><div class="ttl" id="ruleTtl">Regra '+R.n+'/'+R.d+'/'+R.p+'</div><div class="note" style="margin:0 0 4px">Quanto da receita do mês cada grupo pode usar. A regra clássica é 50/30/20; ajuste como preferir.</div><div class="grid3">'+
    ['n','d','p'].map(function(g){return'<label>'+GN[g]+' %<input data-r="'+g+'" inputmode="numeric" value="'+R[g]+'"></label>'}).join('')+'</div><div class="sum" id="ruleSum"></div></div>';
  h+='<div class="card"><div class="ttl">Moeda</div><label class="selapp"><span hidden>Moeda</span><select id="sCur">'+CURRENCIES.map(function(x){return'<option'+(x===S.config.currency?' selected':'')+'>'+x+'</option>'}).join('')+'</select></label></div>';
  h+='<div class="card"><div class="ttl">Backup e exportação</div><div class="note" style="margin-top:0">Tudo fica salvo só neste aparelho, sem login e sem internet. Faça um backup de vez em quando.'+(S.config.lastBackup?' Último backup: '+dShort(S.config.lastBackup)+'.':'')+'</div>'+
    '<button type="button" class="btn primary" data-act="shbk">Compartilhar backup</button><div class="note" style="margin:-2px 0 8px">Envia o arquivo para onde você escolher (WhatsApp, e-mail, Google Drive...), fora do aparelho.</div><button type="button" class="btn ghost" data-act="exp">Salvar backup no aparelho (.json)</button><button type="button" class="btn ghost" data-act="imp">Importar backup</button>'+
    '<button type="button" class="btn ghost" data-act="csv">Exportar planilha (.csv)</button><button type="button" class="btn danger" data-act="rst">Apagar todos os dados</button></div>';
  $('#view-more').innerHTML=h;updRule();
}
/* aplica a edição de uma recorrência no modelo e nos meses pendentes ou futuros */
function salvarRec(row){
  var r=S.recs.filter(function(x){return x.id===row.dataset.rec})[0];if(!r)return;
  var g=function(f){var el=row.querySelector('[data-f='+f+']');return el?el.value:null};
  var v=parseNum(g('rv')),d=parseInt(g('rd'),10);
  if(!(v>0)){toast('Informe um valor maior que zero');return}
  if(!(d>=1&&d<=31)){toast('O dia deve ser de 1 a 31');return}
  if(r.tipo==='t'&&g('rp')===g('rc')){toast('Escolha contas diferentes');return}
  var diaMud=d!==r.dia;r.valor=Math.round(v*100)/100;r.dia=d;r.conta=g('rc');r.desc=(g('rde')||'').trim().slice(0,60);
  if(r.tipo==='t')r.para=g('rp');else{var x=subIdx[g('rs')];if(x){r.sub=x.s.id;r.cat=x.c.id}}
  var card=(contaById(r.conta)||{}).tipo==='cartao';if(card)delete r.pend;else r.pend=true;
  var hj=todayISO(),n=0;
  S.lanc.forEach(function(l){
    if(l.rec!==r.id||!(l.pend||(l.data>hj&&!l.pg)))return;
    var ym=l.data.slice(0,7);l.valor=r.valor;l.conta=r.conta;l.desc=r.desc;if(diaMud)l.data=ym+'-'+pad(Math.min(r.dia,daysIn(ym)));
    if(r.tipo==='t')l.para=r.para;else{l.cat=r.cat;l.sub=r.sub}
    if(card)delete l.pend;n++;
  });
  save();openRec[r.id]=false;render();toast('Recorrente atualizado em '+n+(n===1?' mês':' meses'));
}
var vm=$('#view-more');
vm.addEventListener('click',function(e){
  var b=e.target.closest('[data-act]');if(!b)return;var a=b.dataset.act;
  if(a==='pickc'){openPicker('conta',Number(b.closest('[data-k]').dataset.k));return}
  if(a==='iapl'){openSheet(null,'i',{para:b.dataset.id});return}
  if(a==='ires'){openSheet(null,'res',{conta:b.dataset.id});return}
  if(a==='exp'){fazerBackup();renderMore();return}
  if(a==='shbk'){compartilharBackup();return}
  if(a==='csv'){download('tetto-lancamentos-'+todayISO()+'.csv',toCSV(),'text/csv;charset=utf-8');toast('Planilha salva em Downloads');return}
  if(a==='imp'){$('#fileIn').click();return}
  if(a==='rst'){ask('Apagar todos os dados?','Todos os lançamentos, contas, cartões e categorias deste aparelho serão apagados. Isso não pode ser desfeito. Se quiser guardar, exporte um backup antes.','Apagar tudo',function(){
    S=defaults();reindex();save();cur=ymNow();render();toast('Dados apagados')});return}
  if(a==='rtg'){var id=b.closest('[data-rec]').dataset.rec;openRec[id]=!openRec[id];renderMore();return}
  if(a==='rnew'){preRep=true;$('#actsTitle').textContent='Nova recorrência: o que se repete?';$('#acts').classList.add('on');$('#backdrop').classList.add('on');history.pushState({sheet:1},'');return}
  if(a==='rsave'){salvarRec(b.closest('[data-rec]'));return}
  if(a==='fxcat'){bOne=b.dataset.id;bEdit=true;setTab('budget');return}
  if(a==='fxinv'){setTab('home');abrirGerir({id:b.dataset.id});return}
  if(a==='rend'){
    var rid=b.closest('[data-rec]').dataset.rec,rr=S.recs.filter(function(x){return x.id===rid})[0],hj=todayISO();if(!rr)return;
    ask('Encerrar esta repetição?','Os lançamentos programados (de amanhã em diante) serão excluídos. Os que já aconteceram continuam.','Encerrar',function(){
      S.lanc=S.lanc.filter(function(l){return!(l.rec===rr.id&&l.data>hj)});
      rr.fim=S.lanc.some(function(l){return l.rec===rr.id&&l.data.slice(0,7)===ymNow()})?ymNow():ymAdd(ymNow(),-1);
      save();renderMore();toast('Repetição encerrada')});return;
  }
  if(a==='tgk')openK[b.dataset.id]=!openK[b.dataset.id];
  else if(a==='medit')mEdit=!mEdit;
  else if(a==='addconta'||a==='addinv'){S.contas.push({id:uid(),nome:a==='addinv'?'Novo investimento':'Nova conta',tipo:a==='addinv'?'invest':'conta',saldoIni:0});save();renderMore();focusLast(vm,'[data-f=knome]');return}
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
  $('#pkGrid').innerHTML=ICONS.map(function(x){return'<button type="button" class="'+(x===icon?'on':'')+'" data-ic="'+x+'" aria-label="'+x+'">'+svgI(x)+'</button>'}).join('');
}
function openPicker(kind,i){
  pk={kind:kind,i:i};renderPicker();
  $('#picker').scrollTop=0;$('#picker').classList.add('on');$('#backdrop').classList.add('on');
  history.pushState({sheet:1},'');
}
function pickerChanged(){save();reindex();render()}
$('#pkGrid').addEventListener('click',function(e){var b=e.target.closest('[data-ic]');if(!b||!pk)return;pkTarget().icon=b.dataset.ic;pickerChanged();closeSheet()});
$('#pkColors').addEventListener('click',function(e){var b=e.target.closest('[data-cor]');if(!b||!pk)return;pkTarget().cor=b.dataset.cor;pickerChanged();renderPicker()});
$('#pkDone').addEventListener('click',function(){closeSheet()});

/* ---------- Lançamentos: menu de ações e formulários curtos ---------- */
/* cada ação mostra só os campos dela */
var MODES={
  d:{t:'d',title:'Nova despesa',from:['conta','carteira'],fromLbl:'Pago com',cat:true,rep:true,pg:true,ok:'Despesa salva'},
  r:{t:'r',title:'Nova receita',from:['conta','carteira'],fromLbl:'Recebido em',cat:true,rep:true,pg:true,ok:'Receita salva'},
  c:{t:'d',title:'Compra no cartão',from:['cartao'],fromLbl:'Cartão',cat:true,rep:true,parc:true,ok:'Compra lançada'},
  est:{t:'d',title:'Estorno no cartão',from:['cartao'],fromLbl:'Cartão',cat:true,ok:'Estorno lançado: volta como crédito na fatura'},
  i:{t:'t',title:'Investir',from:['conta','carteira'],fromLbl:'Sai da conta',to:['invest'],toLbl:'Investimento',rep:true,pg:true,ok:'Aplicação registrada'},
  res:{t:'t',title:'Resgatar investimento',from:['invest'],fromLbl:'Investimento',to:['conta','carteira'],toLbl:'Vai para a conta',ok:'Resgate registrado'},
  t:{t:'t',title:'Transferir ou pagar fatura',from:['conta','carteira'],fromLbl:'Da conta',to:['conta','carteira','cartao'],toLbl:'Para',rep:true,pg:true,ok:'Transferência salva'}
};
var fParMode=null,fRecMode=null,fRef=null,fForce=false,fRec=false,fM='d',fT='d',fCat=null,fSub=null,editId=null,fPago=true,fPagoMan=false,fFat=null;
function modeOf(l){
  var co=contaById(l.conta),pa=contaById(l.para);
  if(l.tipo==='r')return'r';
  if(l.tipo==='d')return l.est?'est':co&&co.tipo==='cartao'?'c':'d';
  if(pa&&pa.tipo==='invest'&&!(co&&co.tipo==='invest'))return'i';
  if(co&&co.tipo==='invest')return'res';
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
  /* Repetir todo mês: cria um recorrente (aluguel, salário...), que depois se edita em Orçamento → Recorrentes */
  /* também ao editar um lançamento avulso (não recorrente, não parcela, não estorno): dá para torná-lo recorrente */
  $('#fRepL').hidden=!(M.rep&&(!editId||(ed&&!ed.rec&&!(ed.pt>1)&&!ed.est)));if(fRec)$('#sheetTitle').textContent='Nova recorrência · '+M.title.replace(/^Nova |^Novo /,'').toLowerCase();
  if(!$('#fRepL').hidden&&$('#fRep').value!=='0')$('#fParcL').hidden=true;
  $('#fRepNL').hidden=$('#fRepL').hidden||$('#fRep').value!=='n';
  $('#fPagoBox').hidden=!M.pg;
  $('#fPago').querySelectorAll('button').forEach(function(b){b.classList.toggle('on',(b.dataset.pg==='1')===fPago)});
  $('#fPagar').hidden=!(ed&&ed.pend);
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
  /* lista suspensa, como nos outros apps: despesas agrupadas pela parte da regra */
  var opt=function(x){return'<option value="'+x.id+'"'+(x.id===fCat?' selected':'')+' data-ic="'+esc(x.icon)+'">'+esc(x.nome)+'</option>'};
  $('#fCats').innerHTML=fT==='d'?['n','d'].map(function(g){var L=cats.filter(function(x){return(x.grupo||'d')===g});return L.length?'<optgroup label="'+GN[g]+'">'+L.map(opt).join('')+'</optgroup>':''}).join(''):cats.map(opt).join('');
  $('#fCatAct').innerHTML='<button type="button" class="lnk" data-cf="new">+ Nova categoria</button><button type="button" class="lnk" data-cf="edit">Editar '+esc(c.nome)+'</button>';
  updTeto();
}
/* criar ou editar categoria sem sair do lançamento (como no Mobills): nome e, na despesa, a faixa da regra.
   O teto de cada categoria se define na aba Orçamento. */
(function(){var d=document.createElement('div');d.id='fCatAct';d.className='catact';$('#fCatBox').insertBefore(d,$('#fTeto'))})();
/* formulário único de categoria (no lançamento e na aba Orçamento): ícone, nome e, na despesa, a faixa da regra.
   Na aba Orçamento (o.orc) também o teto do mês (na Poupança, a meta), que vale a partir do mês na tela, e o botão Excluir. */
function catForm(c,o){
  o=o||{};var tipo=o.tipo||(c?c.tipo:fT),desp=tipo==='d',novo=!c,orc=!!o.orc;
  var nome=o.nome!=null?o.nome:(c?c.nome:''),g=o.g||(c?(c.grupo||'d'):'n'),ic=o.ic||(c?c.icon:'🏷️');
  var tv=o.teto!=null?o.teto:(c&&desp?showNum(baseFor(c.subs[0],cur)||null):'');
  var FX=orc?['n','d','p']:['n','d'];if(FX.indexOf(g)<0)g='n';
  var h='<div class="cfrow"><button type="button" class="ico" id="cfIco" data-ic="'+esc(ic)+'" aria-label="Trocar ícone">'+svgI(ic)+'</button>'+
    '<label class="cfl cfn">Nome<input id="cfNome" maxlength="30" enterkeyhint="done" value="'+esc(nome)+'" placeholder="'+(desp?'Ex.: Pet':'Ex.: Freelas')+'"></label></div>'+
    '<div class="emogrid cfgrid" id="cfGrid" hidden>'+ICONS.map(function(x){return'<button type="button" class="'+(x===ic?'on':'')+'" data-ci="'+x+'" aria-label="'+x+'">'+svgI(x)+'</button>'}).join('')+'</div>'+
    (desp?'<div class="cfl">Faixa da regra</div><div class="seg segg" id="cfG">'+FX.map(function(k){return'<button type="button" data-cg="'+k+'" class="'+(k===g?'on':'')+'">'+GN[k]+'</button>'}).join('')+'</div>':'')+
    (desp&&orc?'<label class="cfl"><span id="cfTetoL">'+(g==='p'?'Meta':'Teto')+' por mês</span><input id="cfTeto" inputmode="decimal" enterkeyhint="done" value="'+esc(tv)+'" placeholder="0,00"></label><div class="s" style="margin-top:6px">Vale a partir de '+esc(ymLabel(cur).toLowerCase())+'.</div>':'')+
    (desp&&novo&&!orc?'<div class="s" style="margin-top:10px">O teto você define depois, na aba Orçamento.</div>':'');
  var B=[{t:'Salvar',cls:'primary',v:'ok'},{t:'Cancelar',cls:'ghost'}];if(orc&&!novo)B.push({t:'Excluir categoria',cls:'ghost dz',v:'rm'});
  dialog(novo?(desp?'Nova categoria de despesa':'Nova categoria de receita'):'Editar categoria',{html:h},B,function(v){
    if(v==='rm'){rmCat(c);return}
    if(v!=='ok')return;
    var nm=($('#cfNome').value||'').trim(),gb=$('#cfG .on'),gg=gb?gb.dataset.cg:null,ni=$('#cfIco').dataset.ic,ti=$('#cfTeto'),tvs=ti?ti.value:null;
    var de={tipo:tipo,orc:orc,nome:nm,g:gg,ic:ni,teto:tvs};
    if(!nm){toast('Digite o nome da categoria');catForm(c,de);return}
    var dup=S.cats.some(function(x){return x!==c&&x.tipo===tipo&&x.nome.toLowerCase()===nm.toLowerCase()});
    if(dup){toast('Já existe uma categoria com esse nome');catForm(c,de);return}
    if(novo){c=mkCat(tipo,nm,ni,COLORS[S.cats.length%COLORS.length],desp?gg:null,[mkSub('Geral','teto')]);c.subs[0].hist=[{from:cur,v:0}];S.cats.push(c)}
    else{c.nome=nm;c.icon=ni;if(desp)c.grupo=gg}
    if(ti){var tn=parseNum(tvs);setBase(c.subs[0],cur,isNaN(tn)||tn<0?0:tn)}
    reindex();save();
    if(orc)render();else{fCat=c.id;fSub=null;renderSheet()}
    toast(novo?'Categoria criada':'Categoria atualizada');
  });
  setTimeout(function(){var i=$('#cfNome');if(i&&novo)i.focus()},50);
}
/* excluir categoria (apaga também os lançamentos dela, com confirmação) */
function rmCat(c){
  if(S.cats.filter(function(x){return x.tipo===c.tipo}).length<=1){info('Não dá para excluir','É preciso ter pelo menos uma categoria de '+(c.tipo==='d'?'despesa':'receita')+'.');return}
  var n=S.lanc.filter(function(l){return l.cat===c.id}).length;
  ask('Excluir "'+c.nome+'"?','A categoria será apagada.'+(n?' Os '+n+' lançamentos dela também.':''),'Excluir',function(){
    S.cats.splice(S.cats.indexOf(c),1);S.lanc=S.lanc.filter(function(l){return l.cat!==c.id});S.recs=S.recs.filter(function(r){return r.cat!==c.id});reindex();save();bOne=null;bEdit=false;$('#fab').hidden=false;render();toast('Categoria excluída')});
}
$('#fCatBox').addEventListener('click',function(e){var b=e.target.closest('[data-cf]');if(!b)return;catForm(b.dataset.cf==='new'?null:catById(fCat),{tipo:fT})});
$('#dlgM').addEventListener('click',function(e){
  if(e.target.closest('#cfIco')){var gr=$('#cfGrid');gr.hidden=!gr.hidden;return}
  var ci=e.target.closest('[data-ci]');if(ci){var bi=$('#cfIco');bi.dataset.ic=ci.dataset.ci;bi.innerHTML=svgI(ci.dataset.ci);$('#cfGrid').querySelectorAll('[data-ci]').forEach(function(x){x.classList.toggle('on',x===ci)});$('#cfGrid').hidden=true;return}
  var b=e.target.closest('[data-cg]');if(!b)return;$('#dlgM').querySelectorAll('[data-cg]').forEach(function(x){x.classList.toggle('on',x===b)});
  var tl=$('#cfTetoL');if(tl)tl.textContent=(b.dataset.cg==='p'?'Meta':'Teto')+' por mês'});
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
$('#fPago').addEventListener('click',function(e){var b=e.target.closest('[data-pg]');if(!b)return;fPago=b.dataset.pg==='1';fPagoMan=true;renderSheet()});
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
$('#fPagar').addEventListener('click',function(){var l=S.lanc.filter(function(x){return x.id===editId})[0];if(!l)return;delete l.pend;if(l.data>todayISO())l.pg=true;save();closeSheet();render();toast('Marcado como pago')});
$('#fAmount').addEventListener('input',function(){if(!$('#fParcL').hidden)updParcHint();updTeto()});
$('#fConta').addEventListener('change',function(){if(fM==='c'||fM==='est')fFat=null;renderSheet()});
/* compra no cartão: a fatura vem sugerida pela data, mas pode ser trocada (como no Mobills) */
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
  $('#fParc').value='1';$('#fRep').value='0';$('#fRepN').value='12';
  fPago=l?!l.pend:($('#fData').value<=todayISO());fPagoMan=false;
  fRec=!!(preRep&&M.rep&&!l);$('#fRep').value=fRec?'n':'0';preRep=false;
  fFat=l?(l.fat||null):(pre.fat||null);fRef=null;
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
  ['#sheet','#picker','#acts','#msheet','#backdrop'].forEach(function(s){$(s).classList.remove('on')});pk=null;if(document.activeElement)document.activeElement.blur();
  if(eraM)render();
}
function closeSheet(){if(history.state&&history.state.sheet)history.back();else hideSheet()}
/* botão Voltar do celular (como no Mobills): fecha o que estiver aberto, um nível por vez,
   e só sai do app quando já está no Início sem nada aberto.
   Ordem: aviso → janela de baixo (lançamento, menu +, contas, ícones) → modo de edição → aba → Início */
function sheetAberta(){return['#sheet','#picker','#acts','#msheet'].some(function(x){return $(x).classList.contains('on')})}
function emEdicao(){return bEdit||hEdit||kEdit||mEdit}
function precisaVoltar(){return tab!=='home'||emEdicao()||$('#dlg').classList.contains('on')}
/* deixa uma "página" no histórico enquanto houver para onde voltar dentro do app */
function syncVoltar(){var st=history.state||{};if(precisaVoltar()&&!st.g&&!st.sheet)history.pushState({g:1},'')}
/* depois de cada toque (abrir edição, trocar de aba...), confere se precisa da página de voltar */
document.addEventListener('click',function(){setTimeout(syncVoltar,0)});
window.addEventListener('popstate',function(){
  if($('#dlg').classList.contains('on')){if(dlgCb)dlgCb(-1);else $('#dlg').classList.remove('on');if(sheetAberta())history.pushState({sheet:1},'');else syncVoltar();return}
  if(sheetAberta()){hideSheet();return}
  if(emEdicao()){descartarRascunho();bEdit=false;bOne=null;hEdit=false;kEdit=false;mEdit=false;$('#fab').hidden=false;render();window.scrollTo(0,0);return}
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
  /* recorrente: como no Mobills, ao mudar valor, conta, categoria, descrição ou dia, pergunta se vale só para este mês ou também para os próximos */
  if(editId&&!fRecMode){var oR=S.lanc.filter(function(x){return x.id===editId})[0];
    if(oR&&oR.rec&&(Math.abs(oR.valor-o.valor)>0.005||oR.conta!==o.conta||(oR.desc||'')!==o.desc||oR.cat!==o.cat||oR.para!==o.para||oR.data.slice(8)!==o.data.slice(8))){
      dialog('Lançamento recorrente','Este lançamento se repete todo mês. A mudança vale para:',[{t:'Só este mês',cls:'ghost',v:'one'},{t:'Este e os próximos',cls:'primary',v:'fut'},{t:'Cancelar',cls:'ghost'}],function(v){if(v){fRecMode=v;$('#sheet').requestSubmit()}});
      return;
    }
  }
  /* trava da regra: gasto que faz Necessidades ou Desejos passar do limite do mês só entra se você confirmar */
  if(fT==='d'&&!fForce&&fM!=='est'){
    var xg=subIdx[o.sub],gg=xg&&xg.c.grupo,ym0=mesOrc(o),v0=np>1?Math.round(amt/np*100)/100:o.valor,L0=gg?limiteRegra(gg,ym0,editId):null;
    if(L0&&L0.usado+v0>L0.lim+0.005){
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
    /* editando um lançamento avulso e escolhendo Repetir: ele vira o primeiro mês da recorrência (sai o avulso, entra o gerado) */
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
  /* parcelas: leva nome, valor, categoria e cartão para as outras parcelas escolhidas (a data de cada uma não muda) */
  if(fParMode&&fParMode!=='one'&&o.grp){var nP=0;S.lanc.forEach(function(x){if(x.grp!==o.grp||x.id===o.id||(fParMode==='fut'&&x.pn<o.pn))return;
      if(x.conta!==o.conta){x.conta=o.conta;delete x.fat}x.desc=o.desc;x.cat=o.cat;x.sub=o.sub;x.valor=o.valor;nP++});
    var msgP=nP?'Atualizada esta e mais '+nP+(nP===1?' parcela':' parcelas'):'';}
  fParMode=null;
  if(o.est&&!was0){var cE=contaById(o.conta),fyE=cicloL(cE,o),xE=subIdx[o.sub];
    var msgE='Estorno: crédito na '+faturaNome(cE,fyE)+(xE?' · volta ao teto de '+xE.c.nome+' em '+ymShort(mesOrc(o)):'');}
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
  if(t!=='cards'){if(kEdit)descartarRascunho();kEdit=false}if(t!=='home')hEdit=false;if(t!=='budget'){bEdit=false;bOne=null}
  tab=t;
  document.querySelectorAll('nav button').forEach(function(b){b.classList.toggle('on',b.dataset.tab===t)});
  TABS.forEach(function(x){$('#view-'+x).hidden=x!==t});
  $('#fab').hidden=t==='more'||(t==='budget'&&bEdit)||(t==='cards'&&!!kEdit);
  render();window.scrollTo(0,0);
}
document.querySelectorAll('nav button').forEach(function(b){b.addEventListener('click',function(){if(b.dataset.tab==='cards')kSel=null;setTab(b.dataset.tab)})});
function render(){
  renderHeader();
  if(tab==='home')renderHome();else if(tab==='list')renderList();else if(tab==='cards')renderCards();else if(tab==='budget')renderBudget();else renderMore();
  syncVoltar();
}

/* ao voltar para o app em outro dia/mês, atualiza o "hoje" e o mês atual */
var lastDay=todayISO();
document.addEventListener('visibilitychange',function(){if(!document.hidden&&todayISO()!==lastDay){if(cur===lastDay.slice(0,7))cur=ymNow();lastDay=todayISO();if(ensureRecs())save();render()}});

render();

if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(function(){});
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){
  /* quando chega uma versão nova do app, recarrega uma vez para já mostrá-la */
  var hadCtrl=!!navigator.serviceWorker.controller,reloaded=false;
  navigator.serviceWorker.addEventListener('controllerchange',function(){if(hadCtrl&&!reloaded){reloaded=true;location.reload()}});
  navigator.serviceWorker.register('sw.js').catch(function(){});
}
/* listas dos campos do +: em vez da lista do sistema (que parece antiga no computador), abre uma lista do app,
   de baixo para cima, com grupos, linhas largas e ✓ na opção escolhida */
function selNome(lb){var c=lb.cloneNode(true);c.querySelectorAll('select,input,.s').forEach(function(x){x.remove()});return c.textContent.trim()}
function selSheet(sel){
  var lb=sel.closest('label'),cur=sel.value;
  var it=function(o){var on=o.value===cur,ic=o.dataset.ic||'',tx=o.textContent,mm=!ic&&tx.match(/^(\S+)\s+(.+)$/);if(mm&&/\p{Extended_Pictographic}|⇄/u.test(mm[1])){ic=mm[1];tx=mm[2]}
    return'<button type="button" class="seli'+(on?' on':'')+'" data-v="'+esc(o.value)+'"'+(o.disabled?' disabled':'')+'><span class="seln">'+(ic?'<span class="selic">'+svgI(ic)+'</span>':'')+'<span>'+esc(tx)+'</span></span>'+(on?'<b>✓</b>':'')+'</button>'};
  var h='<div class="selbox" role="dialog" aria-modal="true" aria-label="'+esc(lb?selNome(lb):'Escolher')+'"><div class="grab"></div><h3>'+esc(lb?selNome(lb):'Escolher')+'</h3><div class="sellist">';
  Array.prototype.forEach.call(sel.children,function(ch){
    if(ch.tagName==='OPTGROUP'){if(!ch.children.length)return;h+='<div class="selg">'+esc(ch.label)+'</div>';Array.prototype.forEach.call(ch.children,function(o){h+=it(o)})}
    else h+=it(ch);
  });
  var ov=document.createElement('div');ov.className='selov';ov.innerHTML=h+'</div></div>';document.body.appendChild(ov);
  var fecha=function(){ov.classList.remove('on');document.removeEventListener('keydown',esc1,true);setTimeout(function(){ov.remove()},200);sel.focus()};
  var esc1=function(e){if(e.key==='Escape'){e.stopPropagation();e.preventDefault();fecha()}};
  document.addEventListener('keydown',esc1,true);
  requestAnimationFrame(function(){ov.classList.add('on');var o=ov.querySelector('.seli.on');if(o)o.scrollIntoView({block:'center'});else{var f=ov.querySelector('.seli');if(f)f.focus()}});
  ov.addEventListener('click',function(e){var b=e.target.closest('.seli');
    if(b){if(b.dataset.v!==sel.value){sel.value=b.dataset.v;sel.dispatchEvent(new Event('change',{bubbles:true}))}fecha();return}
    if(e.target===ov)fecha()});
}
/* o campo fica sem clique próprio (CSS); tocar em qualquer parte da linha abre a lista do app */
document.addEventListener('click',function(e){var lb=e.target.closest('label');if(!lb)return;var sel=lb.querySelector(':scope>select');if(!sel||sel.disabled)return;e.preventDefault();selSheet(sel)});
document.addEventListener('keydown',function(e){var sel=e.target;if(sel.tagName!=='SELECT'||!sel.closest('label'))return;if(e.key==='Enter'||e.key===' '||e.key==='ArrowDown'&&e.altKey){e.preventDefault();selSheet(sel)}});
})();
