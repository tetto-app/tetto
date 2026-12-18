/* Tetto — aba Orçamento: tetos por categoria e faixa da regra, Histórico dos meses passados e Projeção dos próximos. */
'use strict';
import {$,GN,MES3,chipsAtivo,daysIn,esc,svgI,todayISO,ymAdd,ymLabel,ymNow,ymShort} from './base.js';
import {S,cur} from './estado.js';
import {agg,capScope,catById,catCap,contaById,contaIcon,curSym,money,oculto,pct,saldoContasFim,spentScope,subIdx} from './calculos.js';
import {download} from './ajustes.js';
import {cap1,simpleRow,st,toast} from './ui.js';
import {nav} from './nav.js';

export function pctTxt(p){return p==null?'—':p===Infinity?'sem teto':Math.round(p)+'%'}
export function shortMoney(n){if(oculto())return'•••';var a=Math.abs(n),s=a>=1e6?(a/1e6).toFixed(1).replace('.',',')+' mi':a>=1000?(a/1000).toFixed(a>=1e4?0:1).replace('.',',')+' mil':String(Math.round(a));return(n<0?'-':'')+s}
export function scName(sc){
  if(sc==='k:all')return'cartões';
  if(sc.charAt(0)==='k'){var ck=contaById(sc.slice(2));return ck?(/cart/i.test(ck.nome)?ck.nome:'cartão '+ck.nome):'cartões'}
  if(sc==='total')return'despesas';
  if(sc.charAt(0)==='c'){var c=catById(sc.slice(2));return c?c.nome:'despesas'}
  var x=subIdx[sc.slice(2)];return x?x.c.nome+' › '+x.s.nome:'despesas';
}
/* gráfico de barras em SVG, sem bibliotecas. items: [{lab, vals:[{v,col}], cap, hi}] */
export function barChart(items,act){
  var W=340,H=200,T=24,B=26,n=items.length,ns=items[0].vals.length,max=1;
  items.forEach(function(it){it.vals.forEach(function(x){max=Math.max(max,x.v)});if(it.cap)max=Math.max(max,it.cap)});
  max*=1.12;
  var slot=W/n,gw=slot*(ns>1?0.72:0.56),bw=(gw-(ns-1)*3)/ns,ph=H-T-B,y=function(v){return T+ph*(1-v/max)};
  var s='<svg viewBox="0 0 '+W+' '+H+'" class="chart" role="img" aria-label="Gráfico de barras por mês"><line x1="0" y1="'+(H-B)+'" x2="'+W+'" y2="'+(H-B)+'" style="stroke:var(--line)"/>';
  items.forEach(function(it,i){
    var x0=slot*i+(slot-gw)/2;
    s+='<g'+(act?' data-act="'+act+'" data-i="'+i+'" style="cursor:pointer"':'')+'><rect x="'+(slot*i)+'" y="0" width="'+slot+'" height="'+H+'" fill="transparent"/>';
    it.vals.forEach(function(x,j){var yy=y(Math.max(0,x.v));s+='<rect x="'+(x0+j*(bw+3))+'" y="'+yy+'" width="'+bw+'" height="'+Math.max(0,H-B-yy)+'" rx="4" style="fill:'+x.col+(it.hi?'':';opacity:.55')+'"/>'});
    if(it.cap)s+='<line x1="'+(x0-3)+'" x2="'+(x0+gw+3)+'" y1="'+y(it.cap)+'" y2="'+y(it.cap)+'" stroke-width="2" stroke-dasharray="4 3" style="stroke:var(--text)"/>';
    if(ns===1&&(n<=6||it.hi)&&it.vals[0].v>0)s+='<text x="'+(x0+gw/2)+'" y="'+(Math.min(y(it.vals[0].v),it.cap?y(it.cap):H)-7)+'" text-anchor="middle" font-size="11" style="fill:var(--text)">'+shortMoney(it.vals[0].v)+'</text>';
    s+='<text x="'+(slot*i+slot/2)+'" y="'+(H-8)+'" text-anchor="middle" font-size="11" style="fill:'+(it.hi?'var(--text)':'var(--muted)')+'">'+esc(it.lab)+'</text></g>';
  });
  return s+'</svg>';
}
/* mensagem de tendência: compara com o mesmo período do mês anterior */
export function trendMsg(name,a,b,prevYM,isCur,day){
  var com=name==='despesas'?'':' com '+name,Com=name==='despesas'?'Despesas':'Despesas com '+name;
  var per=isCur?' até o dia '+Math.min(day,daysIn(prevYM)):'',pm=ymLabel(prevYM).toLowerCase();
  if(b<=0&&a<=0)return{cls:'',txt:'Sem despesas'+com+' neste mês nem em '+pm+'.'};
  if(b<=0)return{cls:'warn',icon:'⚠️',txt:'Em '+pm+per+' não houve despesas'+com+'. Neste mês já são '+money(a)+'.'};
  var d=(a-b)/b*100,r=Math.round(Math.abs(d));
  if(d<=-5)return{cls:'ok',icon:'🎉',txt:'Parabéns! Você gastou '+r+'% menos'+com+' do que em '+pm+per+' ('+money(b-a)+' a menos).'};
  if(d>=10)return{cls:d>=25?'bad':'warn',icon:'⚠️',txt:'Atenção: as despesas'+com+' subiram '+r+'% em relação a '+pm+per+' ('+money(a-b)+' a mais).'};
  return{cls:'acc',icon:'👍',txt:Com+' estáveis em relação a '+pm+per+' ('+(d>0?'+':'')+Math.round(d)+'%).'};
}
/* valor completo até R$ 99.999,99; acima, resumido (cabe na coluna do mês da Regra) */
/* "nov 2026" com o mês em largura fixa: o ano termina sempre no mesmo ponto */
export function mesAno(ym){return'<span class="mmn">'+MES3[+ym.slice(5,7)-1]+'</span>'+ym.slice(0,4)}
export function mCurta(n){return n>=1e5&&!oculto()?curSym()+' '+shortMoney(n):money(n)}
export function dashHTML(){
  var isCur=cur===ymNow(),day=isCur?+todayISO().slice(8):null,prev=ymAdd(cur,-1),pday=day?Math.min(day,daysIn(prev)):null,h='';
  var cartoes=S.contas.filter(function(c){return c.tipo==='cartao'}),isK=dSc.charAt(0)==='k';
  if(dSc!=='total'&&!(dSc.charAt(0)==='c'&&catById(dSc.slice(2)))&&!(dSc==='k:all'&&cartoes.length)&&!(isK&&cartoes.some(function(c){return'k:'+c.id===dSc})))dSc='total';
  isK=dSc.charAt(0)==='k';
  var opts='<option value="total" data-ic="💸">Total de despesas</option><optgroup label="Categorias">';
  S.cats.forEach(function(c){if(c.tipo!=='d')return;
    opts+='<option value="c:'+c.id+'" data-ic="'+esc(c.icon)+'">'+esc(c.nome)+'</option>'});
  opts+='</optgroup>';
  if(cartoes.length)opts+='<optgroup label="Cartões de crédito">'+(cartoes.length>1?'<option value="k:all" data-ic="💳">Todos os cartões</option>':'')+cartoes.map(function(c){return'<option value="k:'+c.id+'" data-ic="'+esc(contaIcon(c))+'">'+esc(c.nome)+'</option>'}).join('')+'</optgroup>';
  /* Histórico conta do mês na tela para trás; Projeção, do mês na tela para a frente (o que já está lançado) */
  var P=dMode==='proj',MS=[],hiI=P?0:dN-1;
  if(P&&dSc==='total')h+=anoHTML();for(var q=0;q<dN;q++)MS.push(P?ymAdd(cur,q):ymAdd(cur,q-dN+1));
  dOpts=opts;
  var name=scName(dSc),a=spentScope(dSc,cur,day),b=spentScope(dSc,prev,pday),m=trendMsg(name,a,b,prev,isCur,day);
  if(!P)h+='<div class="card"><div class="ttl">Tendência · '+esc(ymLabel(cur))+'</div><div class="trend '+m.cls+'">'+(m.icon?'<span class="tic">'+svgI(m.icon)+'</span>':'')+'<span>'+esc(m.txt)+'</span></div>'+
    '<div class="grid2" style="margin-top:12px"><div><div class="l">'+esc(ymShort(cur))+(isCur?' (até hoje)':'')+'</div><div class="v sm">'+money(a)+'</div></div><div><div class="l">'+esc(ymShort(prev))+(isCur?' (até dia '+pday+')':'')+'</div><div class="v sm">'+money(b)+'</div></div></div></div>';
  /* não desenha teto em meses anteriores ao primeiro lançamento (antes de começar a usar o app) */
  var first=S.lanc.reduce(function(m,l){var y=l.data.slice(0,7);return!m||y<m?y:m},null)||ymNow(),items=[];
  MS.forEach(function(ym,i){var v=spentScope(dSc,ym),cp=ym<first?0:capScope(dSc,ym);items.push({ym:ym,lab:MES3[+ym.slice(5,7)-1],cap:cp,hi:i===hiI,vals:[{v:v,col:cp>0&&v>cp?'var(--bad)':'var(--accent)'}]})});
  var sel=(dSel!=null&&items[dSel])?items[dSel]:items[hiI];if(dSel!=null&&items[dSel])items.forEach(function(it,i){it.hi=i===dSel});
  if(!P||dSc!=='total')h+='<div class="card"><div class="ttl">'+(P?'Despesas previstas por mês':'Despesas por mês')+(name==='despesas'?'':' · '+esc(name))+'</div>'+barChart(items,'dbar')+
    '<div class="row sp s"><span>'+(isK?'compras no mês em que entram no orçamento':'- - - teto do mês')+'</span><span>toque numa barra</span></div>'+
    '<div class="hl"><b>'+esc(ymLabel(sel.ym))+'</b>: '+money(sel.vals[0].v)+(sel.cap>0?' de '+money(sel.cap)+' ('+pctTxt(pct(sel.vals[0].v,sel.cap))+' do teto)':isK?'':' · sem teto definido')+'</div></div>';
  /* todos os cartões: quanto cada um mudou em relação ao mês anterior */
  if(!P&&dSc==='k:all'){
    h+='<div class="card"><div class="ttl">Cada cartão'+(isCur?' · mesmo período':'')+'</div>'+cartoes.map(function(c){var sc='k:'+c.id,x=spentScope(sc,cur,day),y=spentScope(sc,prev,pday),d=x-y;
      return simpleRow(contaIcon(c),'var(--accent)',c.nome,money(y)+' → '+money(x),Math.abs(d)<0.005?'=':(d>0?'▲ ':'▼ ')+(y>0?Math.round(Math.abs(d)/y*100)+'%':money(Math.abs(d))),d>0.005?'bad':d<-0.005?'ok':'')}).join('')+'</div>';
  }
  if(P&&dSc==='total')h+=projCats(MS);
  if(!P&&dSc==='total'){
    var vs=[];
    S.cats.forEach(function(c){if(c.tipo!=='d')return;var sc='c:'+c.id,x=spentScope(sc,cur,day),y=spentScope(sc,prev,pday);if(x||y)vs.push({c:c,a:x,b:y,d:x-y})});
    var up=vs.filter(function(x){return x.d>0}).sort(function(p,q){return q.d-p.d}).slice(0,3),dn=vs.filter(function(x){return x.d<0}).sort(function(p,q){return p.d-q.d}).slice(0,3);
    var row=function(x){var pp=x.b>0?Math.round(Math.abs(x.d)/x.b*100)+'%':money(Math.abs(x.d));return simpleRow(x.c.icon,x.c.cor,x.c.nome,money(x.b)+' → '+money(x.a),(x.d>0?'▲ ':'▼ ')+pp,x.d>0?'bad':'ok')};
    h+='<div class="card"><div class="ttl">O que mais mudou'+(isCur?' · mesmo período':'')+'</div>'+
      (dn.length?'<div class="lbl" style="margin-top:0">Economizou</div>'+dn.map(row).join(''):'')+
      (up.length?'<div class="lbl">Gastou mais</div>'+up.map(row).join(''):'')+
      (!up.length&&!dn.length?'<div class="empty">Ainda não há despesas para comparar com '+esc(ymLabel(prev).toLowerCase())+'.</div>':'')+'</div>';
  }
  if(!P){var ri=[];
  var bal=0;MS.forEach(function(ymm,j){var ag=agg(ymm);bal+=ag.rec+ag.recP-ag.desp-ag.despP;ri.push({ym:ymm,lab:MES3[+ymm.slice(5,7)-1],hi:j===hiI,vals:[{v:ag.rec+ag.recP,col:'var(--ok)'},{v:ag.desp+ag.despP,col:'var(--accent)'}]})});
  var rs=rSel!=null&&ri[rSel]?ri[rSel]:null;if(rs)ri.forEach(function(it,i){it.hi=i===rSel});
  h+='<div class="card"><div class="ttl">Receitas x despesas'+(P?' previstas':'')+'</div>'+barChart(ri,'rbar')+'<div class="row sp s"><span style="display:flex;gap:16px"><span><i class="dot" style="background:var(--ok)"></i>Receitas</span><span><i class="dot" style="background:var(--accent)"></i>Despesas</span></span><span>toque numa barra</span></div>'+
    (rs?'<div class="hl rxd"><b>'+esc(ymLabel(rs.ym))+'</b><div class="rxl"><span>Receitas</span><span>'+money(rs.vals[0].v)+'</span></div><div class="rxl"><span>Despesas</span><span>'+money(rs.vals[1].v)+'</span></div><div class="rxl"><span>'+(rs.vals[0].v-rs.vals[1].v<-0.005?'Falta':'Sobra')+'</span><b class="'+(rs.vals[0].v-rs.vals[1].v<-0.005?'bad':'ok')+'">'+money(Math.abs(rs.vals[0].v-rs.vals[1].v))+'</b></div></div>':'')+
    (P?'<div class="prjbal"><span class="s">Balanço previsto '+esc(ymShort(MS[0]))+' a '+esc(ymShort(MS[MS.length-1]))+'</span><b class="'+(bal<-0.005?'bad':'ok')+'">'+(bal<-0.005?'− ':'+ ')+money(Math.abs(bal))+'</b></div>':'')+'</div>';
  /* com um mês aberto, o cabeçalho ganha "Total · limite 100%" sobre a coluna do mês */
  var R=S.config.rule,gA=gSel&&(function(){for(var q=0;q<Math.min(dN,6);q++)if(ymAdd(cur,P?q:-q)===gSel){var ga=agg(gSel);return ga.rec+ga.recP>0}return false})(),rows='<div class="rrow rhd"><span class="rm">'+(gA?'<span class="rp rht">Total<i>limite 100%</i></span>':'')+'</span>'+['n','d','p'].map(function(k){return'<span class="rp">'+GN[k]+'<i>'+(k==='p'?'meta ':'limite ')+R[k]+'%</i></span>'}).join('')+'</div>';
  for(var k=0;k<Math.min(dN,6);k++){
    var y2=ymAdd(cur,P?k:-k),g=agg(y2);
    var gb=g.rec+g.recP;
    if(!(gb>0)){rows+='<div class="rrow"><span class="rm">'+mesAno(y2)+'</span><span class="s">sem receitas lançadas</span></div>';continue}
    var pill=function(key){var p=Math.round((g.g[key]+g.gP[key])/gb*100),lim=R[key],c=key==='p'?(p>=lim?'ok':'acc'):(p>lim?'bad':p>=lim*0.9?'warn':'ok');return'<span class="rp '+c+'">'+p+'%</span>'};
    /* tocado: o mês vira título e embaixo vêm 4 colunas (total + 3 faixas), cada uma com %, valor e limite */
    var ab=gSel===y2;rows+='<button type="button" class="rrow rbt'+(ab?' on':'')+'" data-act="rgm" data-ym="'+y2+'" aria-expanded="'+ab+'" aria-label="'+(ab?'Fechar':'Ver')+' valores de '+esc(ymShort(y2))+'">'+(ab?'<span class="rmt">'+mesAno(y2)+'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg></span>':'<span class="rm">'+mesAno(y2)+'</span>'+pill('n')+pill('d')+pill('p'))+'</button>';
    if(ab){var tg=g.g.n+g.gP.n+g.g.d+g.gP.d+g.g.p+g.gP.p;rows+='<div class="rrow rval"><span class="rm rv rvt"><span class="rvpt'+(tg>gb+0.005?' bad':'')+'">'+Math.round(tg/gb*100)+'%</span><b>'+mCurta(tg)+'</b><i>de '+mCurta(gb)+'</i></span>'+['n','d','p'].map(function(key){var v=g.g[key]+g.gP[key],l=gb*R[key]/100;return'<span class="rv">'+pill(key)+'<b>'+money(v)+'</b><i>de '+money(l)+'</i></span>'}).join('')+'</div>'}
  }
  h+='<div class="card"><div class="ttl">Regra '+R.n+'/'+R.d+'/'+R.p+' por mês</div><div class="s" style="margin:-2px 0 8px">Lançado do mês em % da receita · toque num mês para ver em R$</div>'+rows+'</div>';}
  if(P&&dSc!=='total')h+='<div class="note" style="margin:10px 4px 0">A projeção conta só o que já está lançado: recorrentes, parcelas e pendentes. Gastos do dia a dia ainda não lançados não entram; a linha tracejada do teto mostra quanto falta planejar.</div>';
  return h;
}
/* projeção: cada categoria mês a mês, com um minigráfico e se o previsto sobe, cai, começa ou acaba no período */
export function spark(v,cls){var W=56,H=20,mx=Math.max.apply(null,v)||1,st=v.length>1?W/(v.length-1):0;
  return'<svg class="spk" viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" aria-hidden="true"><polyline fill="none" style="stroke:var(--'+(cls||'muted')+')" stroke-width="1.6" stroke-linejoin="round" points="'+v.map(function(y,i){return(i*st).toFixed(1)+','+(H-2-(H-4)*y/mx).toFixed(1)}).join(' ')+'"/></svg>'}
