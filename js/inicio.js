/* Tetto — aba Início: resumo do mês (saldo, receitas e despesas, pendentes, contas, faturas, regra 50/30/20 e gastos por categoria) e a janela de Pendentes. */
'use strict';
import {$,GN,MES3,dShort,esc,svgI,todayISO,ymAdd,ymLabel,ymNow} from './base.js';
import {S,cur} from './estado.js';
import {save} from './dados.js';
import {agg,catById,catCap,contaById,contaIcon,datasFatura,despPaga,faturaNome,faturaTotal,fechaDoVenc,isReal,mesOrc,money,nf,pagoDe,pct,saldoConta,saldoContasFim,sitPalavra,situacaoFatura,vencYM} from './calculos.js';
import {lItem,simpleRow,tcard,toast} from './ui.js';
import {nav} from './nav.js';
import {abrirOrcamento} from './orcamento.js';

/* velocímetro (meio arco): azul, amarelo a partir de 90%, vermelho acima de 100% */
export function gauge(p,pos,sm,txt){var c=pos?'ok':p>100?'bad':p>=90?'warn':'ok',f=p==null?0:Math.max(0,Math.min(p,100)),d='M12 64 A48 48 0 0 1 108 64';
  return'<svg class="gauge '+c+'" width="'+(sm?96:120)+'" height="'+(sm?58:72)+'" viewBox="0 0 120 72" aria-hidden="true"><path class="gt" d="'+d+'"/>'+(f>0?'<path class="gf" d="'+d+'" pathLength="100" stroke-dasharray="'+f+' 100"/>':'')+'<text x="60" y="58" text-anchor="middle">'+(txt!=null?txt:p==null?'—':Math.round(p)+'%')+'</text></svg>'}
/* velocímetro de duas camadas (Início): cor forte = pago, clara = a pagar; o número é o previsto */
export function gauge2(pp,pv,pos,txt){var c=pos?'ok':pv>100.05?'bad':pv>=90?'warn':'ok',cl=function(x){return Math.max(0,Math.min(x||0,100))},fp=cl(pp),fv=cl(pv),d='M12 64 A48 48 0 0 1 108 64';
  return'<svg class="gauge '+c+'" width="96" height="58" viewBox="0 0 120 72" aria-hidden="true"><path class="gt" d="'+d+'"/>'+(fv>fp?'<path class="gf gfp" d="'+d+'" pathLength="100" stroke-dasharray="'+fv+' 100"/>':'')+(fp>0?'<path class="gf" d="'+d+'" pathLength="100" stroke-dasharray="'+fp+' 100"/>':'')+'<text x="60" y="58" text-anchor="middle">'+txt+'</text></svg>'}
