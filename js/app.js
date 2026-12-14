/* Tetto: lógica do app (sem bibliotecas). Os dados ficam só no aparelho (localStorage). */
import {COLORS,CURRENCIES,MESES,MES3,GN,TIPO_CONTA,ICO_CONTA,ICONS,SVGI,BANCOS,bancoI,svgI,CHEV,$,esc,chipsAtivo,pad,iso,todayISO,parseISO,dShort,WDL,ymNow,ymAdd,ymLabel,ymShort,daysIn,uid,parseNum,showNum,isISO,isYM,isoAdd} from './base.js';
import {S,setS,cur,mode,tab,setCur,setMode,setAba} from './estado.js';
import {mkSub,mkCat,defaults,str,clean,load,gravar,migrarCartoes,recPos,ensureRecs,migrarFixos,save,quandoFalharGravar} from './dados.js';
import {fatSit,nf,OCULTO_KEY,oculto,money,curSym,subIdx,reindex,catById,contaById,contaIcon,baseFor,capFor,setBase,catCap,isInv,isReal,isPagoL,despPaga,mesOrc,agg,limiteRegra,spentScope,capScope,cicloL,cicloDe,vencYM,devFatura,faturaTotal,faturaPartes,fechaDoVenc,pagosFatura,pagoDe,faltaFat,fatPadrao,situacaoFatura,sitPalavra,faturaNome,pct,saldoConta,saldoContasFim,datasFatura,limparCacheFaturas} from './calculos.js';
import {cap1,focusLast,iconBtn,lItem,simpleRow,sortL,st,tcard,toast} from './ui.js';
import {bkAtraso,renderMore} from './ajustes.js';
import {registrarNav} from './nav.js';
import {pendPagFat,renderHome} from './inicio.js';
import {abrirGerir,contaInput,descartarRascunho,fatOpts,kEdit,mudarTipo,novaConta,pagarFatura,renderCards,renderGerir,rmConta,setKEdit,setKSel,updSubmit,verCartao} from './cartoes.js';
import {abrirOrcamento,bGrp,limparSelecoes,renderBudget,bView,dMode} from './orcamento.js';
(function(){
'use strict';
/* aviso quando o navegador recusa gravar (dados.js só grava; a tela fica aqui) */
quandoFalharGravar(function(){info('Não foi possível salvar','O navegador recusou guardar os dados neste aparelho. Faça um backup agora em Ajustes.')});
/* ações que as abas pedem ao app (ver nav.js) */
registrarNav({render:render,setTab:setTab,dialog:dialog,ask:ask,info:info,openSheet:openSheet,hideSheet:hideSheet,closeSheet:closeSheet,openPicker:openPicker,
  abrirGerir:abrirGerir,novaConta:novaConta,rmConta:rmConta,contaInput:contaInput,mudarTipo:mudarTipo,updSubmit:updSubmit,pagarFatura:pagarFatura,
  abrirExtrato:abrirExtrato,verCartao:verCartao,catForm:catForm,tituloAba:tituloAba});
function dSep(s){var x=parseISO(s),ym=s.slice(0,7),hj=todayISO();
  /* hoje e ontem pelo nome, para achar logo os lançamentos do dia */
  if(s===hj)return'Hoje';if(s===isoAdd(hj,-1))return'Ontem';
  return WDL[x.getDay()]+', '+x.getDate()+(ym!==cur?' de '+MESES[x.getMonth()].toLowerCase()+(s.slice(0,4)!==cur.slice(0,4)?' de '+s.slice(0,4):''):'')}
document.addEventListener('focusout',function(e){var t=e.target;if(!t||t.tagName!=='INPUT'||t.inputMode!=='decimal'||!/^\s*-?[\d.,]+\s*$/.test(t.value))return;var v=parseNum(t.value);if(!isNaN(v))t.value=showNum(v)});

setS(load());
if(migrarCartoes())save();
reindex();var mgF=migrarFixos();if(ensureRecs()||mgF)save();

reindex();
/* ---------- estado da interface ---------- */
var xf='all',xConta='all',preRep=false;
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
  var segOn=false;$('#seg').hidden=!segOn;if(!segOn)setMode('mes');
  $('#mMes').classList.toggle('on',mode==='mes');$('#mHoje').classList.toggle('on',mode==='hoje');
}
function goMonth(n){setCur(n===0?ymNow():ymAdd(cur,n));limparSelecoes();render()}
$('#mPrev').addEventListener('click',function(){goMonth(-1)});
$('#mNext').addEventListener('click',function(){goMonth(1)});
$('#mCur').addEventListener('click',function(){goMonth(0)});
$('#mMes').addEventListener('click',function(){setMode('mes');render()});
$('#mHoje').addEventListener('click',function(){setMode('hoje');render()});
/* deslizar o dedo para os lados troca o mês */
['#view-home','#view-list','#view-budget'].forEach(function(sel){var x0=null,y0=0,el=$(sel);
  /* arrastar numa fileira que rola para o lado (filtros) não troca o mês */
  el.addEventListener('touchstart',function(e){if(e.touches.length>1||e.target.closest('.chips.scroll')){x0=null;return}x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
  el.addEventListener('touchend',function(e){if(x0==null)return;var dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=null;
    if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.5)goMonth(dx<0?1:-1)},{passive:true});
});
/* botões "Ver ..." levam para outra aba */
document.addEventListener('click',function(e){var g=e.target.closest('[data-go]');if(g)setTab(g.dataset.go)});

/* ---------- backup ---------- */
/* ---------- Início: tudo o que importa do mês num só lugar ---------- */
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
  if(va){if(va.dataset.act==='vedit'){var vl=S.lanc.filter(function(x){return x.id===va.dataset.id})[0];if(vl)openSheet(vl)}else{verCartao(va.dataset.id,va.dataset.ym)}return}
});
$('#view-list').addEventListener('input',function(e){if(e.target.id!=='xBusca')return;xBusca=e.target.value;e.target.parentNode.classList.toggle('tem',!!xBusca);renderList(true)});
$('#view-list').addEventListener('keydown',function(e){if(e.target.id==='xBusca'&&e.key==='Enter')e.target.blur()});
$('#view-list').addEventListener('change',function(e){if(e.target.id==='xTipo'){xf=e.target.value;renderList()}else if(e.target.id==='xConta'){xConta=e.target.value;renderList()}else if(e.target.id==='xCat'){xCat=e.target.value;renderList()}});

