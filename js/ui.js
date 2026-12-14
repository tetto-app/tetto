/* Tetto — ui: peças de tela usadas por várias abas (avisos, itens de lançamento, linhas e cartões de resumo). */
'use strict';
import {$,CHEV,MESES,dShort,esc,svgI,todayISO} from './base.js';
import {recPos} from './dados.js';
import {cicloL,contaById,contaIcon,fatSit,faturaNome,isInv,isReal,mesOrc,money,nf,subIdx} from './calculos.js';

export function st(p){return p==null?'':p===Infinity?'warn':p>100?'bad':p>=70?'warn':'ok'}
export function toast(m){var t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(function(){t.classList.remove('on')},1700)}
export function cap1(s){return s.charAt(0).toUpperCase()+s.slice(1)}

export function lItem(l,noExt){if(noExt!==true)noExt=false;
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
export function tcard(f,rot,cls,feito,falta,rf,rp,so){
  var tot=feito+falta,tg=so?'div':'button';
  return(so?'<div class="bal-it so">':'<button type="button" class="bal-it" data-filtro="'+f+'" aria-label="Ver '+rot.toLowerCase()+' no extrato">')+'<div><div class="l">'+rot+'</div><div class="bal-n '+cls+'">'+money(tot)+'</div>'+
    
    '<div class="tl"><span>'+rf+'</span><b>'+money(feito)+'</b></div>'+(so?'<div class="tl"><span>'+rp+'</span><b>'+money(falta)+'</b></div>':'')+'</div></'+tg+'>'}
export function sortL(a,b){return a.data<b.data?1:a.data>b.data?-1:(b.ts||0)-(a.ts||0)}
/* attr (opcional): a linha vira um botão tocável, com seta */
export function simpleRow(ico,cor,nome,sub,val,cls,attr){var tg=attr?'button type="button" '+attr:'div',fe=attr?'button':'div';
  return'<div class="krow"><'+tg+' class="khead"><span class="ico" style="--cc:'+cor+'">'+svgI(ico)+'</span><span class="t"><div class="n">'+esc(nome)+'</div>'+(sub?'<div class="s">'+sub+'</div>':'')+'</span><span class="a '+(cls||'')+'">'+val+'</span>'+(attr?CHEV:'')+'</'+fe+'></div>'}

export function iconBtn(c){return'<button type="button" class="ico" data-act="pickc" style="--cc:var(--accent)" aria-label="Escolher ícone">'+svgI(contaIcon(c))+'</button>'}
export function focusLast(root,sel){var ins=root.querySelectorAll(sel);ins=ins[ins.length-1];if(ins){ins.focus();ins.select()}}

