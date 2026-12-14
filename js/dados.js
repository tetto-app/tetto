/* Tetto — dados: dados padrão, validação rígida (dados salvos e backups importados),
   carregar e gravar no aparelho, recorrências e migração de dados antigos. */
'use strict';
import {COLORS,CURRENCIES,GN,TIPO_CONTA,ymNow,uid,isISO,isYM,pad,todayISO,ymAdd,daysIn} from './base.js';
import {KEY,S} from './estado.js';
import {subIdx,reindex,contaById,baseFor,capFor,setBase,cicloDe,limparCacheFaturas} from './calculos.js';

/* ---------- dados padrão (sugestões editáveis) ---------- */
export function mkSub(nome,modo,diario){return{id:uid(),nome:nome,modo:modo,hist:[{from:ymNow(),v:0}],mes:{},diario:!!diario}}
/* o teto da categoria fica em subs[0] (registro interno; não há subcategorias visíveis) */
export function mkCat(tipo,nome,icon,cor,grupo,subs){return{id:uid(),tipo:tipo,nome:nome,icon:icon,cor:cor,grupo:grupo,subs:subs||[mkSub(nome,'teto')]}}
export function defaults(){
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
export function okId(x){return typeof x==='string'&&/^[A-Za-z0-9_-]{1,40}$/.test(x)}
export function okNum(x){return typeof x==='number'&&isFinite(x)&&x>=0&&x<1e10}
export function okSig(x){return typeof x==='number'&&isFinite(x)&&Math.abs(x)<1e10}
export function str(x,n){return typeof x==='string'?x.slice(0,n):''}
export function clean(d){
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
export function load(){try{var s=clean(JSON.parse(localStorage.getItem(KEY)));if(s)return s}catch(e){}return defaults()}
/* guarda os dados no aparelho; devolve false se o navegador recusar (quem chama mostra o aviso) */
export function gravar(){try{localStorage.setItem(KEY,JSON.stringify(S));return true}catch(e){return false}}
/* salva: zera o cache das faturas e grava; se o navegador recusar, chama o aviso registrado pelo app */
var aoFalharGravar=null;
export function quandoFalharGravar(fn){aoFalharGravar=fn}
export function save(){limparCacheFaturas();if(!gravar()&&aoFalharGravar)aoFalharGravar()}

/* ---------- migração de dados antigos (cartões) ---------- */
/* dados antigos de cartão: dívida inicial ganha a fatura em que entrou; compra no cartão não tem pago/pendente (quem é paga é a fatura). Devolve true se mudou algo */
export function migrarCartoes(){var mud=false;S.contas.forEach(function(c){if(c.tipo==='cartao'&&c.saldoIni<0&&!c.devFat){c.devFat=cicloDe(c,todayISO());mud=true}});
  /* compra no cartão não tem pago/pendente: quem é paga é a fatura */
  var ehCard=function(id){var c=contaById(id);return!!(c&&c.tipo==='cartao')};
  S.lanc.forEach(function(l){if(l.tipo==='d'&&l.pend&&ehCard(l.conta)){delete l.pend;mud=true}});
  S.recs.forEach(function(r){if(r.tipo==='d'&&r.pend&&ehCard(r.conta)){delete r.pend;mud=true}});
  return mud}

/* ---------- recorrências ---------- */
/* gera os lançamentos das recorrências até 12 meses à frente (sem recriar meses excluídos) */
export var REC_AHEAD=12;
export function ymDiff(a,b){return(+b.slice(0,4)-+a.slice(0,4))*12+(+b.slice(5,7)-+a.slice(5,7))}
export function recPos(l){if(!l.rec)return null;var r=S.recs.filter(function(x){return x.id===l.rec})[0];if(!r||!r.fim||!r.qtd)return null;
  return{k:ymDiff(r.inicio,l.data.slice(0,7))+1,n:r.qtd}}
export function ensureRecs(){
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

/* ---------- migração de dados antigos (subcategorias e Fixos) ---------- */
export function fixoRec(s){return S.recs.filter(function(r){return r.sub===s.id&&!r.fim})[0]}
/* recorrências antigas ligadas a subcategoria viram Fixas; Fixo sem lançamento vira só teto */
export function migrarFixos(){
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
export function unirSubs(){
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