/* ---------- edição de contas e cartões ---------- */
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
/* ---------- Cartões: tudo de cartão num só lugar ---------- */
/* Pagar fatura: se já houver pagamento pendente, oferece marcá-lo como pago (evita duplicar) */
/* ---------- pendentes: caixinha no Início e janela com A pagar | A receber ---------- */
/* ---------- Orçamento: tetos e análise ---------- */
/* ---------- janelas de conta e investimento; aba Ajustes (regra, tema, moeda e backup) ---------- */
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
  if(emEdicao()){descartarRascunho();setKEdit(false);$('#fab').hidden=false;render();window.scrollTo(0,0);return}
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
/* atalhos entre abas: acertam o estado da aba de destino e abrem a aba */
function abrirExtrato(tipo,cat){xf=tipo;xConta='all';xCat=cat;xRec=false;xDia=null;xView='lista';setTab('list')}
var TABS=['home','list','cards','budget','more'];
function setTab(t){
  if(t!=='cards'){if(kEdit)descartarRascunho();setKEdit(false)}
  setAba(t);
  document.querySelectorAll('nav button').forEach(function(b){b.classList.toggle('on',b.dataset.tab===t)});
  TABS.forEach(function(x){$('#view-'+x).hidden=x!==t});
  $('#fab').hidden=t==='more'||(t==='cards'&&!!kEdit);
  render();window.scrollTo(0,0);
}
document.querySelectorAll('nav button').forEach(function(b){b.addEventListener('click',function(){if(b.dataset.tab==='cards')setKSel(null);setTab(b.dataset.tab)})});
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
document.addEventListener('visibilitychange',function(){if(!document.hidden&&todayISO()!==lastDay){if(cur===lastDay.slice(0,7))setCur(ymNow());lastDay=todayISO();if(ensureRecs())save();render()}});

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