export function projCats(MS){
  var n=MS.length,mm=function(i){return MES3[+MS[i].slice(5,7)-1]},L=[];
  S.cats.forEach(function(c){if(c.tipo!=='d')return;var v=MS.map(function(ym){return spentScope('c:'+c.id,ym)}),tt=v.reduce(function(a,b){return a+b},0);if(tt>0.005)L.push({c:c,v:v,t:tt})});
  var h='<div class="card"><div class="ttl">Cada categoria · '+mm(0)+' → '+mm(n-1)+'</div>';
  if(!L.length)return h+'<div class="empty">Nenhuma despesa lançada nestes meses.</div></div>';
  L.sort(function(a,b){return b.t-a.t});
  return h+L.map(function(x){var v=x.v,nz=[];v.forEach(function(y,i){if(y>0.005)nz.push(i)});var a=nz[0],z=nz[nz.length-1],tag,cls='',sub;
    if(nz.length===1){tag='só '+mm(a);sub=money(v[a])+' em '+mm(a)}
    else if(z<n-1){tag='até '+mm(z);cls='ok';sub=money(v[a])+' → '+money(v[z])+' em '+mm(z)}
    else if(a>0){tag='a partir de '+mm(a);cls='bad';sub=money(v[a])+' em '+mm(a)+' → '+money(v[z])}
    else{var d=v[z]-v[a];cls=d>0.005?'bad':d<-0.005?'ok':'';tag=!cls?'estável':(d>0?'▲ ':'▼ ')+Math.round(Math.abs(d)/v[a]*100)+'%';sub=money(v[a])+' → '+money(v[z])}
    return simpleRow(x.c.icon,x.c.cor,x.c.nome,esc(sub),spark(v,cls)+'<span class="ptag">'+esc(tag)+'</span>',cls+' prj','data-dsc="c:'+x.c.id+'" aria-label="Ver '+esc(x.c.nome)+' mês a mês"')}).join('')+'</div>';
}
/* estado da aba Orçamento: vista (tetos/análise), faixa, escopo e período da análise, barras tocadas */
export var dSc='total',dN=6,dSel=null,rSel=null,gSel=null,dMode='hist',bView='tetos';
export var bGrp='all';
/* ao trocar de mês, nada fica selecionado nos gráficos */
export function limparSelecoes(){dSel=null;rSel=null;gSel=null;aSel=null}
export var BGN={all:'Tudo',n:'Necessidades',d:'Desejos',p:'Poupança'};
/* ordem das categorias nos Tetos: por valor (padrão) ou A–Z; fica no aparelho, como o tema */
var ORD_KEY='tetto.ordOrc';
function ordOrc(){try{return localStorage.getItem(ORD_KEY)==='az'?'az':'valor'}catch(e){return'valor'}}
function ordenarCats(L){var az=ordOrc()==='az';return L.slice().sort(function(a,b){var d=az?0:catCap(b,cur)-catCap(a,cur);return d||a.nome.localeCompare(b.nome,'pt-BR',{sensitivity:'base'})})}
/* Orçamento = planejar: cada faixa com o limite, a soma dos tetos e as categorias; o acompanhamento fica no Início */
export function orcHTML(){
  var a=agg(cur),R=S.config.rule,rec=a.rec+a.recP,h='',dc=S.cats.filter(function(c){return c.tipo==='d'});
  h+='<div class="note rnote">'+(rec>0?'Receita do mês '+money(rec)+' · ':'')+'valores valem a partir de '+esc(ymLabel(cur).toLowerCase())+'</div>';
  if(!(rec>0))h+='<div class="note">Lance a receita do mês para ver o limite de cada faixa.</div>';
  var oz=ordOrc()==='az';
  h+='<div class="oord" role="group" aria-label="Ordenar categorias"><span>Ordenar</span><button type="button" data-ord="valor" class="'+(oz?'':'on')+'" aria-pressed="'+!oz+'">Valor</button><button type="button" data-ord="az" class="'+(oz?'on':'')+'" aria-pressed="'+oz+'">A–Z</button></div>';
  /* total da regra: soma de tetos e metas das três faixas contra 100% da receita (só com o filtro Tudo) */
  if(bGrp==='all'){var tt0=0;dc.forEach(function(c){if(['n','d','p'].indexOf(c.grupo||'d')>=0)tt0+=catCap(c,cur)});
    var df0=rec-tt0,ov0=df0<-0.005;
    h+='<div class="card ocad otot"><div class="ochd"><span class="t">Total da regra</span><span class="s">'+R.n+'/'+R.d+'/'+R.p+(rec>0?' · '+money(rec):'')+'</span></div>'+
      (rec>0?'<i class="obar"><i style="width:'+Math.min(tt0/rec*100,100)+'%;background:'+(ov0?'var(--bad)':'var(--accent)')+'"></i></i>':'')+
      '<div class="osum"><span>Tetos e metas <b>'+money(tt0)+'</b>'+(rec>0?' · '+Math.round(tt0/rec*100)+'%':'')+'</span>'+(rec>0?(ov0?'<span class="bad">passa '+money(-df0)+'</span>':'<span class="ok">resta '+money(df0)+'</span>'):'')+'</div></div>'}
  ['n','d','p'].forEach(function(g){
    if(bGrp!=='all'&&bGrp!==g)return;
    var cats=dc.filter(function(c){return(c.grupo||'d')===g}),alvo=R[g]/100*rec,plan=0,P=g==='p';
    cats.forEach(function(c){plan+=catCap(c,cur)});
    var dif=alvo-plan,st='',bc;
    if(rec>0){
      if(P){st=dif>0.005?'<span class="warn">falta '+money(dif)+'</span>':'<span class="ok">meta coberta</span>';bc='var(--ok)'}
      else{st=dif>=-0.005?'<span class="ok">resta '+money(dif)+'</span>':'<span class="bad">passa '+money(-dif)+'</span>';bc=dif<-0.005?'var(--bad)':'var(--accent)'}
    }
    h+='<div class="card ocad"><div class="ochd"><span class="t">'+GN[g]+'</span><span class="s">'+(P?'meta ':'limite ')+R[g]+'%'+(rec>0?' · '+money(alvo):'')+'</span></div>'+
      (rec>0?'<i class="obar"><i style="width:'+Math.min(alvo>0?plan/alvo*100:0,100)+'%;background:'+bc+'"></i></i>':'')+
      '<div class="osum"><span>'+(P?'Metas':'Tetos')+' <b>'+money(plan)+'</b>'+(rec>0?' · '+Math.round(plan/rec*100)+'%':'')+'</span>'+st+'</div>';
    ordenarCats(cats).forEach(function(c){var tt=catCap(c,cur);
      h+='<button type="button" class="orow" data-act="e1" data-id="'+c.id+'" aria-label="Editar '+esc(c.nome)+'"><span class="on">'+(c.icon?svgI(c.icon):'')+esc(c.nome)+'</span>'+(c.subs.some(function(x){return x.modo!=='fixo'&&typeof x.mes[cur]==='number'})?'<span class="omes">só '+MES3[+cur.slice(5,7)-1]+'</span>':'')+(tt>0?'<b>'+money(tt)+'</b>':'<span class="s">'+(P?'sem meta':'sem teto')+'</span>')+'</button>'});
    if(!cats.length)h+='<div class="empty">Nenhuma categoria nesta faixa.</div>';
    h+='<button type="button" class="onew" data-act="addcat" data-t="d" data-g="'+g+'">+ Nova categoria</button></div>';
  });
  return h;
}
/* ---------- Projeção: o ano mês a mês (12 meses a partir do mês na tela) ----------
   Estimado (em destaque) = quanto o mês deve custar: passado = lançado; do mês atual em diante, por categoria, o maior entre lançado e teto do mês.
   Realizado = o que está lançado (pago e a pagar). Previsto = o teto de cada categoria no mês (Poupança: as metas).
   Saldo no fim (contas e carteira, sem cartões e investimentos): realizado = o previsto do app pelos lançamentos;
   estimado = o mesmo menos o que a estimativa acrescenta ao lançado desde o mês atual. */
