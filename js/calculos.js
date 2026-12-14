/* Tetto — cálculos: moeda, índices, tetos, regra 50/30/20, faturas de cartão e saldos.
   Só lê os dados (S); não desenha nada na tela. */
'use strict';
import {MESES,ICO_CONTA,pad,todayISO,dShort,ymNow,ymAdd,daysIn} from './base.js';
import {S} from './estado.js';

var fatSitC={};
/* situação da fatura em que uma compra cai: paga, aberta ou atrasada (venceu sem pagar) */
export function fatSit(c,fy){var k=c.id+'|'+fy;if(fatSitC[k])return fatSitC[k];
  var tt=faturaTotal(c,fy),falta=tt-pagoDe(c,fy),ve=datasFatura(c,fy).ve,pago=!(falta>0.005);
  return fatSitC[k]={pago:pago,atras:!pago&&ve<todayISO(),nome:faturaNome(c,fy),fy:fy}}
/* ---------- moeda ---------- */
export var nfCache={};
export function nf(){var c=S.config.currency;if(!nfCache[c]){try{nfCache[c]=new Intl.NumberFormat('pt-BR',{style:'currency',currency:c})}catch(e){nfCache[c]=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'})}}return nfCache[c]}
/* olhinho: esconde os valores na tela (preferência deste aparelho, fora dos dados e do backup) */
export var OCULTO_KEY='tetto.oculto';
export function oculto(){try{return localStorage.getItem(OCULTO_KEY)==='1'}catch(e){return false}}
export function money(n){return oculto()?curSym()+' •••••':nf().format(n||0)}
export function curSym(){var p=nf().formatToParts(0).filter(function(x){return x.type==='currency'})[0];return p?p.value:''}

/* ---------- índices e cálculos ---------- */
export var subIdx={};
export function reindex(){subIdx={};S.cats.forEach(function(c){c.subs.forEach(function(s){subIdx[s.id]={c:c,s:s}})})}
export function catById(id){return S.cats.filter(function(c){return c.id===id})[0]}
export function contaById(id){return S.contas.filter(function(c){return c.id===id})[0]}
export function contaIcon(c){return c.icon||ICO_CONTA[c.tipo]}
/* teto-base vigente no mês: o último valor definido "a partir de" um mês igual ou anterior */
export function baseFor(s,ym){var v=s.hist[0].v;for(var i=0;i<s.hist.length;i++){if(s.hist[i].from<=ym)v=s.hist[i].v;else break}return v}
/* teto do mês: pode ter um valor só daquele mês */
export function capFor(s,ym){return(s.modo!=='fixo'&&typeof s.mes[ym]==='number')?s.mes[ym]:baseFor(s,ym)}
export function setBase(s,ym,v){var h=s.hist.filter(function(x){return x.from!==ym});h.push({from:ym,v:v});h.sort(function(a,b){return a.from<b.from?-1:1});s.hist=h}
export function catCap(c,ym){return c.subs.reduce(function(a,s){return a+capFor(s,ym)},0)}
export function isInv(id){var c=contaById(id);return!!c&&c.tipo==='invest'}
/* realizado = pago e com data até hoje; o resto (pendente ou com data futura) é previsto */
export function isReal(l){return!l.pend&&(l.data<=todayISO()||l.pg===true)}
/* pago de verdade: compra no cartão só conta como paga quando a fatura foi paga */
export function isPagoL(l){var c=l.tipo==='d'?contaById(l.conta):null;if(c&&c.tipo==='cartao')return fatSit(c,cicloL(c,l)).pago;return isReal(l)}
/* despesas do mês em pagas e a pagar */
export function despPaga(ym){var o={pago:0,aPagar:0};S.lanc.forEach(function(l){if(l.tipo!=='d'||mesOrc(l)!==ym)return;if(isPagoL(l))o.pago+=l.valor;else o.aPagar+=l.valor});return o}
/* totais do mês em realizado e previsto; aplicação líquida = aportes − resgates */
/* mês em que o lançamento conta no orçamento: compra no cartão, no mês do vencimento da fatura; o resto, na própria data */
export function mesOrc(l){
  if(l.est&&l.ref){var o=S.lanc.filter(function(x){return x.id===l.ref&&!x.est})[0];if(o)return mesOrc(o)}
  if(l.tipo==='d'){var c=contaById(l.conta);if(c&&c.tipo==='cartao')return vencYM(c,cicloL(c,l))}
  return l.data.slice(0,7);
}
export function agg(ym){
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
export function limiteRegra(g,ym,semId){
  if(g!=='n'&&g!=='d')return null;var a=agg(ym),base=a.rec+a.recP;if(!(base>0))return null;
  var usado=a.g[g]+a.gP[g];
  if(semId){var o=S.lanc.filter(function(l){return l.id===semId})[0];if(o&&o.tipo==='d'&&mesOrc(o)===ym){var xo=subIdx[o.sub];if(xo&&xo.c.grupo===g)usado-=o.valor}}
  return{lim:S.config.rule[g]/100*base,usado:usado,base:base};
}
/* despesas previstas (pago + a pagar) de um escopo (total, categoria, cartão) no mês, opcionalmente até um dia */
export function spentScope(sc,ym,maxDay){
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
export function capScope(sc,ym){
  if(sc.charAt(0)==='k')return 0;
  if(sc==='total')return S.cats.reduce(function(t,c){return c.tipo==='d'?t+catCap(c,ym):t},0);
  if(sc.charAt(0)==='c'){var c=catById(sc.slice(2));return c?catCap(c,ym):0}
  var x=subIdx[sc.slice(2)];return x?capFor(x.s,ym):0;
}
/* cartão de crédito: em qual fatura (mês de fechamento) cai uma compra */
/* sem dia de fechamento configurado, a fatura segue o mês do calendário */
export function fechaDia(c,ym){return Math.min(c.fecha,daysIn(ym))}
/* fatura de uma compra: a escolhida (l.fat) ou a que a data indica */
export function cicloL(c,l){return l.fat||cicloDe(c,l.data)}
export function cicloDe(c,date){var ym=date.slice(0,7);if(!c.fecha)return ym;return +date.slice(8)<=fechaDia(c,ym)?ym:ymAdd(ym,1)}
export function vencYM(c,closeYM){return(c.fecha&&c.vence&&c.vence<=c.fecha)?ymAdd(closeYM,1):closeYM}
/* "Já devia ao começar": entra como saldo anterior na fatura que estava aberta quando foi informado */
export function devFatura(c,closeYM){var d=Math.max(0,-(c.saldoIni||0));return d>0&&closeYM===(c.devFat||cicloDe(c,todayISO()))?d:0}
export function faturaTotal(c,closeYM){return devFatura(c,closeYM)+S.lanc.reduce(function(t,l){return l.tipo==='d'&&l.conta===c.id&&cicloL(c,l)===closeYM?t+l.valor:t},0)}
/* fatura separada em já gasto (até hoje) e programado (parcelas com data futura) */
export function faturaPartes(c,closeYM){var h=todayISO(),g=devFatura(c,closeYM),p=0;S.lanc.forEach(function(l){if(l.tipo==='d'&&l.conta===c.id&&cicloL(c,l)===closeYM){if(l.data<=h)g+=l.valor;else p+=l.valor}});return{g:g,p:p,t:g+p}}
/* mês de fechamento da fatura que vence no mês informado */
export function fechaDoVenc(c,ym){return(c.fecha&&c.vence&&c.vence<=c.fecha)?ymAdd(ym,-1):ym}
/* situação da fatura hoje: aberta (antes do fechamento), fechada (até o vencimento) ou vencida */
/* pagamentos ao cartão abatem as faturas da mais antiga para a mais nova; devolve {ym: valor pago} e a sobra (crédito) */
export function pagosFatura(c,semId){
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
export function pagoDe(c,closeYM){return Math.round((pagosFatura(c)[closeYM]||0)*100)/100}
/* quanto falta pagar de uma fatura (semId: ignora o pagamento que está sendo editado) */
export function faltaFat(c,ym,semId){return Math.max(0,Math.round((faturaTotal(c,ym)-(pagosFatura(c,semId)[ym]||0))*100)/100)}
/* fatura sugerida para pagar: a mais antiga com saldo em aberto, senão a atual */
export function fatPadrao(c,semId){var at=cicloDe(c,todayISO());for(var k=-6;k<=0;k++){var y=ymAdd(at,k);if(faltaFat(c,y,semId)>0)return y}return at}
export function situacaoFatura(c,closeYM){
  var tt=faturaTotal(c,closeYM),pg=pagoDe(c,closeYM);
  if(tt>0&&pg>=tt-0.005)return{txt:'paga',cls:'ok'};
  var hj=todayISO(),fe=closeYM+'-'+pad(c.fecha?fechaDia(c,closeYM):daysIn(closeYM)),vy=vencYM(c,closeYM),ve=vy+'-'+pad(Math.min(c.vence||daysIn(vy),daysIn(vy)));
  var parc=pg>0?' · pago '+money(pg)+' de '+money(tt):'';
  if(hj<=fe)return{txt:'aberta'+parc,cls:'acc'};
  if(hj<=ve)return{txt:'fechada · vence '+dShort(ve)+parc,cls:'warn'};
  if(tt<=0)return{txt:'sem compras',cls:'s'};
  return{txt:'vencida em '+dShort(ve)+(pg>0?parc:' · não paga'),cls:'bad'};
}
export function sitPalavra(sit){var w=sit.txt.split(' ')[0];return w==='vencida'?'atrasada':w==='aberta'||w==='fechada'?w:''}
export function faturaNome(c,closeYM){return'fatura de '+MESES[+vencYM(c,closeYM).slice(5,7)-1].toLowerCase()+(vencYM(c,closeYM).slice(0,4)!==ymNow().slice(0,4)?' '+vencYM(c,closeYM).slice(0,4):'')}
export function pct(g,t){return t>0?g/t*100:null}
/* saldo de hoje: datas futuras não entram, exceto no cartão (parcelas já ocupam o limite) */
export function saldoConta(id){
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
export function saldoContasFim(ym,comPrev){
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

export function datasFatura(c,fy){
  var vy=vencYM(c,fy),fe=fy+'-'+pad(c.fecha?fechaDia(c,fy):daysIn(fy)),ve=vy+'-'+pad(Math.min(c.vence||daysIn(vy),daysIn(vy)));
  return{fe:fe,ve:ve,ok:!!(c.fecha&&c.vence)};
}
/* zera o cache da situação das faturas (chamado a cada gravação) */
export function limparCacheFaturas(){fatSitC={}}
