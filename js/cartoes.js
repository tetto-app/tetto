/* Tetto — aba Cartões (faturas, pagamentos e compras de cada cartão) e a edição de contas, investimentos e cartões. */
'use strict';
import {$,CHEV,chipsAtivo,dShort,esc,parseNum,showNum,svgI,todayISO,uid,ymAdd,ymLabel,ymNow} from './base.js';
import {S,cur,setCur,tab} from './estado.js';
import {save} from './dados.js';
import {cicloDe,cicloL,contaById,contaIcon,datasFatura,devFatura,faltaFat,faturaNome,faturaPartes,faturaTotal,fechaDoVenc,isReal,money,pagoDe,pagosFatura,reindex,saldoConta,sitPalavra,situacaoFatura,vencYM} from './calculos.js';
import {cap1,focusLast,iconBtn,lItem,sortL,st,toast} from './ui.js';
import {pendPagFat,renderHome} from './inicio.js';
import {nav} from './nav.js';

export function fatOpts(c,sel,semId){
  var at=cicloDe(c,todayISO()),L=[];
  for(var k=-3;k<=3;k++){var y=ymAdd(at,k);if(k===0||y===sel||faturaTotal(c,y)>0)L.push(y)}
  return L.map(function(y){var t=faturaTotal(c,y),f=faltaFat(c,y,semId);
    return'<option value="'+y+'"'+(y===sel?' selected':'')+'>'+cap1(faturaNome(c,y))+(y===at?' (aberta)':'')+' · '+(t<=0?'sem compras':f<=0?'paga':'falta '+money(f))+'</option>'}).join('');
}
/* datas da fatura no Início: fechamento e vencimento; a situação fica embaixo do valor */
/* botão da fatura (Pagar ou Reabrir) na aba Cartões */
export function cardAcao(c){var fy=fechaDoVenc(c,cur),tt=faturaTotal(c,fy),falta=Math.max(0,tt-pagoDe(c,fy));
  /* aberta: cinza; fechada: azul (hora de pagar); atrasada: vermelho (urgente) */
  var w=sitPalavra(situacaoFatura(c,fy)),urg=w==='fechada'?' urgf':w==='atrasada'?' urga':'';
  if(falta>0.005&&tt>0)return '<button type="button" class="chip apchip'+urg+'" data-act="kpay" data-id="'+c.id+'">Pagar</button>';
  if(tt>0)return '<button type="button" class="chip apchip apsec" data-act="kreopen" data-id="'+c.id+'">Reabrir</button>';
  return ''}
/* edição de uma conta ou investimento numa janela por cima do Início (gerId = qual) */
export var gerId=null,gerNovo=false,gerIni=false;
/* conta, investimento ou cartão recém-criado: só fica salvo ao tocar em Concluir; fechar de outro jeito descarta */
export var rascunho=null;
export function descartarRascunho(){if(!rascunho)return;var id=rascunho;rascunho=null;var i=S.contas.findIndex(function(c){return c.id===id});if(i>=0){S.contas.splice(i,1);save();reindex()}}
/* conta ou investimento novo pelo Início: vira rascunho até tocar em Concluir */
export function novaConta(inv){var nc0={id:uid(),nome:inv?'Novo investimento':'Nova conta',tipo:inv?'invest':'conta',saldoIni:0};S.contas.push(nc0);save();rascunho=nc0.id;renderHome();abrirGerir({id:nc0.id,foco:true})}
export function novoCartao(){var nk={id:uid(),nome:'Novo cartão',tipo:'cartao',saldoIni:0};S.contas.push(nk);save();kSel=null;
  if(tab!=='cards')nav.setTab('cards');else nav.render();rascunho=nk.id;abrirGerir({id:nk.id,foco:true})}
