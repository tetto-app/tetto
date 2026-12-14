/* Tetto — aba Ajustes: regra 50/30/20, tema, moeda, backup (salvar, compartilhar, importar) e exportação em planilha. */
'use strict';
import {$,CURRENCIES,GN,dShort,parseISO,parseNum,todayISO,uid,ymNow} from './base.js';
import {S,setCur,setS} from './estado.js';
import {clean,defaults,ensureRecs,migrarFixos,save} from './dados.js';
import {contaById,money,reindex,saldoConta,subIdx} from './calculos.js';
import {focusLast,toast} from './ui.js';
import {nav} from './nav.js';

/* tema escuro ou claro: preferência deste aparelho (fica fora dos dados e do backup) */
export var TEMA_KEY='tetto.tema';
export function temaAtual(){try{return localStorage.getItem(TEMA_KEY)==='claro'?'claro':'escuro'}catch(e){return'escuro'}}
export function aplicarTema(t){var r=document.documentElement;if(t==='claro')r.dataset.tema='claro';else delete r.dataset.tema;
  var m=document.querySelector('meta[name=theme-color]');if(m)m.content=t==='claro'?'#f2f4f7':'#0f1115';
  var cs=document.querySelector('meta[name=color-scheme]');if(cs)cs.content=t==='claro'?'light':'dark'}
aplicarTema(temaAtual());

export function fazerBackup(){S.config.lastBackup=todayISO();save();nav.render();download('tetto-backup-'+todayISO()+'.json',JSON.stringify(S,null,2),'application/json');toast('Backup salvo em Downloads')}
export function compartilharBackup(){
  /* abre o compartilhar do celular; se falhar, salva em Downloads e mostra o motivo */
  var dia=todayISO(),txt=JSON.stringify(S,null,2),ok=function(){S.config.lastBackup=dia;save();toast('Backup compartilhado');nav.render()};
  var falha=function(m){fazerBackup();nav.render();nav.info('Backup salvo em Downloads','O menu de compartilhar não abriu neste aparelho. Motivo: '+m)};
  if(!navigator.share)return falha('o navegador não tem a função de compartilhar');
  if(!navigator.canShare||typeof File!=='function')return falha('o navegador não compartilha arquivos');
  /* .txt primeiro: o Chrome do Android não aceita compartilhar .json; o app restaura os dois */
  var tenta=[['tetto-backup-'+dia+'.txt','text/plain'],['tetto-backup-'+dia+'.json','application/json']],arq=null,err='';
  for(var k=0;k<tenta.length&&!arq;k++){try{var f=new File([txt],tenta[k][0],{type:tenta[k][1]});if(navigator.canShare({files:[f]}))arq=f;else err='o navegador recusou o tipo de arquivo'}catch(e){err=(e&&(e.name+': '+e.message))||'erro'}}
  if(!arq)return falha(err);
  navigator.share({files:[arq],title:'Backup do Tetto'}).then(ok).catch(function(e){if(e&&e.name==='AbortError')return;falha((e&&(e.name+(e.message?': '+e.message:'')))||'erro desconhecido')});
}
export function diasEntre(a,b){return Math.round((parseISO(b)-parseISO(a))/864e5)}
/* backup atrasado: nunca feito ou há 30 dias ou mais (com pelo menos 5 lançamentos); vira um pontinho na aba Ajustes */
export function bkAtraso(){var hj=todayISO(),n=S.lanc.filter(function(l){return l.data<=hj}).length;if(n<5)return null;var lb=S.config.lastBackup;if(!lb)return{nunca:true};var d=diasEntre(lb,hj);return d>=30?{d:d}:null}
export function bkLinha(){var lb=S.config.lastBackup,d=lb?diasEntre(lb,todayISO()):0;
  return'<div class="bkult'+(bkAtraso()?' late':'')+'">Último backup: '+(lb?dShort(lb)+(d>0?' · há '+d+(d>1?' dias':' dia'):' · hoje'):'nunca')+'</div>'}