var aSel=null;
export function anoMes(ym){
  /* estimado: meses passados = o lançado; do mês atual em diante, cada categoria entra com o maior entre o lançado e o previsto (teto do mês);
     Poupança pela faixa: o maior entre o guardado (categorias + aplicações) e a soma das metas */
  var a=agg(ym),fut=ym>=ymNow(),f={n:0,d:0,p:0},L={n:0,d:0,p:0},E={n:0,d:0,p:0},C={n:[],d:[],p:[]};
  S.cats.forEach(function(c){if(c.tipo!=='d')return;var g=c.grupo||'d';if(!(g in f))g='d';var r=(a.cat[c.id]||0)+(a.catP[c.id]||0),t=catCap(c,ym),e=fut&&g!=='p'?Math.max(r,t):r;L[g]+=r;f[g]+=t;E[g]+=e;
    if(r>0.005||t>0.005)C[g].push({nome:c.nome,p:t,r:r,e:g==='p'?null:e})});
  var ap=a.apo+a.apoP;L.p+=ap;if(Math.abs(ap)>0.005)C.p.push({nome:'Aplicações',p:0,r:ap,e:null});
  E.p=fut?Math.max(L.p,f.p):L.p;
  ['n','d','p'].forEach(function(g){C[g].sort(function(x,y){return(y.p-x.p)||(y.r-x.r)||x.nome.localeCompare(y.nome,'pt-BR')})});
  var rec=a.rec+a.recP,sai=f.n+f.d+f.p,lanc=L.n+L.d+L.p,est=E.n+E.d+E.p;
  return{ym:ym,rec:rec,f:f,L:L,E:E,C:C,sai:sai,lanc:lanc,est:est,balE:rec-est,balR:rec-lanc,balP:rec-sai};
}
export function anoLinhas(){
  /* o que a estimativa acrescenta ao lançado conta a partir do mês atual, mesmo que a tela comece mais à frente */
  var out=[],acc=0,hj=ymNow();
  for(var y=hj;y<cur;y=ymAdd(y,1)){var x=anoMes(y);acc+=x.est-x.lanc}
  for(var k=0;k<12;k++){var m=anoMes(ymAdd(cur,k));if(m.ym>=hj)acc+=m.est-m.lanc;m.saldoR=saldoContasFim(m.ym,true);m.saldoE=m.saldoR-acc;out.push(m)}
  return out;
}
/* valor sem "R$" e sem centavos, para caber na tabela */
function vTab(v){if(oculto())return'•••';var r=Math.round(v);return(r<0?'−':'')+Math.abs(r).toLocaleString('pt-BR')}
/* balanço: com sinal, verde se positivo e vermelho se negativo */
function vSig(v){return(!oculto()&&Math.round(v)>0?'+':'')+vTab(v)}
function cSig(v){return v>0.5?'ok':v<-0.5?'bad':''}
function aBal(p,r){return'<span class="ac"><b class="'+cSig(p)+'">'+vSig(p)+'</b><i class="'+cSig(r)+'">'+vSig(r)+'</i></span>'}
function aCel(p,r,neg){return'<span class="ac"><b class="'+(neg&&p<-0.5?'bad':'')+'">'+vTab(p)+'</b><i class="'+(neg&&r<-0.5?'bad':'')+'">'+vTab(r)+'</i></span>'}
export function anoHTML(){
  var L=anoLinhas();
  var h='<div class="card ano"><div class="ttl">O ano mês a mês</div><div class="s alg" style="margin:-2px 0 8px"><span><b>1.000</b> estimado</span><span>1.000 realizado</span><span>toque num mês</span></div>'+
    '<div class="arow ahd"><span>Mês</span><span>Receitas</span><span>Saídas</span><span>Balanço</span><span>Saldo no fim</span></div>';
  L.forEach(function(m){var ab=aSel===m.ym;
    h+='<button type="button" class="arow abt'+(ab?' on':'')+'" data-act="anom" data-ym="'+m.ym+'" aria-expanded="'+ab+'" aria-label="'+(ab?'Fechar':'Ver')+' detalhe de '+esc(ymLabel(m.ym))+'">'+
      '<span class="am">'+ymShort(m.ym)+'</span>'+aCel(m.rec,m.rec)+aCel(m.est,m.lanc)+aBal(m.balE,m.balR)+aCel(m.saldoE,m.saldoR,1)+'</button>';
    if(ab){
      /* colunas: Estimado (destaque) | Realizado | Previsto (teto do mês) */
      var lin=function(nome,e,r,p,cls){return'<div class="adl'+(cls?' '+cls:'')+'"><span>'+nome+'</span><span>'+(e==null?'':vTab(e))+'</span><span class="areal">'+vTab(r)+'</span><span class="aprev">'+(p==null?'':vTab(p))+'</span></div>'};
      h+='<div class="ad"><div class="adl adh"><span></span><span>Estimado</span><span>Realizado</span><span>Previsto</span></div>'+
        lin('Receitas',m.rec,m.rec,null)+
        lin('Saídas',m.est,m.lanc,m.sai,'asep')+
        ['n','d','p'].map(function(k){return lin(GN[k],m.E[k],m.L[k],m.f[k],'asub')+m.C[k].map(function(x){return lin(esc(x.nome),x.e,x.r,x.p,'acat')}).join('')}).join('')+
        '<div class="adl asep"><span>Balanço</span><span class="'+cSig(m.balE)+'">'+vSig(m.balE)+'</span><span class="areal '+cSig(m.balR)+'">'+vSig(m.balR)+'</span><span></span></div>'+
        '<div class="adl"><span>Saldo no fim</span><span class="'+(m.saldoE<-0.005?'bad':'')+'">'+vTab(m.saldoE)+'</span><span class="areal '+(m.saldoR<-0.005?'bad':'')+'">'+vTab(m.saldoR)+'</span><span></span></div></div>';
    }
  });
  h+='<div class="note" style="margin:10px 2px 0">Estimado: nos meses que já passaram, o que foi lançado; do mês atual em diante, cada categoria entra com o maior entre o lançado e o previsto (Poupança: a meta). Realizado: o que está lançado, pago ou a pagar. Previsto: o teto de cada categoria no mês. Saldo no fim: contas e dinheiro, sem cartões e investimentos.</div>'+
    '<button type="button" class="btn ghost" data-act="anocsv" style="margin-top:12px">Exportar o ano (.csv)</button></div>';
  return h;
}
/* planilha do ano: separador ";" e vírgula decimal (Excel em português), com acentos (BOM UTF-8) */
function anoCSV(){
  var n=function(v){return(Math.round(v*100)/100).toFixed(2).replace('.',',')};
  var rows=[['Mês','Receitas','Necessidades estimado','Necessidades realizado','Necessidades previsto','Desejos estimado','Desejos realizado','Desejos previsto','Poupança estimado','Poupança realizado','Poupança previsto','Saídas estimado','Saídas realizado','Saídas previsto','Balanço estimado','Balanço realizado','Saldo no fim estimado','Saldo no fim realizado']];
  anoLinhas().forEach(function(m){rows.push([ymLabel(m.ym),n(m.rec),n(m.E.n),n(m.L.n),n(m.f.n),n(m.E.d),n(m.L.d),n(m.f.d),n(m.E.p),n(m.L.p),n(m.f.p),n(m.est),n(m.lanc),n(m.sai),n(m.balE),n(m.balR),n(m.saldoE),n(m.saldoR)])});
  return'\ufeff'+rows.map(function(r){return r.join(';')}).join('\r\n');
}
export function renderBudget(){$('#hTitle').textContent=nav.tituloAba();
  if(bView==='regra')bView='tetos';
  /* cabeçalho enxuto (como em Lançamentos): Tetos | Histórico | Projeção e o botão Filtros */
  var T=bView==='tetos',P=dMode==='proj',corpo=T?orcHTML():dashHTML(),at=0,AT=[],v3=T?'tetos':P?'proj':'hist';
  if(T&&bGrp!=='all')AT.push(['grp',BGN[bGrp]]);
  if(!T&&dSc!=='total')AT.push(['sc',cap1(scName(dSc))]);
  if(!T&&dN!==6)AT.push(['dn',P?'Próximos '+dN+' meses':dN+' meses']);
  at=AT.length;
  var h='<div class="xtop"><div class="seg">'+[['tetos','Tetos'],['hist','Histórico'],['proj','Projeção']].map(function(v){return'<button type="button" data-bv3="'+v[0]+'" class="'+(v3===v[0]?'on':'')+'">'+v[1]+'</button>'}).join('')+'</div>'+
    '<button type="button" class="xfb'+(bFOpen||at?' on':'')+'" data-act="bfopen" aria-expanded="'+bFOpen+'" aria-label="Filtros'+(at?' ('+at+' ativos)':'')+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg>'+(at?'<b>'+at+'</b>':'')+'</button></div>';
  if(bFOpen)h+='<div class="card xfp"><div class="grid2 xfil">'+(T?
    '<label>Faixa<select id="bGrpSel">'+['all','n','d','p'].map(function(k){return'<option value="'+k+'"'+(bGrp===k?' selected':'')+'>'+BGN[k]+'</option>'}).join('')+'</select></label>':
    '<label>Despesas de<select id="dScope">'+dOpts.replace('value="'+dSc+'"','value="'+dSc+'" selected')+'</select></label>'+
    '<label>Período<select id="dNSel">'+[6,12].map(function(n){return'<option value="'+n+'"'+(dN===n?' selected':'')+'>'+(P?'Próximos '+n+' meses':'Últimos '+n+' meses')+'</option>'}).join('')+'</select></label>')+'</div></div>';
  if(at)h+='<div class="chips scroll xact">'+AT.map(function(x){return'<button type="button" class="chip on" data-brm="'+x[0]+'" aria-label="Tirar filtro '+esc(x[1])+'">'+esc(x[1])+' <span aria-hidden="true">✕</span></button>'}).join('')+(at>1?'<button type="button" class="chip xlimpa" data-act="bclear">Limpar</button>':'')+'</div>';
  h+=corpo;
  $('#view-budget').innerHTML=h;chipsAtivo($('#view-budget'));
}
export var vb=$('#view-budget'),bFOpen=false,dOpts='';
vb.addEventListener('change',function(e){
  var t=e.target;
  if(t.id==='dScope'){dSc=t.value;dSel=null;rSel=null;gSel=null;renderBudget()}
  else if(t.id==='bGrpSel'){bGrp=t.value;renderBudget()}
  else if(t.id==='dNSel'){dN=Number(t.value);dSel=null;rSel=null;gSel=null;renderBudget()}
});
vb.addEventListener('click',function(e){
  var v3=e.target.closest('[data-bv3]');if(v3){var k3=v3.dataset.bv3;if(k3==='tetos')bView='tetos';else{bView='analise';dMode=k3;dSel=null}nav.render();return}
  var od=e.target.closest('[data-ord]');if(od){try{localStorage.setItem(ORD_KEY,od.dataset.ord)}catch(_){}renderBudget();return}
  if(e.target.closest('[data-act=bfopen]')){bFOpen=!bFOpen;renderBudget();return}
  var br=e.target.closest('[data-brm]');if(br){var kb=br.dataset.brm;if(kb==='grp')bGrp='all';else if(kb==='sc')dSc='total';else dN=6;dSel=null;rSel=null;gSel=null;renderBudget();return}
  if(e.target.closest('[data-act=bclear]')){bGrp='all';dSc='total';dN=6;dSel=null;rSel=null;gSel=null;renderBudget();return}
  var ds=e.target.closest('[data-dsc]');if(ds){dSc=ds.dataset.dsc;dSel=null;rSel=null;gSel=null;renderBudget();window.scrollTo(0,0);return}
  var g=e.target.closest('[data-act=dbar]');if(g){dSel=Number(g.dataset.i);renderBudget();return}
  var rb=e.target.closest('[data-act=rbar]');if(rb){var ri0=Number(rb.dataset.i);rSel=rSel===ri0?null:ri0;renderBudget();return}
  var rg=e.target.closest('[data-act=rgm]');if(rg){gSel=gSel===rg.dataset.ym?null:rg.dataset.ym;renderBudget();return}
  var am=e.target.closest('[data-act=anom]');if(am){aSel=aSel===am.dataset.ym?null:am.dataset.ym;renderBudget();return}
  if(e.target.closest('[data-act=anocsv]')){download('tetto-ano-'+cur+'.csv',anoCSV(),'text/csv;charset=utf-8');toast('Planilha do ano salva em Downloads');return}
  var b=e.target.closest('[data-act]');if(!b)return;
  var a=b.dataset.act;
  /* tocar numa categoria abre o formulário dela; + Nova categoria abre o mesmo formulário, já na faixa */
  if(a==='e1'){var ec=catById(b.dataset.id);if(ec)nav.catForm(ec,{orc:true});return}
  if(a==='addcat'){nav.catForm(null,{tipo:'d',orc:true,g:b.dataset.g||'n'});return}
});

export function abrirOrcamento(g){bView='tetos';bGrp=g;nav.setTab('budget')}
