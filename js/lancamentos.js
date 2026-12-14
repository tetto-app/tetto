/* Tetto — aba Lançamentos: extrato do mês em Lista (com busca em todos os meses) ou Calendário (contas por dia, com Pagar e Mudar dia). */
'use strict';
import {$,MESES,WDL,chipsAtivo,dShort,daysIn,esc,isoAdd,pad,parseISO,svgI,todayISO,ymLabel} from './base.js';
import {S,cur} from './estado.js';
import {save} from './dados.js';
import {catById,contaById,contaIcon,datasFatura,faturaNome,faturaTotal,fechaDoVenc,isPagoL,isReal,mesOrc,money,nf,pagoDe,subIdx,vencYM} from './calculos.js';
import {lItem,sortL,st,tcard,toast} from './ui.js';
import {verCartao} from './cartoes.js';
import {nav} from './nav.js';

export function dSep(s){var x=parseISO(s),ym=s.slice(0,7),hj=todayISO();
  /* hoje e ontem pelo nome, para achar logo os lançamentos do dia */
  if(s===hj)return'Hoje';if(s===isoAdd(hj,-1))return'Ontem';
  return WDL[x.getDay()]+', '+x.getDate()+(ym!==cur?' de '+MESES[x.getMonth()].toLowerCase()+(s.slice(0,4)!==cur.slice(0,4)?' de '+s.slice(0,4):''):'')}
