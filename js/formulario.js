/* Tetto — formulário do +: menu de ações, lançar e editar (despesa, receita, compra no cartão, investir, transferir, pagar fatura), categorias e a calculadora do valor. */
'use strict';
import {$,COLORS,GN,ICONS,MESES,dShort,daysIn,esc,isISO,pad,parseNum,showNum,svgI,todayISO,uid,ymAdd,ymLabel,ymShort} from './base.js';
import {S,cur} from './estado.js';
import {ensureRecs,mkCat,mkSub,recPos,save,str} from './dados.js';
import {agg,baseFor,capFor,catById,catCap,cicloDe,cicloL,contaById,contaIcon,curSym,datasFatura,faltaFat,fatPadrao,fatSit,faturaNome,faturaTotal,limiteRegra,mesOrc,money,reindex,setBase,subIdx} from './calculos.js';
import {cap1,toast} from './ui.js';
import {abrirGerir,fatOpts,pagarFatura} from './cartoes.js';
import {nav} from './nav.js';

export var preRep=false;
/* cada ação mostra só os campos dela */
export var MODES={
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
export var fParMode=null,fRecMode=null,fRef=null,fForce=false,fRec=false,fM='d',fT='d',fCat=null,fSub=null,editId=null,fPago=true,fPagoMan=false,fFat=null;
export function modeOf(l){
  var co=contaById(l.conta),pa=contaById(l.para);
  if(l.tipo==='r')return'r';
  if(l.tipo==='d')return l.est?'est':co&&co.tipo==='cartao'?'c':'d';
  if(pa&&pa.tipo==='invest'&&!(co&&co.tipo==='invest'))return'i';
  if(co&&co.tipo==='invest')return'res';
  if(pa&&pa.tipo==='cartao')return'pf';
  return't';
}
export function contaOptsT(types,sel){
  var L=S.contas.filter(function(c){return types.indexOf(c.tipo)>=0}),keep=contaById(sel);
  if(keep&&L.indexOf(keep)<0)L.push(keep);
  if(!L.some(function(c){return c.id===sel}))sel=L.length?L[0].id:null;
  return L.map(function(c){return'<option value="'+c.id+'"'+(c.id===sel?' selected':'')+' data-ic="'+esc(contaIcon(c))+'">'+esc(c.nome)+'</option>'}).join('');
}
export function renderSheet(){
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
export function catForm(c,o){
  o=o||{};var tipo=o.tipo||(c?c.tipo:fT),desp=tipo==='d',novo=!c,orc=!!o.orc;
  var nome=o.nome!=null?o.nome:(c?c.nome:''),g=o.g||(c?(c.grupo||'d'):'n'),ic=o.ic||(c?c.icon:'🏷️');
  /* teto "só neste mês" fica em sub.mes[ym] (capFor já usa); categoria ligada a um lançamento fixo não tem essa opção */
  var s0=c&&desp?c.subs[0]:null,fx=!!(s0&&s0.modo==='fixo'),soMes=o.soMes!=null?o.soMes:!!(s0&&!fx&&typeof s0.mes[cur]==='number');
  var tv=o.teto!=null?o.teto:(c&&desp?showNum(capFor(s0,cur)||null):'');
  var FX=orc?['n','d','p']:['n','d'];if(FX.indexOf(g)<0)g='n';
  var h='<div class="cfrow"><button type="button" class="ico" id="cfIco" data-ic="'+esc(ic)+'" aria-label="Trocar ícone">'+svgI(ic)+'</button>'+
    '<label class="cfl cfn">Nome<input id="cfNome" maxlength="30" enterkeyhint="done" value="'+esc(nome)+'" placeholder="'+(desp?'Ex.: Pet':'Ex.: Freelas')+'"></label>'+
    (desp?'<label class="cfl cft"><span id="cfTetoL">'+(g==='p'?'Meta':'Teto')+'/mês</span><input id="cfTeto" inputmode="decimal" enterkeyhint="done" value="'+esc(tv)+'" placeholder="0,00"></label>':'')+'</div>'+
    '<div class="emogrid cfgrid" id="cfGrid" hidden>'+ICONS.map(function(x){return'<button type="button" class="'+(x===ic?'on':'')+'" data-ci="'+x+'" aria-label="'+x+'">'+svgI(x)+'</button>'}).join('')+'</div>'+
    (desp?'<label class="cfl cfgl">Faixa da regra<select id="cfGs">'+FX.map(function(k){return'<option value="'+k+'"'+(k===g?' selected':'')+'>'+GN[k]+'</option>'}).join('')+'</select></label>':'')+
    (desp?'<div class="s cfresta" id="cfResta" data-id="'+(c?c.id:'')+'"></div>'+(fx?'<div class="s cfvale">'+(g==='p'?'Meta':'Teto')+' vale a partir de '+esc(ymLabel(cur).toLowerCase())+(orc?'':'; é opcional e pode ser mudado no Orçamento')+'.</div>':
      '<div class="cfmes" id="cfMes" role="group" aria-label="Quando vale"><span class="s">Vale</span><button type="button" data-cm="todo" class="'+(soMes?'':'on')+'" aria-pressed="'+!soMes+'">A partir de '+ymShort(cur)+'</button><button type="button" data-cm="so" class="'+(soMes?'on':'')+'" aria-pressed="'+soMes+'">Só em '+ymShort(cur)+'</button></div>'+(orc?'':'<div class="s cfvale">É opcional e pode ser mudado no Orçamento.</div>')):'');
  var B=[{t:'Salvar',cls:'primary',v:'ok'}];if((orc||!desp)&&!novo)B.push({t:'Excluir categoria',cls:'ghost dz',v:'rm'});
  nav.dialog(novo?(desp?'Nova categoria de despesa':'Nova categoria de receita'):'Editar categoria',{html:h},B,function(v){
    if(v==='rm'){if(orc)rmCat(c);else rmCatLista(c,o.volta);return}
    if(v!=='ok')return;
    var nm=($('#cfNome').value||'').trim(),gb=$('#cfGs'),gg=gb?gb.value:null,ni=$('#cfIco').dataset.ic,ti=$('#cfTeto'),tvs=ti?ti.value:null;
    var cmb=$('#cfMes .on'),so=!!(cmb&&cmb.dataset.cm==='so');
    var de={tipo:tipo,orc:orc,nome:nm,g:gg,ic:ni,teto:tvs,soMes:so,volta:o.volta,voltaNovo:o.voltaNovo};
    if(!nm){toast('Digite o nome da categoria');catForm(c,de);return}
    var dup=S.cats.some(function(x){return x!==c&&x.tipo===tipo&&x.nome.toLowerCase()===nm.toLowerCase()});
    if(dup){toast('Já existe uma categoria com esse nome');catForm(c,de);return}
    if(novo){c=mkCat(tipo,nm,ni,COLORS[S.cats.length%COLORS.length],desp?gg:null,[mkSub('Geral','teto')]);c.subs[0].hist=[{from:cur,v:0}];S.cats.push(c)}
    else{c.nome=nm;c.icon=ni;if(desp)c.grupo=gg}
    if(ti){var tn=parseNum(tvs),sb=c.subs[0];tn=isNaN(tn)||tn<0?0:tn;
      /* só neste mês: guarda o valor do mês e não mexe nos outros; a partir de: muda daqui em diante e tira a exceção deste mês */
      if(so&&sb.modo!=='fixo')sb.mes[cur]=tn;else{setBase(sb,cur,tn);delete sb.mes[cur]}}
    reindex();save();
    if(orc)nav.render();else{if(novo){fCat=c.id;fSub=null}renderSheet()}
    toast(novo?'Categoria criada':so&&ti?'Valor só de '+ymShort(cur)+' salvo':'Categoria atualizada');
    /* editada pela lista: volta para a lista, ainda no modo Editar */
    if(!novo&&o.volta)o.volta();
  },function(){/* fechou sem salvar: volta para a lista de onde veio */if(o.volta)o.volta();else if(o.voltaNovo)o.voltaNovo()});
  updResta();
  setTimeout(function(){var i=$('#cfNome');if(i&&novo)i.focus()},50);
}
/* no formulário de categoria: quanto resta na faixa da regra, já contando o teto digitado */
export function updResta(){
  var el=$('#cfResta'),gs=$('#cfGs');if(!el||!gs)return;
  var g=gs.value,a=agg(cur),rec=a.rec+a.recP,P=g==='p';
  if(!(rec>0)){el.innerHTML='Lance a receita do mês para ver quanto resta em '+GN[g]+'.';return}
  var alvo=S.config.rule[g]/100*rec,plan=0,id=el.dataset.id,tv=parseNum($('#cfTeto')?$('#cfTeto').value:'');
  S.cats.forEach(function(x){if(x.tipo==='d'&&(x.grupo||'d')===g&&x.id!==id)plan+=catCap(x,cur)});
  var r=alvo-plan-(isNaN(tv)?0:tv);
  el.innerHTML=GN[g]+': '+(P?(r>0.005?'falta <b class="warn">'+money(r)+'</b> para a meta':'<b class="ok">meta coberta</b>'):(r>=-0.005?'resta <b class="ok">'+money(r)+'</b> para distribuir':'passa <b class="bad">'+money(-r)+'</b> do limite'));
}
$('#dlgM').addEventListener('input',function(e){if(e.target.id==='cfTeto')updResta()});
$('#dlgM').addEventListener('click',function(e){var b=e.target.closest('[data-cm]');if(!b)return;b.parentNode.querySelectorAll('[data-cm]').forEach(function(x){var on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)})});
/* excluir categoria (apaga também os lançamentos dela, com confirmação) */
export function rmCat(c,depois,volta){
  if(S.cats.filter(function(x){return x.tipo===c.tipo}).length<=1){nav.info('Não dá para excluir','É preciso ter pelo menos uma categoria de '+(c.tipo==='d'?'despesa':'receita')+'.',volta);return}
  var n=S.lanc.filter(function(l){return l.cat===c.id}).length;
  nav.ask('Excluir "'+c.nome+'"?','A categoria será apagada.'+(n?' Os '+n+' lançamentos dela também.':''),'Excluir',function(){
    S.cats.splice(S.cats.indexOf(c),1);S.lanc=S.lanc.filter(function(l){return l.cat!==c.id});S.recs=S.recs.filter(function(r){return r.cat!==c.id});reindex();save();
    if(depois)depois();else{$('#fab').hidden=false;nav.render()}toast('Categoria excluída')},volta);
}
/* excluir pela lista do lançamento (categorias de receita): o lançamento aberto continua; desistir volta para a lista */
export function rmCatLista(c,volta){
  var ed=editId&&S.lanc.filter(function(l){return l.id===editId})[0];
  if(ed&&ed.cat===c.id){nav.info('Não dá para excluir agora','Este lançamento usa "'+c.nome+'". Escolha outra categoria para ele, salve, e depois exclua.',volta);return}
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
export function updTeto(){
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
export function updParcHint(){
  var n=Number($('#fParc').value)||1,v=valorCampo(),el=$('#fParcHint');
  el.textContent=(n>1&&v>0)?n+'x de '+money(v/n)+' · uma parcela em cada fatura, a partir desta':'';
}
$('#fParc').addEventListener('change',function(){if(Number($('#fParc').value)>1)$('#fRep').value='0';renderSheet()});
/* "Por alguns meses": quantas vezes repetir (2 a 120) */
export function repQtd(){var n=Math.round(Number($('#fRepN').value)||0);return Math.max(2,Math.min(120,n||2))}
export function updRepHint(){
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
$('#fPagFat').addEventListener('click',function(){var b=this;nav.closeSheet();setTimeout(function(){pagarFatura(b.dataset.id,b.dataset.fat)},250)});
$('#fAmount').addEventListener('input',function(){if(!$('#fParcL').hidden)updParcHint();updTeto()});
/* transferir: origem e destino nunca iguais ao abrir ou ao trocar a origem */
export function outraPara(){if(fM!=='t')return;var p=$('#fPara'),de=$('#fConta').value;if(p.value!==de)return;var o=[].filter.call(p.options,function(x){return x.value!==de})[0];if(o)p.value=o.value}
$('#fConta').addEventListener('change',function(){if(fM==='c'||fM==='est')fFat=null;renderSheet();outraPara()});
/* compra no cartão: a fatura vem sugerida pela data e pode ser trocada */
export function fatCompra(c){
  var d=$('#fData').value,base=isISO(d)?cicloDe(c,d):cicloDe(c,todayISO()),sel=fFat||base,L=[];
  for(var k=-2;k<=3;k++)L.push(ymAdd(base,k));if(L.indexOf(sel)<0)L.push(sel);L.sort();
  $('#fFat').innerHTML=L.map(function(y){var dt=datasFatura(c,y);return'<option value="'+y+'"'+(y===sel?' selected':'')+'>'+cap1(faturaNome(c,y))+(y===base?' (pela data)':'')+'</option>'}).join('');
  var dt=datasFatura(c,sel),n=Number($('#fParc').value)||1;
  $('#fFatHint').textContent=(dt.ok?'Fecha '+dShort(dt.fe)+' · vence '+dShort(dt.ve)+'.':'Datas aproximadas: informe em Cartões o dia de fechamento e de vencimento deste cartão.')+(n>1&&!$('#fParcL').hidden?' Primeira parcela nesta fatura, as outras nas seguintes.':'');
}
export function updFatHint(c){var t=faturaTotal(c,fFat),f=faltaFat(c,fFat,editId);
  $('#fFatHint').textContent=t<=0?'Esta fatura não tem compras.':f<=0?'Esta fatura já está paga. O valor fica como crédito no cartão.':'Total '+money(t)+' · falta pagar '+money(f)}
/* ao trocar de fatura ou de cartão, sugere o valor que falta pagar */
export function sugerirFat(){var c=contaById($('#fPara').value);if(!c||c.tipo!=='cartao'||editId)return;var f=faltaFat(c,fFat);$('#fAmount').value=f>0?showNum(f):''}
$('#fFat').addEventListener('change',function(){fFat=$('#fFat').value;renderSheet();sugerirFat()});
$('#fData').addEventListener('change',function(){if(fM==='c'||fM==='est'){fFat=null;renderSheet()}});
$('#fPara').addEventListener('change',function(){fFat=null;renderSheet();sugerirFat()});
/* mesma data N meses depois (dia 31 vira o último dia do mês, quando preciso) */
export function addMonthsKeep(date,k){var ym=ymAdd(date.slice(0,7),k);return ym+'-'+pad(Math.min(+date.slice(8),daysIn(ym)))}
$('#fCats').addEventListener('change',function(e){fCat=e.target.value;fSub=null;renderSheet()});
/* conta feita sem eval: números no formato brasileiro e + − × ÷, com × e ÷ antes de + e − */
export function calcExpr(str){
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
export function valorCampo(){return calcExpr($('#fAmount').value)}
/* resolve a conta digitada e mostra o resultado no campo */
export function calcIgual(){var v=$('#fAmount').value;if(/[+−×÷*\/xX]|.-/.test(v)){var r=calcExpr(v);if(!isNaN(r)&&r>0)$('#fAmount').value=showNum(r)}$('#fCalcRes').textContent=''}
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
export var fSubst=null; /* pagamentos pendentes que o novo pagamento substitui (Pagar com outra conta) */
export function openSheet(l,m,pre){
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
$('#fab').addEventListener('click',function(){preRep=false;$('#actsTitle').textContent='O que você quer lançar?';$('#acts').classList.add('on');$('#backdrop').classList.add('on');history.pushState({sheet:1},'')});
$('#acts').addEventListener('click',function(e){
  var b=e.target.closest('[data-m]');if(!b)return;var m=b.dataset.m;
  var tem=function(tp){return S.contas.some(function(c){return c.tipo===tp})};
  if(m==='c'&&!tem('cartao')){nav.closeSheet();nav.setTab('cards');toast('Cadastre um cartão primeiro');return}
  if(m==='i'&&!tem('invest')){$('#acts').classList.remove('on');nav.setTab('home');abrirGerir({replace:true,novoInv:true});toast('Dê um nome ao investimento e toque em Concluir');return}
  openSheet(null,m);
});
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
      nav.dialog('Compra parcelada','Esta é a parcela '+oP.pn+' de '+oP.pt+'. A mudança vale para:',opP,function(v){if(v){fParMode=v;$('#sheet').requestSubmit()}});
      return;
    }
  }
  /* recorrente: ao mudar, pergunta se vale só para este mês ou também para os próximos */
  if(editId&&!fRecMode){var oR=S.lanc.filter(function(x){return x.id===editId})[0];
    if(oR&&oR.rec&&(Math.abs(oR.valor-o.valor)>0.005||oR.conta!==o.conta||(oR.desc||'')!==o.desc||oR.cat!==o.cat||oR.para!==o.para||oR.data.slice(8)!==o.data.slice(8))){
      nav.dialog('Lançamento recorrente','Este lançamento se repete todo mês. A mudança vale para:',[{t:'Só este mês',cls:'ghost',v:'one'},{t:'Este e os próximos',cls:'primary',v:'fut'},{t:'Cancelar',cls:'ghost'}],function(v){if(v){fRecMode=v;$('#sheet').requestSubmit()}});
      return;
    }
  }
  /* trava da regra: gasto que faz Necessidades ou Desejos passar do limite do mês só entra se você confirmar */
  if(fT==='d'&&!fForce&&fM!=='est'){
    var xg=subIdx[o.sub],gg=xg&&xg.c.grupo,ym0=mesOrc(o),v0=np>1?Math.round(amt/np*100)/100:o.valor,L0=gg?limiteRegra(gg,ym0,editId):null;
    /* na edição, só avisa se a mudança aumenta o gasto da faixa no mês (marcar como pago, por exemplo, não avisa) */
    var oE=editId?S.lanc.filter(function(x){return x.id===editId})[0]:null,xE=oE&&subIdx[oE.sub],antes=(oE&&oE.tipo==='d'&&xE&&xE.c.grupo===gg&&mesOrc(oE)===ym0)?oE.valor:0;
    if(L0&&v0>antes+0.005&&L0.usado+v0>L0.lim+0.005){
      nav.dialog('Passa do limite de '+GN[gg],'Com este gasto, '+GN[gg]+' chega a '+money(L0.usado+v0)+' em '+ymShort(ym0)+' (já contando os previstos). O limite da regra é '+money(L0.lim)+', '+S.config.rule[gg]+'% da receita do mês: fica '+money(L0.usado+v0-L0.lim)+' acima.',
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
  save();var was=editId;nav.closeSheet();nav.render();
  if(typeof msgE!=='undefined'&&msgE){toast(msgE);return}
  if(typeof msgR!=='undefined'&&msgR){fRecMode=null;toast(msgR);return}
  if(typeof msgP!=='undefined'&&msgP){toast(msgP);return}
  fRecMode=null;
  toast(rep?(was?'Agora se repete todo mês a partir de ':'Programado todo mês a partir de ')+ymShort(data.slice(0,7)):was?'Lançamento atualizado':np>1?'Compra em '+np+'x de '+money(amt/np)+' lançada':M.ok+(data.slice(0,7)!==cur?' em '+ymShort(data.slice(0,7)):''));
});
$('#fDel').addEventListener('click',function(){
  var l=S.lanc.filter(function(x){return x.id===editId})[0];if(!l)return;
  var feito=function(msg){save();nav.closeSheet();nav.render();toast(msg)};
  if(l.pt>1&&l.grp){
    var gr=S.lanc.filter(function(x){return x.grp===l.grp}),fut=gr.filter(function(x){return x.pn>=l.pn}),op=[{t:'Só esta parcela ('+l.pn+'/'+l.pt+')',cls:'ghost',v:'one'}];
    if(fut.length>1)op.push({t:'Esta e as seguintes ('+fut.length+' parcelas)',cls:'ghost',v:'fut'});
    op.push({t:'A compra inteira ('+gr.length+' parcelas)',cls:'danger',v:'all'},{t:'Cancelar',cls:'ghost'});
    nav.dialog('Excluir parcela','Esta é a parcela '+l.pn+' de '+l.pt+'. "Esta e as seguintes" serve para quando você quita a compra antes.',op,function(v){
      if(v==='all'){S.lanc=S.lanc.filter(function(x){return x.grp!==l.grp});feito('Compra parcelada excluída')}
      else if(v==='fut'){S.lanc=S.lanc.filter(function(x){return!(x.grp===l.grp&&x.pn>=l.pn)});feito(fut.length+' parcelas excluídas')}
      else{S.lanc=S.lanc.filter(function(x){return x.id!==l.id});feito('Parcela excluída')}
    });return;
  }
  if(l.rec){
    var r=S.recs.filter(function(x){return x.id===l.rec})[0],m=l.data.slice(0,7);
    nav.dialog('Excluir lançamento recorrente','Este lançamento se repete todo mês.',[{t:'Só o de '+ymShort(m),cls:'ghost',v:'one'},{t:'Este e os meses seguintes',cls:'danger',v:'fut'},{t:'Cancelar',cls:'ghost'}],function(v){
      if(v==='fut'){if(r)r.fim=ymAdd(m,-1);S.lanc=S.lanc.filter(function(x){return!(x.rec===l.rec&&x.data.slice(0,7)>=m)});feito('Repetição encerrada a partir de '+ymShort(m))}
      else{if(r)r.skip[m]=true;S.lanc=S.lanc.filter(function(x){return x.id!==l.id});feito('Lançamento excluído')}
    });return;
  }
  nav.ask('Excluir lançamento?','Essa ação não pode ser desfeita.','Excluir',function(){S.lanc=S.lanc.filter(function(x){return x.id!==l.id});feito('Lançamento excluído')});
});