export function download(name,text,type){
  var blob=new Blob([text],{type:type}),a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();
  setTimeout(function(){URL.revokeObjectURL(a.href)},5000);
}
/* planilha: separador ";" e vírgula decimal (padrão do Excel em português), com acentos (BOM UTF-8) */
export function toCSV(){
  /* protege contra fórmulas no Excel, mas deixa número negativo (ex.: -50,00) como número */
  function cell(x){x=String(x==null?'':x);if(/^(?:[=+@\t\r]|-(?![0-9][0-9.,]*$))/.test(x))x="'"+x;return/[;"\n\r]/.test(x)?'"'+x.replace(/"/g,'""')+'"':x}
  var TL={d:'Despesa',r:'Receita',t:'Transferência',a:'Rendimento'},rows=[['Data','Tipo','Categoria','Grupo','Conta','Conta destino','Valor','Parcela','Descrição']];
  S.lanc.slice().sort(function(a,b){return a.data<b.data?-1:a.data>b.data?1:(a.ts||0)-(b.ts||0)}).forEach(function(l){
    var x=subIdx[l.sub],co=contaById(l.conta),pa=contaById(l.para),d=l.data.split('-');
    rows.push([d[2]+'/'+d[1]+'/'+d[0],TL[l.tipo],x?x.c.nome:'',x&&x.c.grupo?GN[x.c.grupo]:'',co?co.nome:'',pa?pa.nome:'',l.valor.toFixed(2).replace('.',','),l.pt>1?l.pn+'/'+l.pt:'',l.desc||'']);
  });
  return'﻿'+rows.map(function(r){return r.map(cell).join(';')}).join('\r\n');
}

export function updRule(){var R=S.config.rule,t=R.n+R.d+R.p,el=$('#ruleSum'),tt=$('#ruleTtl');if(tt)tt.textContent='Regra '+R.n+'/'+R.d+'/'+R.p;if(el)el.innerHTML='Total: <b class="'+(t===100?'ok':'warn')+'">'+t+'%</b>'+(t===100?'':' · o ideal é somar 100%')}
export function renderMore(){
  var h='',contas=[],invs=[],tc=0,ti=0;
  S.contas.forEach(function(c,i){if(c.tipo==='conta'||c.tipo==='carteira')contas.push([c,i]);else if(c.tipo==='invest')invs.push([c,i])});
  /* contas e investimentos são gerenciados no Início; cartões em Cartões; categorias no Orçamento */
  var R=S.config.rule;
  h+='<div class="sec">Ajustes</div><div class="card"><div class="ttl" id="ruleTtl">Regra '+R.n+'/'+R.d+'/'+R.p+'</div><div class="note" style="margin:0 0 4px">Quanto da receita do mês cada grupo pode usar. A regra clássica é 50/30/20; ajuste como preferir.</div><div class="grid3">'+
    ['n','d','p'].map(function(g){return'<label>'+GN[g]+' %<input data-r="'+g+'" inputmode="numeric" value="'+R[g]+'"></label>'}).join('')+'</div><div class="sum" id="ruleSum"></div></div>';
  var tm=temaAtual();
  h+='<div class="card"><div class="ttl">Tema</div><div class="mini" role="radiogroup" aria-label="Tema">'+[['escuro','Escuro'],['claro','Claro']].map(function(x){return'<button type="button" role="radio" aria-checked="'+(tm===x[0])+'" data-act="tema" data-t="'+x[0]+'"'+(tm===x[0]?' class="on"':'')+'>'+x[1]+'</button>'}).join('')+'</div></div>';
  h+='<div class="card"><div class="ttl">Moeda</div><label class="selapp"><span hidden>Moeda</span><select id="sCur">'+CURRENCIES.map(function(x){return'<option'+(x===S.config.currency?' selected':'')+'>'+x+'</option>'}).join('')+'</select></label></div>';
  h+='<div class="card"><div class="ttl">Backup e exportação</div><div class="note" style="margin-top:0">Tudo fica salvo só neste aparelho, sem login e sem internet. Faça um backup de vez em quando.</div>'+bkLinha()+
    '<button type="button" class="btn primary" data-act="shbk">Compartilhar backup</button><div class="note" style="margin:8px 0 12px">Envia o arquivo para onde você escolher (WhatsApp, e-mail, Google Drive...), fora do aparelho.</div><button type="button" class="btn ghost" data-act="exp">Salvar backup no aparelho (.json)</button><button type="button" class="btn ghost" data-act="imp">Importar backup</button>'+
    '<button type="button" class="btn ghost" data-act="csv">Exportar planilha (.csv)</button><button type="button" class="btn danger" data-act="rst">Apagar todos os dados</button></div>';
  $('#view-more').innerHTML=h;updRule();
}
var vm=$('#view-more');
vm.addEventListener('click',function(e){
  var b=e.target.closest('[data-act]');if(!b)return;var a=b.dataset.act;
  if(a==='pickc'){nav.openPicker('conta',Number(b.closest('[data-k]').dataset.k));return}
  if(a==='ires'){nav.openSheet(null,'res',{conta:b.dataset.id});return}
  if(a==='exp'){fazerBackup();renderMore();return}
  if(a==='shbk'){compartilharBackup();return}
  if(a==='tema'){try{localStorage.setItem(TEMA_KEY,b.dataset.t)}catch(_){}aplicarTema(b.dataset.t);renderMore();return}
  if(a==='csv'){download('tetto-lancamentos-'+todayISO()+'.csv',toCSV(),'text/csv;charset=utf-8');toast('Planilha salva em Downloads');return}
  if(a==='imp'){$('#fileIn').click();return}
  if(a==='rst'){nav.ask('Apagar todos os dados?','Todos os lançamentos, contas, cartões e categorias deste aparelho serão apagados. Isso não pode ser desfeito. Se quiser guardar, exporte um backup antes.','Apagar tudo',function(){
    setS(defaults());reindex();save();setCur(ymNow());nav.render();toast('Dados apagados')});return}
  if(a==='addconta'||a==='addinv'){S.contas.push({id:uid(),nome:a==='addinv'?'Novo investimento':'Nova conta',tipo:a==='addinv'?'invest':'conta',saldoIni:0});save();renderMore();focusLast(vm,'[data-f=knome]');return}
  else if(a==='rmconta'){nav.rmConta(Number(b.closest('[data-k]').dataset.k),renderMore);return}
  else return;
  renderMore();
});
vm.addEventListener('input',function(e){
  var t=e.target;
  if(t.dataset.r){var v=parseInt(t.value,10);S.config.rule[t.dataset.r]=isNaN(v)?0:Math.max(0,Math.min(100,v));save();updRule();return}
  nav.contaInput(e);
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
    if(!d){nav.info('Arquivo inválido','Use um backup exportado pelo Tetto.');return}
    nav.ask('Importar backup?','Os dados atuais deste aparelho serão substituídos pelos do arquivo.','Importar',function(){
      setS(d);reindex();migrarFixos();ensureRecs();save();nav.render();toast('Backup importado')});
  };rd.readAsText(f);
});