/* calendário de contas, como uma agenda: tocar num dia mostra o que vence nele, com Pagar e Mudar dia */
export var xf='all',xConta='all',xDia=null,xCat='all',xMove=null,xView='lista',xFOpen=false,xRec=false,xBusca='';
/* busca da Lista: em todos os meses, sem diferenciar maiúsculas e acentos; olha descrição, categoria, conta/cartão e valor */
export function buscaNorm(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
export function casaBusca(l,q){var sb=subIdx[l.sub],ca=catById(l.cat),co=contaById(l.conta),pa=contaById(l.para),v=Math.abs(l.valor||0);
  return buscaNorm([l.desc,ca&&ca.nome,sb&&sb.c.nome,sb&&sb.s&&sb.s.nome,co&&co.nome,pa&&pa.nome,nf().format(v),v.toFixed(2).replace('.',',')].join(' ')).indexOf(q)>=0}
export function ehConta(l){
  if(l.tipo!=='d'||l.est)return false;var co=contaById(l.conta);if(co&&co.tipo==='cartao')return false;
  return!!(l.rec||l.vc||l.pend||l.pg||l.data>todayISO());
}
/* no extrato, a compra no cartão entra no mês em que a fatura é paga, no dia do fechamento
   (se o cartão fecha no mês anterior ao vencimento, no dia do vencimento); o resto, na própria data */
export function dataExt(l){if(l.tipo!=='d')return l.data;var c=contaById(l.conta);if(!c||c.tipo!=='cartao')return l.data;
  var fy=fechaDoVenc(c,mesOrc(l)),d=datasFatura(c,fy);return d.fe.slice(0,7)===vencYM(c,fy)?d.fe:d.ve}
export function sortExt(a,b){var x=dataExt(a),y=dataExt(b);return x<y?1:x>y?-1:sortL(a,b)}
export function nomeL(l){var sb=subIdx[l.sub];return l.desc||(sb?sb.c.nome:'?')}
export function vencDoMes(){
  var it={},add=function(d,o){(it[d]=it[d]||[]).push(o)};
  var vD=xf!=='r',vR=xf!=='d';
  S.lanc.forEach(function(l){if(l.data.slice(0,7)!==cur||(xRec&&!l.rec))return;
    if(vD&&ehConta(l))add(l.data,{l:l,d:l.data,pago:isReal(l)});
    else if(vR&&l.tipo==='r'&&!l.est)add(l.data,{l:l,d:l.data,pago:isReal(l),rc:true})});
  if(vD&&!xRec)S.contas.forEach(function(c){if(c.tipo!=='cartao')return;var fy=fechaDoVenc(c,cur),tt=faturaTotal(c,fy);if(!(tt>0))return;
    var d=datasFatura(c,fy),falta=tt-pagoDe(c,fy);add(d.ve,{c:c,fy:fy,d:d.ve,v:tt,pago:falta<=0.005,falta:falta})});
  return it;
}
export function calHTML(){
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
export function moverDia(nd){
  var l=S.lanc.filter(function(x){return x.id===xMove})[0];xMove=null;
  if(!l||nd===l.data){renderList();return}
  var om=l.data.slice(0,7),nm=nd.slice(0,7);
  if(l.rec&&nm!==om){
    if(S.lanc.some(function(x){return x!==l&&x.rec===l.rec&&x.data.slice(0,7)===nm})){nav.info('Não dá para mudar','"'+nomeL(l)+'" já tem um lançamento em '+ymLabel(nm).toLowerCase()+'. Escolha um dia em '+ymLabel(om).toLowerCase()+'.');renderList();return}
    var r=S.recs.filter(function(x){return x.id===l.rec})[0];if(r)r.skip[om]=true;
  }
  l.data=nd;if(l.tipo==='d')l.vc=true;if(!l.pend&&nd>todayISO())l.pg=true;
  save();xDia=nd;renderList();toast(nomeL(l)+' agora vence em '+dShort(nd));
}
export function renderList(soRes){$('#hTitle').textContent=nav.tituloAba();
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
    else if(A==='vfat')nav.openSheet(null,'pf',{para:ca.dataset.id,desc:'Pagamento da fatura',fat:ca.dataset.fat});
    else{var pl=S.lanc.filter(function(x){return x.id===ca.dataset.id})[0];if(pl){delete pl.pend;if(pl.data>todayISO())pl.pg=true;if(pl.tipo==='d')pl.vc=true;save();renderList();toast(pl.tipo==='r'?'Marcado como recebido':'Marcado como pago')}}
    return}
  var dd=e.target.closest('[data-dia]');if(dd){if(xMove){moverDia(dd.dataset.dia);return}xDia=xDia===dd.dataset.dia?null:dd.dataset.dia;renderList();return}
  var xr=e.target.closest('[data-xrm]');if(xr){var k=xr.dataset.xrm;if(k==='tipo')xf='all';else if(k==='conta')xConta='all';else if(k==='cat')xCat='all';else xRec=false;renderList();return}
  var xt=e.target.closest('[data-xtog]');if(xt){xf=xf===xt.dataset.xtog?'all':xt.dataset.xtog;renderList();return}
  if(e.target.closest('[data-act=xclear]')){xf='all';xConta='all';xCat='all';xRec=false;xDia=null;renderList();return}
  if(e.target.closest('[data-act=xfopen]')){xFOpen=!xFOpen;renderList();return}
  if(e.target.closest('[data-act=xrec]')){xRec=!xRec;renderList();return}
  var va=e.target.closest('[data-act=vedit],[data-act=vverfat]');
  if(va){if(va.dataset.act==='vedit'){var vl=S.lanc.filter(function(x){return x.id===va.dataset.id})[0];if(vl)nav.openSheet(vl)}else{verCartao(va.dataset.id,va.dataset.ym)}return}
});
$('#view-list').addEventListener('input',function(e){if(e.target.id!=='xBusca')return;xBusca=e.target.value;e.target.parentNode.classList.toggle('tem',!!xBusca);renderList(true)});
$('#view-list').addEventListener('keydown',function(e){if(e.target.id==='xBusca'&&e.key==='Enter')e.target.blur()});
$('#view-list').addEventListener('change',function(e){if(e.target.id==='xTipo'){xf=e.target.value;renderList()}else if(e.target.id==='xConta'){xConta=e.target.value;renderList()}else if(e.target.id==='xCat'){xCat=e.target.value;renderList()}});

/* atalhos entre abas: acertam o estado da aba de destino e abrem a aba */
export function abrirExtrato(tipo,cat){xf=tipo;xConta='all';xCat=cat;xRec=false;xDia=null;xView='lista';nav.setTab('list')}