export function renderGerir(){
  var c=contaById(gerId);if(!c){nav.closeSheet();return}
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
export function abrirGerir(opts){
  opts=opts||{};
  if(opts.novoInv){var ni={id:uid(),nome:'Novo investimento',tipo:'invest',saldoIni:0};S.contas.push(ni);save();rascunho=ni.id;opts.id=ni.id;opts.foco=true}
  gerId=opts.id;gerNovo=!!opts.foco;gerIni=false;
  renderGerir();$('#msheet').scrollTop=0;$('#msheet').classList.add('on');$('#backdrop').classList.add('on');
  if(opts.replace)history.replaceState({sheet:1},'');else history.pushState({sheet:1},'');
  if(opts.foco)focusLast($('#mBody'),'[data-f=knome]');
}
export var mb=$('#mBody');
mb.addEventListener('input',contaInput);
mb.addEventListener('input',function(e){var f=e.target.closest('form.upd');if(f)updPrev(f)});
mb.addEventListener('change',function(e){if(e.target.dataset.f==='ktipo')mudarTipo(e.target,renderGerir)});
mb.addEventListener('submit',function(e){e.preventDefault();var f=e.target.closest('form.upd');if(f){updPrev(f);if(document.activeElement)document.activeElement.blur()}});
mb.addEventListener('click',function(e){
  var b=e.target.closest('[data-act]');if(!b)return;var a=b.dataset.act;
  if(a==='hdone'){var uf=mb.querySelector('form.upd');if(uf&&uf.querySelector('input').value.trim()&&updSubmit(uf)===false)return;
    rascunho=null;nav.closeSheet();nav.render();return}
  if(a==='gini'){gerIni=true;renderGerir();focusLast(mb,'[data-f=kini]');return}
  if(a==='iapl'||a==='ires'){$('#msheet').classList.remove('on');$('#acts').classList.add('on');
    if(a==='iapl')nav.openSheet(null,'i',{para:b.dataset.id});else nav.openSheet(null,'res',{conta:b.dataset.id});return}
  if(a==='pickc'){nav.openPicker('conta',Number(b.closest('[data-k]').dataset.k));return}
  if(a==='rmconta'){rmConta(Number(b.closest('[data-k]').dataset.k),function(){nav.closeSheet();nav.render()});return}
});
/* trocar o tipo (conta, dinheiro, investimento) com as checagens necessárias */
export function mudarTipo(t,depois){
  var c=S.contas[Number(t.closest('[data-k]').dataset.k)],comum=c.tipo==='conta'||c.tipo==='carteira';
  if(t.value==='invest'&&comum&&contasComuns()<=1){nav.info('Não dá para mudar','É preciso ter pelo menos uma conta bancária ou de dinheiro.');t.value=c.tipo;return}
  if(t.value==='invest'&&S.lanc.some(function(l){return(l.tipo==='d'||l.tipo==='r')&&l.conta===c.id})){nav.info('Não dá para mudar','Essa conta tem receitas ou despesas lançadas. Investimentos só recebem aplicações, resgates e rendimentos.');t.value=c.tipo;return}
  c.tipo=t.value;save();depois();
}
export function updSubmit(f){
  var id=f.dataset.id,v=parseNum(f.querySelector('input').value),aj=f.dataset.kind==='ajuste';
  /* reajuste: a diferença vira "Ajuste de saldo" hoje (nem receita nem despesa) */
  if(isNaN(v)||(!aj&&v<0)){toast(aj?'Informe o saldo real da conta hoje':'Informe quanto o investimento vale hoje');return false}
  var d=Math.round((v-saldoConta(id))*100)/100;
  if(Math.abs(d)<0.005)return true;
  S.lanc.push({id:uid(),ts:Date.now(),tipo:'a',valor:d,data:todayISO(),conta:id,desc:aj?'Ajuste de saldo':d>=0?'Rendimento':'Desvalorização'});
  save();renderHome();if($('#msheet').classList.contains('on'))renderGerir();toast(aj?'Saldo ajustado em '+(d>0?'+ ':'− ')+money(Math.abs(d)):(d>=0?'Rendimento de ':'Variação de ')+money(d)+' registrado');return true;
}

export function contasComuns(){return S.contas.filter(function(c){return c.tipo==='conta'||c.tipo==='carteira'}).length}
export function rmConta(i,depois){
  var c=S.contas[i];
  if((c.tipo==='conta'||c.tipo==='carteira')&&contasComuns()<=1){nav.info('Não dá para excluir','É preciso ter pelo menos uma conta bancária ou de dinheiro.');return}
  var n=S.lanc.filter(function(l){return l.conta===c.id||l.para===c.id}).length;
  if(n){nav.info('Não dá para excluir','"'+c.nome+'" tem '+n+' lançamentos. Mude a conta desses lançamentos ou exclua-os antes.');return}
  nav.ask('Excluir "'+c.nome+'"?','Essa ação não pode ser desfeita.','Excluir',function(){S.contas.splice(S.contas.indexOf(c),1);save();depois();toast('Excluído')});
}
export function contaInput(e){
  var t=e.target,box=t.closest('[data-k]');if(!box)return;var c=S.contas[Number(box.dataset.k)],v,f=t.dataset.f;
  if(f==='knome')c.nome=t.value.trim()||'Conta';
  else if(f==='kini'){v=parseNum(t.value);c.saldoIni=isNaN(v)?0:v}
  else if(f==='kdev'){v=parseNum(t.value);c.saldoIni=isNaN(v)?0:-Math.abs(v);if(c.saldoIni<0){if(!c.devFat)c.devFat=cicloDe(c,todayISO())}else delete c.devFat}
  else if(f==='klim'){v=parseNum(t.value);if(isNaN(v)||v<=0)delete c.limite;else c.limite=v}
  else if(f==='kfec'||f==='kven'){v=parseInt(t.value,10);var k=f==='kfec'?'fecha':'vence';if(v>=1&&v<=31)c[k]=v;else delete c[k]}
  else return;
  save();
}
export function cardTop(c){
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
export function pagosDe(c,fy){var vm=vencYM(c,fy);return S.lanc.filter(function(l){return l.tipo==='t'&&l.para===c.id&&!l.pend&&(l.fat?l.fat===fy:l.data.slice(0,7)===vm)}).sort(sortL)}
export function pagosLinha(c,fy){
  var ps=pagosDe(c,fy);
  var tt=faturaTotal(c,fy),parcial=ps.length>1||(ps.length&&Math.abs(ps[0].valor-tt)>0.005);
  return ps.map(function(l){var co=contaById(l.conta);
    return '<button type="button" class="s linkish" data-act="vedit" data-id="'+l.id+'" style="display:block;background:none;border:0;padding:2px 0;text-align:left">'+(parcial?'Pago '+money(l.valor)+' em ':'Paga em ')+dShort(l.data)+(co?' com '+esc(co.nome):'')+'</button>'}).join('');
}
/* compras da fatura do mês */
export function cardMore(c){
  var fy=fechaDoVenc(c,cur),vm=vencYM(c,fy);
  var compras=S.lanc.filter(function(l){return l.tipo==='d'&&l.conta===c.id&&cicloL(c,l)===fy}).sort(sortL);
  return compras.length?compras.map(lItem).join(''):'<div class="empty">Nenhuma compra nesta fatura.</div>';
}
export function pagarFatura(cid,fy){var c=contaById(cid);if(!c)return;var pp=pendPagFat(c,fy);
  if(!pp.length){nav.openSheet(null,'pf',{para:c.id,desc:'Pagamento da fatura',fat:fy});return}
  var tot=pp.reduce(function(t,l){return t+l.valor},0),nms=[];
  pp.forEach(function(l){var co=contaById(l.conta),n=co?co.nome:'?';if(nms.indexOf(n)<0)nms.push(n)});
  /* pagar com outra conta SUBSTITUI o pendente (senão ele fica sobrando em Pendentes e a fatura conta como paga duas vezes) */
  nav.dialog('Já existe pagamento pendente','Esta fatura já tem '+(pp.length>1?pp.length+' pagamentos pendentes':'um pagamento pendente')+' de '+money(tot)+' pela '+nms.join(' e ')+'. Marcar como pago? Se pagar com outra conta, '+(pp.length>1?'os pendentes serão substituídos.':'o pendente será substituído.'),[{t:'Marcar como pago',cls:'primary',v:'ok'},{t:'Pagar com outra conta',cls:'ghost',v:'novo'},{t:'Cancelar',cls:'ghost',v:false}],function(v){
    if(v==='ok'){pp.forEach(function(l){delete l.pend;if(l.data>todayISO())l.pg=true});save();nav.render();toast('Marcado como pago')}
    else if(v==='novo')nav.openSheet(null,'pf',{para:c.id,desc:'Pagamento da fatura',fat:fy,subst:pp.map(function(l){return l.id})})})}
export function pagsDaFatura(c,fy){
  var hj=todayISO(),vm=vencYM(c,fy),real=function(l){return l.tipo==='t'&&l.para===c.id&&isReal(l)};
  var d=S.lanc.filter(function(l){return real(l)&&(l.fat?l.fat===fy:l.data.slice(0,7)===vm)});
  if(d.length)return d;
  /* crédito: só pagamentos sem fatura escolhida ou que passaram do total da fatura deles */
  var falta=pagoDe(c,fy),L=S.lanc.filter(function(l){return real(l)&&(!l.fat||faturaTotal(c,l.fat)<l.valor-0.005)}).sort(function(a,b){return b.data<a.data?-1:b.data>a.data?1:(b.ts||0)-(a.ts||0)}),r=[];
  for(var i=0;i<L.length&&falta>0.005;i++){r.push(L[i]);falta-=L[i].valor}
  return r;
}
export function nLancFat(c){var fy=fechaDoVenc(c,cur);return S.lanc.filter(function(l){return l.tipo==='d'&&l.conta===c.id&&cicloL(c,l)===fy}).length}
export function cardsSummary(cards){
  var T=0;cards.forEach(function(c){T+=faturaPartes(c,fechaDoVenc(c,cur)).t});
  return'<div class="rl" style="padding:6px 4px 10px"><span class="s">Total das faturas de '+esc(ymLabel(cur).toLowerCase())+'</span><b>'+money(T)+'</b></div>';
}
export function cardEditRow(c,i){
  return'<div class="ssub" data-k="'+i+'"><div class="row">'+iconBtn(c)+'<input data-f="knome" value="'+esc(c.nome)+'" maxlength="30" aria-label="Nome do cartão"><button type="button" class="x" data-act="rmconta" aria-label="Excluir cartão">✕</button></div>'+
    '<div class="fbox"><label>Limite<input data-f="klim" inputmode="decimal" value="'+showNum(c.limite)+'" placeholder="R$ 0,00"></label>'+
    '<label>Fecha no dia<input data-f="kfec" inputmode="numeric" value="'+(c.fecha||'')+'" placeholder="ex.: 5"></label>'+
    '<label>Vence no dia<input data-f="kven" inputmode="numeric" value="'+(c.vence||'')+'" placeholder="ex.: 12"></label></div>'+
    '<div class="fbox"><label>Já devia ao começar<input data-f="kdev" inputmode="decimal" value="'+showNum(-c.saldoIni||null)+'" placeholder="R$ 0,00"></label></div>'+
    '<div class="s kdevn">Fatura em aberto no dia em que você começou a usar o Tetto.</div></div>';
}
/* aba Cartões: a fatura do mês de cada cartão e as compras; tocar no cartão edita (kEdit = id) */
export var kSel=null;
/* cartão em edição na aba Cartões (id) ou false */
export var kEdit=false;
/* trocam o estado da aba Cartões a partir de outros módulos */
export function setKSel(v){kSel=v}
export function setKEdit(v){kEdit=v}
export function renderCards(){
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
export var vk=$('#view-cards'),kAbertas={};
vk.addEventListener('click',function(e){
  var ks=e.target.closest('[data-ks]');if(ks){var sl=ks.parentNode.scrollLeft;kSel=ks.dataset.ks||null;renderCards();var sg=document.querySelector('.kseg');if(sg)sg.scrollLeft=sl;return}
  var b=e.target.closest('[data-act]');if(!b)return;var a=b.dataset.act;
  if(a==='pickc'){nav.openPicker('conta',Number(b.closest('[data-k]').dataset.k));return}
  if(a==='vedit'){var pe=S.lanc.filter(function(x){return x.id===b.dataset.id})[0];if(pe)nav.openSheet(pe);return}
  if(a==='kreopen'){var rc=contaById(b.dataset.id),fy=fechaDoVenc(rc,cur),ps=pagsDaFatura(rc,fy);if(!ps.length){toast('Nenhum pagamento para desfazer');return}
    nav.dialog('Reabrir '+faturaNome(rc,fy)+'?',ps.map(function(l){return money(l.valor)+' em '+dShort(l.data)}).join(', ')+(ps.length>1?' voltam':' volta')+' a ficar pendente. O valor volta para o saldo da conta, e você pode marcar como pago de novo em Lançamentos.',[{t:'Reabrir',cls:'danger',v:true},{t:'Cancelar',cls:'ghost',v:false}],function(ok){
      if(!ok)return;ps.forEach(function(l){l.pend=true});save();renderCards();toast('Fatura reaberta')});return}
  if(a==='kcomp'){kAbertas[b.dataset.id]=!kAbertas[b.dataset.id];renderCards();return}
  if(a==='kpay'){var c=contaById(b.dataset.id);pagarFatura(c.id,fechaDoVenc(c,cur));return}
  if(a==='kone'){abrirGerir({id:b.dataset.id});return}
  else if(a==='kdone'){rascunho=null;kEdit=false;$('#fab').hidden=false;nav.render();window.scrollTo(0,0);return}
  else if(a==='kadd'){novoCartao();return}
  else if(a==='rmconta'){rmConta(Number(b.closest('[data-k]').dataset.k),function(){kEdit=false;$('#fab').hidden=false;nav.render()});return}
  else return;
  renderCards();
});
vk.addEventListener('input',contaInput);

export var REND_DICA='Se o valor no app do banco for diferente, digite aqui: ao tocar em Concluir, a diferença entra como rendimento.';
export var AJ_DICA='Se o saldo no app do banco for diferente, digite aqui: ao tocar em Concluir, a diferença entra como "Ajuste de saldo" (não conta como receita nem despesa).';
/* prévia do rendimento enquanto digita */
export function updPrev(f){
  var p=f.querySelector('.updprev');if(!p)return;var raw=f.querySelector('input').value.trim(),v=parseNum(raw);
  var aj=f.dataset.kind==='ajuste';
  if(!raw||isNaN(v)){p.textContent=aj?AJ_DICA:REND_DICA;p.className='s updprev';return}
  var d=Math.round((v-saldoConta(f.dataset.id))*100)/100;
  if(Math.abs(d)<0.005){p.textContent='Igual ao valor no Tetto: nada a registrar.';p.className='s updprev';return}
  p.textContent='Ao tocar em Concluir, '+(d>0?'+ ':'− ')+money(Math.abs(d))+' entra como '+(aj?'ajuste de saldo':d>0?'rendimento':'desvalorização')+'.';p.className='s updprev '+(d>0?'pos':'neg');
}
export function invDetail(c){
  var apl=c.saldoIni,rend=0;
  S.lanc.forEach(function(l){if(l.tipo==='t'){if(l.para===c.id)apl+=l.valor;if(l.conta===c.id)apl-=l.valor}else if(l.tipo==='a'&&l.conta===c.id)rend+=l.valor});
  var pr=apl>0?rend/apl*100:null;
  /* a janela do investimento só cuida dele; aplicar é pelo + → Investir */
  return'<div class="s" style="margin-top:4px">Aplicado '+money(apl)+' · rendimento <span class="'+(rend<0?'neg':'pos')+'">'+(rend>0?'+ ':'')+money(rend)+'</span>'+(pr!=null?' ('+(pr>0?'+':'')+pr.toFixed(1).replace('.',',')+'%)':'')+'</div>'+
    '<form class="upd fbox" data-id="'+c.id+'" autocomplete="off"><label>Valor no banco hoje<input inputmode="decimal" placeholder="Digitar valor" aria-label="Valor no banco hoje"></label><div class="s updprev">'+REND_DICA+'</div></form>'+
    '<button type="button" class="btn ghost sm" data-act="ires" data-id="'+c.id+'" style="margin-top:14px">Resgatar</button>';
}
export function verCartao(id,ym){if(ym)setCur(ym);kSel=id;nav.setTab('cards')}
