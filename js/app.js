/* Tetto — app: inicializa o app e cuida da casca comum a todas as abas (cabeçalho, abas,
   diálogos, janelas de baixo, botão Voltar, seletor de ícone e listas de opções).
   As abas ficam nos próprios módulos; os dados ficam só no aparelho (localStorage). */
import {COLORS,ICONS,BANCOS,bancoI,svgI,$,esc,todayISO,dShort,ymNow,ymAdd,ymLabel,daysIn,parseNum,showNum} from './base.js';
import {S,setS,cur,mode,tab,setCur,setMode,setAba} from './estado.js';
import {load,gravar,migrarCartoes,ensureRecs,migrarFixos,save,quandoFalharGravar} from './dados.js';
import {OCULTO_KEY,oculto,money,reindex,catById,contaIcon} from './calculos.js';
import {st,toast} from './ui.js';
import {bkAtraso,renderMore} from './ajustes.js';
import {registrarNav} from './nav.js';
import {renderHome} from './inicio.js';
import {abrirGerir,contaInput,descartarRascunho,kEdit,mudarTipo,novaConta,pagarFatura,renderCards,renderGerir,rmConta,setKEdit,setKSel,updSubmit,verCartao} from './cartoes.js';
import {bGrp,limparSelecoes,renderBudget,bView,dMode} from './orcamento.js';
import {abrirExtrato,renderList,xView,xf} from './lancamentos.js';
import {catForm,fT,openSheet} from './formulario.js';
'use strict';
/* aviso quando o navegador recusa gravar (dados.js só grava; a tela fica aqui) */
quandoFalharGravar(function(){info('Não foi possível salvar','O navegador recusou guardar os dados neste aparelho. Faça um backup agora em Ajustes.')});
/* ações que as abas pedem ao app (ver nav.js) */
registrarNav({render:render,setTab:setTab,dialog:dialog,ask:ask,info:info,openSheet:openSheet,hideSheet:hideSheet,closeSheet:closeSheet,openPicker:openPicker,
  abrirGerir:abrirGerir,novaConta:novaConta,rmConta:rmConta,contaInput:contaInput,mudarTipo:mudarTipo,updSubmit:updSubmit,pagarFatura:pagarFatura,
  abrirExtrato:abrirExtrato,verCartao:verCartao,catForm:catForm,tituloAba:tituloAba});
document.addEventListener('focusout',function(e){var t=e.target;if(!t||t.tagName!=='INPUT'||t.inputMode!=='decimal'||!/^\s*-?[\d.,]+\s*$/.test(t.value))return;var v=parseNum(t.value);if(!isNaN(v))t.value=showNum(v)});

setS(load());
if(migrarCartoes())save();
reindex();var mgF=migrarFixos();if(ensureRecs()||mgF)save();

reindex();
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

/* ---------- diálogos: aviso e confirmação ---------- */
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

/* ---------- janelas de baixo e botão Voltar do celular ---------- */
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
$('#backdrop').addEventListener('click',closeSheet);
document.addEventListener('click',function(e){
  var b=e.target.closest('button.ex');if(!b)return;
  var l=S.lanc.filter(function(x){return x.id===b.dataset.id})[0];if(!l)return;
  if(l.tipo==='a'){ask('Excluir esta atualização de valor?','Rendimento de '+money(l.valor)+' em '+dShort(l.data)+'.','Excluir',function(){S.lanc=S.lanc.filter(function(x){return x.id!==l.id});save();render();toast('Atualização excluída')});return}
  openSheet(l);
});

/* ---------- abas ---------- */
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