/* Início: card Orçamento do mês (velocímetros e categorias) */
export function orcMesCard(a){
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
export function gRows(g,a){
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
export function cDet(id){
  var c=catById(id);if(!c)return;
  var a=agg(cur),base=a.rec+a.recP,pago=a.cat[c.id]||0,prev=pago+(a.catP[c.id]||0),tt=catCap(c,cur),P=c.grupo==='p',r=tt-prev;
  var pc=function(v){return base>0?'<em class="gdp">'+(v>0&&v/base*100<1?'<1':Math.round(v/base*100))+'%</em>':''};
  var row=function(sw,l,v,extra,cls){return'<div class="gdr"><span class="gdk">'+(sw?'<i class="gsw'+(sw==='lt'?' lt':'')+'"></i>':'')+l+'</span><span class="gdv">'+(extra||'')+'<b'+(cls?' class="'+cls+'"':'')+'>'+money(v)+'</b></span></div>'};
  var h=(tt>0?row('','Teto',tt):'<div class="gdr"><span class="gdk">Teto</span><span class="gdv"><b>sem teto</b></span></div>')+row('','Previsto',prev,pc(prev))+
    '<div class="gdl"></div><div class="gdsub">'+row('dk',P?'Guardado':'Pago',pago,pc(pago))+row('lt',P?'A guardar':'A pagar',prev-pago,base>0?'<em class="gdp">'+Math.max(0,Math.round(prev/base*100)-Math.round(pago/base*100))+'%</em>':'')+'</div>'+
    (tt>0?'<div class="gdl"></div>'+(r>=-0.005?row('','Resta até o teto',r,'','ok'):row('','Passa do teto',-r,'','bad')):'');
  var B=[{t:'Ver lançamentos',cls:'primary',v:'ls'},{t:'Fechar',cls:'ghost'}];
  nav.dialog(c.nome,{html:'<div class="gdet">'+h+'</div>'},B,function(v){
    if(v==='ls'){nav.abrirExtrato('d',c.id);window.scrollTo(0,0)}
  });
}
export function gDet(g){
  nav.dialog(GN[g],{html:gRows(g,agg(cur))},[{t:'Ver no Orçamento',cls:'primary',v:'orc'},{t:'Fechar',cls:'ghost'}],function(v){if(v==='orc')abrirOrcamento(g)});
}
export function renderHome(){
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
  var f=e.target.closest('[data-filtro]');if(f){nav.abrirExtrato(f.dataset.filtro,'all');return}
  var pv=e.target.closest('[data-pv]');if(pv){abrirPend(pv.dataset.pv);return}
  var b=e.target.closest('[data-act]');if(!b)return;var a=b.dataset.act;
  if(a==='ires')nav.openSheet(null,'res',{conta:b.dataset.id});
  else if(a==='gerir1')nav.abrirGerir({id:b.dataset.id});
  /* atalhos: categoria abre o detalhe, conta abre a edição, cartão abre a fatura */
  else if(a==='ecat'){cDet(b.dataset.id)}
  else if(a==='vcard'){nav.verCartao(b.dataset.id)}
  else if(a==='addconta'||a==='addinv'){nav.novaConta(a==='addinv')}
  else if(a==='vgrp'){gDet(b.dataset.g)}
  /* marcar como pago (data futura vira hoje) ou pagar a fatura */
  else if(a==='vpago'){var vl=S.lanc.filter(function(x){return x.id===b.dataset.id})[0];if(vl){delete vl.pend;if(vl.data>todayISO())vl.pg=true;save();renderHome();toast(vl.tipo==='r'?'Marcado como recebido':'Marcado como pago')}}
  else if(a==='vfat'){nav.pagarFatura(b.dataset.id,b.dataset.fat)}
  /* tocar no item abre para editar; na fatura, abre o cartão no mês do vencimento com as compras */
  else if(a==='vedit'){var ve=S.lanc.filter(function(x){return x.id===b.dataset.id})[0];if(ve)nav.openSheet(ve)}
  else if(a==='vverfat'){nav.verCartao(b.dataset.id,b.dataset.ym)}
});
$('#view-home').addEventListener('input',function(e){nav.contaInput(e)});
$('#view-home').addEventListener('change',function(e){if(e.target.dataset.f==='ktipo')nav.mudarTipo(e.target,renderHome)});
/* atualizar o valor de um investimento: a diferença vira rendimento */
$('#view-home').addEventListener('submit',function(e){
  e.preventDefault();var f=e.target.closest('form.upd');if(f)nav.updSubmit(f);
});
/* Início, "Cartões de crédito": a fatura do mês de cada cartão; no mês atual, também a anterior se ainda estiver aberta */
export function faturasCard(){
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
/* pagamentos que quitam a fatura: os feitos para ela ou, se foi quitada por crédito, os mais recentes até cobrir o valor */
/* pagamentos pendentes de uma fatura (por exemplo, depois de Reabrir) */
export function pendPagFat(c,fy){var vm=vencYM(c,fy);return S.lanc.filter(function(l){return l.tipo==='t'&&l.para===c.id&&l.pend&&(l.fat?l.fat===fy:l.data.slice(0,7)===vm)})}
/* pendente = ainda não aconteceu, do mês na tela, mais os atrasados de meses anteriores. Compra no cartão fica na fatura;
   se a fatura já tem pagamento lançado (pendente), aparece o pagamento no lugar dela */
var pTipo='d';
export function pendItens(tp){
  var hj=todayISO(),ini=cur+'-01',out=[];
  S.lanc.forEach(function(l){if(l.est||isReal(l))return;var co=contaById(l.conta),pa=l.tipo==='t'?contaById(l.para):null;
    var ok=tp==='r'?l.tipo==='r':(l.tipo==='d'&&!(co&&co.tipo==='cartao'))||(l.tipo==='t'&&pa&&pa.tipo==='cartao');
    if(ok&&(mesOrc(l)===cur||(l.pend&&l.data<ini&&l.data<hj)))out.push({l:l,d:l.data,v:l.valor})});
  if(tp==='d')S.contas.forEach(function(c){if(c.tipo!=='cartao')return;[fechaDoVenc(c,ymAdd(cur,-1)),fechaDoVenc(c,cur)].forEach(function(fy,i,arr){if(i&&fy===arr[0])return;
    var falta=faturaTotal(c,fy)-pagoDe(c,fy),ve=datasFatura(c,fy).ve;
    if(falta>0.005&&!pendPagFat(c,fy).length&&(i||ve<hj))out.push({c:c,fy:fy,d:ve,v:falta})})});
  return out.sort(function(a,b){return a.d<b.d?-1:a.d>b.d?1:0});
}
export function pendCard(){
  if(!pendItens('r').length&&!pendItens('d').length)return'';
  var hj=todayISO(),tile=function(tp){var L=pendItens(tp),tot=0,atr=0;L.forEach(function(x){tot+=x.v;if(x.d<hj)atr++});
    var q=L.length?L.length+(tp==='r'?(L.length>1?' receitas':' receita'):(L.length>1?' contas':' conta')):'em dia';
    return'<button type="button" class="bal-it" data-pv="'+tp+'" aria-label="Ver '+(tp==='r'?'o que falta receber':'o que falta pagar')+'"><div><div class="l">'+(tp==='r'?'A receber':'A pagar')+'</div><div class="bal-n '+(tp==='r'?'pos':'neg')+'">'+money(tot)+'</div>'+
      '<div class="tl"><span>'+q+'</span>'+(atr?'<b class="late">'+atr+(atr>1?' atrasadas':' atrasada')+'</b>':'')+'</div></div></button>'};
  return'<div class="bal-row pend2">'+tile('r')+tile('d')+'</div>';
}
export function abrirPend(tp){pTipo=tp;renderPend();$('#psheet').scrollTop=0;$('#psheet').classList.add('on');$('#backdrop').classList.add('on');history.pushState({sheet:1},'')}
export function renderPend(){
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
  if(b&&b.dataset.act==='ppagar'){var l=S.lanc.filter(function(x){return x.id===b.dataset.id})[0];if(l){delete l.pend;if(l.data>todayISO())l.pg=true;if(l.tipo==='d')l.vc=true;save();renderPend();nav.render();toast(l.tipo==='r'?'Marcado como recebido':'Marcado como pago')}return}
  if(b&&b.dataset.act==='pfat'){$('#psheet').classList.remove('on');nav.pagarFatura(b.dataset.id,b.dataset.fat);return}
  if(b&&b.dataset.act==='pverfat'){nav.hideSheet();nav.verCartao(b.dataset.id,b.dataset.ym);return}
  /* tocar num lançamento: fecha esta janela e abre a edição (o clique segue para o Editar) */
  if(e.target.closest('button.ex'))$('#psheet').classList.remove('on');
});
