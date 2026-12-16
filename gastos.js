/* Controle de gastos — protótipo v2 (dados só neste aparelho, em localStorage) */
(function(){
'use strict';
var KEY='benelux2027-gastos-v1';
(function(){try{if(document.getElementById('gx-crit'))return;var st=document.createElement('style');st.id='gx-crit';
st.textContent='.gx .cs.cpl{display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important;gap:4px!important;width:max-content;max-width:100%}.gx .cs.cpl button{margin:0!important;min-width:40px!important;padding:6px 9px!important;border-radius:8px!important;flex:none}.gx .mrow[data-m]{grid-template-columns:minmax(0,1.4fr) auto minmax(0,1fr) auto!important}@media (max-width:560px){.gx .mrow[data-m]{grid-template-columns:1fr 1fr!important}.gx .mrow[data-m]>label:nth-child(1),.gx .mrow[data-m]>label:nth-child(2){grid-column:1/-1!important}}';
document.head.appendChild(st)}catch(e){}})();
var root=document.getElementById('gx');
function $(s,r){return (r||root).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||root).querySelectorAll(s))}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
var BASE=['EUR','USD','BRL'];
function curList(){return BASE.concat(((typeof S!=='undefined'&&S&&S.extra)||[]).map(function(x){return x.code}))}
function curSym(c){return c==='EUR'?'€':c==='USD'?'US$':c==='BRL'?'R$':c}
function curOpts(sel){return curList().map(function(c){return '<option'+(c===sel?' selected':'')+'>'+c+'</option>'}).join('')}

/* ---------- padrões ---------- */
var DEFB=[['pass','Passagem',0,'BRL','pre',0],['alim','Alimentação',0,'EUR','trip',1],['hosp','Hospedagem',0,'EUR','trip',1],['transp','Transporte',0,'EUR','trip',1],['ingr','Passeios e Ingressos',0,'EUR','trip',1],['extras','Extras',0,'EUR','trip',1],['compras','Compras',0,'EUR','trip',1]];
function defCats(){return DEFB.map(function(x){return{id:x[0],name:x[1]}})}
function defLines(){
  var L=[];
  DEFB.forEach(function(x){
    if(x[0]==='hosp'){
      [['Bruxelas 3 a 4/10 · Motel One, com café (reservado; cancelamento grátis até 03/10)',153.4],['Luxemburgo 4 a 7/10 · Maison Melu Gare, sem café (reservado; cancelamento grátis até 02/10)',630],['Bruges 7 a 9/10 · B&B Heart of Bruges, com café (a reservar; cancelamento grátis antes de 06/10)',298],['Bruxelas 9 a 12/10 · OPO Hotel, Suíte Executiva (reservado; cancelamento grátis até 05/10; pagar em outubro)',567]].forEach(function(h,i){L.push({id:'l_hosp'+i,cat:'hosp',label:h[0],qty:1,unit:h[1],val:h[1],cur:'EUR',when:'trip',bal:true})});return}
    if(x[0]==='alim'){
      [['Café da manhã (estimativa)',150],['Almoço (estimativa)',450],['Jantar (estimativa)',700]].forEach(function(f,i){L.push({id:'l_alim'+i,cat:'alim',label:f[0],qty:1,unit:f[1],val:f[1],cur:'EUR',when:'trip',bal:true})});return}
    if(x[0]==='transp'){
      L.push({id:'l_transp0',cat:'transp',label:'Trens e transporte local (estimativa)',qty:1,unit:250,val:250,cur:'EUR',when:'trip',bal:true});return}
    if(x[0]==='pass'){
      L.push({id:'l_pass0',cat:'pass',label:'Taxas da passagem LATAM (milhas; valor a confirmar)',qty:1,unit:0,val:0,cur:'BRL',when:'pre',bal:false});return}
    if(x[0]==='ingr'){
      [['Plantin-Moretus',12],['Casemates du Bock',11],['Castelo de Vianden',13],['Gravensteen (Gante)',15],['Belfort de Gante',13],['Atomium (opcional, a confirmar)',17],['Teleférico de Vianden (opcional, a confirmar)',9.5],['Belfort de Bruges (opcional, a confirmar)',15],['Barco em Bruges (opcional, a confirmar)',13.5],['Catedral de Antuérpia (opcional, a confirmar)',8],['Mudam (opcional, a confirmar)',10]].forEach(function(t,i){L.push({id:'l_ingr'+i,cat:'ingr',label:t[0],qty:2,unit:t[1],val:t[1]*2,cur:'EUR',when:'trip',bal:true})});return}
    L.push({id:'l_'+x[0],cat:x[0],label:'',qty:1,unit:x[2],val:x[2],cur:'EUR',when:x[4],bal:!!x[5]})});
  return L}
function defCountries(){return[{name:'Brasil',cur:'BRL'},{name:'Bélgica',cur:'EUR'},{name:'Luxemburgo',cur:'EUR'}]}
function defRoute(){return[{from:'1900-01-01',c:'Brasil'},{from:'2027-10-03',c:'Bélgica'},{from:'2027-10-04',c:'Luxemburgo'},{from:'2027-10-07',c:'Bélgica'},{from:'2027-10-13',c:'Brasil'}]}
function defaults(){return{
  v:3,mig:{bx3:1,bx4:1,bx5:1,bx6:1,bx7:1},
  rates:{usdBrl:5.28,eurBrl:6.0},
  extra:[],
  trip:{start:'2027-10-03',end:'2027-10-12'},
  refDate:'',
  methods:[
    {id:'cash',name:'Cash EUR',cur:'EUR',dcur:'EUR',init:0,cnt:true},
    {id:'wiseusd',name:'Wise USD',cur:'USD',dcur:'EUR',init:0,cnt:true},
    {id:'wiseeur',name:'Wise EUR',cur:'EUR',dcur:'EUR',init:0,cnt:true},
    {id:'c6eur',name:'C6 EUR',cur:'EUR',dcur:'EUR',init:0,cnt:true},
    {id:'nomad',name:'Nomad USD',cur:'USD',dcur:'EUR',init:0,cnt:true},
    {id:'c6usd',name:'C6 USD',cur:'USD',dcur:'EUR',init:0,cnt:true},
    {id:'brcard',name:'Cartão BR (R$)',cur:'BRL',dcur:'BRL',init:0,cnt:false}
  ],
  cats:defCats(),budget:defLines(),
  countries:defCountries(),route:defRoute(),
  entries:[],mc:[],
  last:{method:'cash',cat:'alim',cur:'EUR'}
}}
var MIGCHG=false;
function migrate(o){
  if(o.v===1){
    o.budget.forEach(function(b){b.when=b.pre?'pre':'trip';b.bal=!b.pre;b.cur=b.cur||'EUR';delete b.pre});
    o.entries.forEach(function(e){if(e.t==='g'){var m=o.methods.filter(function(x){return x.id===e.m})[0];e.cur=m?m.cur:'EUR';e.debit=e.amt}});
    if(!o.methods.some(function(m){return m.id==='brcard'}))o.methods.push({id:'brcard',name:'Cartão BR (R$)',cur:'BRL',init:0,cnt:false});
    o.last=o.last||{};o.last.cur='EUR';o.v=2;
  }
  if(o.v<3)(function(){var pd=o.budget.filter(function(b){return b.id==='pedagio'})[0];if(pd&&pd.name==='Pedágio e vinheta')pd.name='Carro';
    var at=o.budget.map(function(b){return b.id}).indexOf('extras')+1||o.budget.length;
    [['compras','Compras'],['outros','Outros']].forEach(function(x){if(!o.budget.some(function(b){return b.id===x[0]})){o.budget.splice(at,0,{id:x[0],name:x[1],val:0,cur:'EUR',when:'trip',bal:true});at++}})})();
  if(o.v<3){o.cats=o.budget.map(function(b){return{id:b.id,name:b.name}});o.budget=o.budget.map(function(b){return{id:'l_'+b.id,cat:b.id,label:'',val:b.val,cur:b.cur||'EUR',when:b.when||'trip',bal:!!b.bal}});o.v=3}
  if(!o.extra)o.extra=[];
  if(!o.mc)o.mc=[];
  o.budget.forEach(function(l){if(l.qty===undefined){l.qty=1;l.unit=l.val}});
  if(o.rates.usdBrl===undefined)o.rates.usdBrl=Math.round((o.rates.usdEur||0.88)*o.rates.eurBrl*10000)/10000;
  o.extra.forEach(function(x){if(x.brl===undefined)x.brl=Math.round(o.rates.eurBrl/(x.perEur||1)*10000)/10000});
  if(!o.countries){o.countries=defCountries();o.route=defRoute()}
  o.methods.forEach(function(m){if(!m.dcur)m.dcur=m.cur==='USD'?'EUR':m.cur});
  /* v189: a linha "Pré Viagem" (2 × € 125) de Ingressos e passeios vira um ingresso por linha; roda uma vez, só se a linha ainda existir como estava */
  (function(){var cs=(o.cats||[]).filter(function(c){return c.id==='ingr'||/ingress/i.test(c.name||'')}).map(function(c){return c.id});
    for(var i=0;i<o.budget.length;i++){var l=o.budget[i];
      if(cs.indexOf(l.cat)>-1&&l.when==='pre'&&/^pr[e\u00e9]\s*viagem$/i.test(String(l.label||'').trim())&&l.qty===2&&Math.abs(l.unit-125)<0.005&&l.cur==='EUR'&&!o.budget.some(function(b){return b.id==='ing_plitvice'})){
        var T=[['ing_plitvice','Plitvice',23],['ing_postojna','Postojna + Predjama',55],['ing_muralhas','Muralhas de Dubrovnik',40],['ing_krka','Krka (opcional)',30]];
        o.budget.splice.apply(o.budget,[i,1].concat(T.map(function(t){return{id:t[0],cat:l.cat,label:t[1],qty:2,unit:t[2],val:t[2]*2,cur:'EUR',when:'pre',bal:!!l.bal}})));
        MIGCHG=true;break}}})();
  /* v196: Muralhas já estão em "Antes"; entram também o Castelo de Ljubljana e o de Bled. Roda uma vez (marca em o.mig), para não voltar se você apagar a linha */
  if(!(o.mig&&o.mig.l196)){
    var ix=-1;for(var j=0;j<o.budget.length;j++){if(o.budget[j].id==='ing_muralhas'){ix=j;break}}
    o.mig=o.mig||{};o.mig.l196=1;MIGCHG=true;
    if(ix>=0&&!o.budget.some(function(b){return b.id==='ing_lj'||b.id==='ing_bled'})){
      var m0=o.budget[ix],A=[['ing_lj','Castelo de Ljubljana + funicular',21],['ing_bled','Castelo de Bled',19]];
      o.budget.splice.apply(o.budget,[ix+1,0].concat(A.map(function(t){return{id:t[0],cat:m0.cat,label:t[1],qty:2,unit:t[2],val:t[2]*2,cur:'EUR',when:'pre',bal:!!m0.bal}})))}}
  /* bx3: categorias do Benelux na ordem do portal dos Bálcãs (roda uma vez; mantém suas edições) */
  if(!(o.mig&&o.mig.bx3)){(function(){
    var cats=o.cats||[],bud=o.budget||[],ent=o.entries||[];
    function hasC(id){return cats.some(function(c){return c.id===id})}
    function setName(id,n){cats.forEach(function(c){if(c.id===id)c.name=n})}
    var food={cafe:'Café da manhã',almoco:'Almoço',jantar:'Jantar'};
    if(Object.keys(food).some(hasC)&&!hasC('alim'))cats.push({id:'alim',name:'Alimentação'});
    Object.keys(food).forEach(function(k){if(!hasC(k))return;
      bud.forEach(function(l){if(l.cat===k){l.cat='alim';if(!l.label)l.label=food[k]}});
      ent.forEach(function(e){if(e.cat===k){e.cat='alim';if(!e.ln){var ln=bud.filter(function(l){return l.cat==='alim'&&l.label===food[k]})[0];if(ln)e.ln=ln.id}}});
      if(o.last&&o.last.cat===k)o.last.cat='alim';
      cats=cats.filter(function(c){return c.id!==k})});
    if(hasC('outros')){
      if(!hasC('extras'))cats.push({id:'extras',name:'Extras'});
      bud.forEach(function(l){if(l.cat==='outros')l.cat='extras'});
      ent.forEach(function(e){if(e.cat==='outros')e.cat='extras'});
      if(o.last&&o.last.cat==='outros')o.last.cat='extras';
      cats=cats.filter(function(c){return c.id!=='outros'})}
    setName('transp','Transporte');setName('ingr','Passeios e Ingressos');
    if(!hasC('pass')&&!cats.some(function(c){return /^passagens?$/i.test((c.name||'').trim())})){cats.push({id:'pass',name:'Passagem'});bud.push({id:'l_pass0',cat:'pass',label:'Taxas da passagem LATAM (milhas; valor a confirmar)',qty:1,unit:0,val:0,cur:'BRL',when:'pre',bal:false})}
    var ORD=['pass','alim','hosp','transp','ingr','extras','compras'];
    function rk(id){var i=ORD.indexOf(id);return i<0?ORD.length:i}
    cats=cats.map(function(c,i){return{c:c,i:i}}).sort(function(a,b){return rk(a.c.id)-rk(b.c.id)||a.i-b.i}).map(function(x){return x.c});
    var pos={};cats.forEach(function(c,i){pos[c.id]=i});
    bud=bud.map(function(l,i){return{l:l,i:i}}).sort(function(a,b){return (pos[a.l.cat]||0)-(pos[b.l.cat]||0)||a.i-b.i}).map(function(x){return x.l});
    o.cats=cats;o.budget=bud;o.mig=o.mig||{};o.mig.bx3=1;MIGCHG=true})()}
  /* bx4: junta categorias duplicadas pelo nome (ex.: Passagem criada por você + a do portal) */
  if(!(o.mig&&o.mig.bx4)){(function(){
    var cats=o.cats||[],bud=o.budget||[],ent=o.entries||[],seen={},drop={},ch=false;
    function nk(n){return (n||'').trim().toLowerCase().replace(/s$/,'')}
    cats.forEach(function(c){var k=nk(c.name);if(!k)return;
      if(seen[k]){drop[c.id]=seen[k];ch=true}else seen[k]=c.id});
    if(ch){
      Object.keys(drop).forEach(function(id){
        var to=drop[id];
        bud=bud.filter(function(l){return !(l.cat===id&&l.id==='l_pass0'&&!(+l.val))});
        bud.forEach(function(l){if(l.cat===id)l.cat=to});
        ent.forEach(function(e){if(e.cat===id)e.cat=to});
        if(o.last&&o.last.cat===id)o.last.cat=to});
      cats=cats.filter(function(c){return !drop[c.id]});
      o.cats=cats;o.budget=bud;MIGCHG=true}
    o.mig=o.mig||{};o.mig.bx4=1})()}
  /* bx5: hotel de 3/10 reservado (só mexe se você não editou a linha) */
  if(!(o.mig&&o.mig.bx5)){(function(){
    (o.budget||[]).forEach(function(l){if(l.id==='l_hosp0'&&/Motel One \(estimativa/.test(l.label||'')&&+l.unit===100){
      l.label='Bruxelas 3 a 4/10 · Motel One, com café (reservado; cancelamento grátis até 03/10)';l.unit=153.4;l.val=153.4;MIGCHG=true}});
    o.mig=o.mig||{};o.mig.bx5=1})()}
  /* bx6: ordem padrão por nome (Passagem, Alimentação, Hospedagem, Transporte, Passeios e Ingressos, Extras, Compras); depois a ordem é sua (setas) */
  if(!(o.mig&&o.mig.bx6)){(function(){
    var N=['passagem','alimentacao','hospedagem','transporte','passeios e ingressos','extras','compras'];
    function nn(s){return (s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').trim().replace(/^passagens$/,'passagem')}
    function rk(c){var i=N.indexOf(nn(c.name));return i<0?N.length:i}
    var cs=(o.cats||[]).map(function(c,i){return{c:c,i:i}});
    var before=cs.map(function(x){return x.c.id}).join();
    cs.sort(function(a,b){return rk(a.c)-rk(b.c)||a.i-b.i});
    o.cats=cs.map(function(x){return x.c});
    if(o.cats.map(function(c){return c.id}).join()!==before)MIGCHG=true;
    o.mig=o.mig||{};o.mig.bx6=1})()}
  /* bx7: hotel de Luxemburgo reservado (só mexe se você não editou a linha) */
  if(!(o.mig&&o.mig.bx7)){(function(){
    (o.budget||[]).forEach(function(l){if(l.id==='l_hosp1'&&/Hôtel JJ32 \(estimativa/.test(l.label||'')&&+l.unit===470){
      l.label='Luxemburgo 4 a 7/10 · Maison Melu Gare, sem café (reservado; cancelamento grátis até 02/10)';l.unit=630;l.val=630;MIGCHG=true}});
    o.mig=o.mig||{};o.mig.bx7=1})()}
  return o}
function load(){try{var r=localStorage.getItem(KEY);if(r){var o=JSON.parse(r);if(o&&(o.v===1||o.v===2||o.v===3))return migrate(o)}}catch(e){}return defaults()}
var S=load();
try{if(fixOrphans())MIGCHG=true}catch(e){}
if(MIGCHG){MIGCHG=false;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}try{pushDiff()}catch(e){}}
/* ---------- SYNC (Firebase: Firestore + login Google) ----------
   config: documento data/config; lançamentos: um documento por lançamento em entries/{id}.
   O localStorage continua sendo o cache local; o Firestore guarda a cópia compartilhada. */
var SYNC={on:false,ready:false,uid:null,unsubs:[],pushed:{},cfgPushed:'',cfg:null,ent:[],cfgSeen:false,entSeen:false,cfgServer:false,entServer:false,cfgSig:null,entSig:null,bound:false,slow:false,slowT:0,rev:0,hi:0,sendRev:0,cfgBusy:false,cfgAgain:false,cfgCache:false,cfgRetryT:0,healing:false,notice:null};
var HIKEY='benelux2027-cfgrev',REJKEY='benelux2027-cfg-rejeitado';
var CFGK=['v','cats','budget','methods','rates','extra','countries','route','trip','refDate','ratesAt','mc','mig'];
var SKEY='benelux2027-synced';
function cfgOf(o){var c={};CFGK.forEach(function(k){if(o[k]!==undefined)c[k]=o[k]});return c}
function jclean(o){return JSON.parse(JSON.stringify(o))}
function byId(a,b){return a.id<b.id?-1:a.id>b.id?1:0}
function refreshUI(){
  if(root){
    var busy=false;
    if(tab==='lancar'){var a=document.activeElement;busy=!!((a&&a.closest&&a.closest('#g-form,#t-form,#a-form'))||F.edit||F.editT||F.editA||($('#g-amt')&&$('#g-amt').value))}
    if(tab==='moeda'){var a2=document.activeElement;busy=!!((a2&&a2.closest&&a2.closest('#mc-form'))||MC.edit||MC.rowEdit||MC.brl||MC.amt||(a2&&(['c-usd','c-brl','x-code','x-rate','cv-amt'].indexOf(a2.id)>-1||(a2.dataset&&a2.dataset.f==='brl'))))}
    if(!busy){try{render()}catch(e){}}
  }
  try{document.dispatchEvent(new Event('gx-sync'))}catch(e){}
}
/* v210: um lançamento nunca fica sem o meio de pagamento: se o cadastro do meio sumiu da lista, ele é recriado com o mesmo código */
function fixOrphans(){
  var KNOWNM={'mwuxlp06g351':'Pix'},have={},n=0,ch=false,made=[];S.methods.forEach(function(m){have[m.id]=1;if(/^Meio recuperado/.test(m.name||''))n++});
  (S.entries||[]).forEach(function(e){if(!e)return;
    ['m','from','to'].forEach(function(k){var id=e[k];if(!id||have[id])return;
      var cur=(k==='m'&&e.cur)||'EUR',nm=KNOWNM[id]||('Meio recuperado '+(++n));
      S.methods.push({id:id,name:nm,cur:cur,dcur:cur,init:0,cnt:false});have[id]=1;ch=true;made.push(nm)})});
  if(ch){try{toast('Recriei o meio de pagamento que sumiu da lista: '+made.join(', ')+'. Confira o nome e o saldo em Meios.')}catch(e){}}
  return ch}
function applyCfg(c){Object.keys(c).forEach(function(k){S[k]=c[k]});if(!c.mig)delete S.mig;migrate(S);if(fixOrphans())MIGCHG=true;if(!S.last)S.last={method:'cash',cat:'alim',cur:'EUR'}}
function setBaseline(entList){SYNC.pushed={};entList.forEach(function(e){SYNC.pushed[e.id]=JSON.stringify(e)})}
function pushDiff(){
  if(!SYNC.on||!SYNC.ready||!window.FB)return;
  var ops=[],cur={};
  S.entries.forEach(function(e){if(!e||!e.id)return;var j=JSON.stringify(e);cur[e.id]=j;if(SYNC.pushed[e.id]!==j)ops.push({set:['entries/'+e.id,jclean(e)]})});
  Object.keys(SYNC.pushed).forEach(function(id){if(!(id in cur))ops.push({del:'entries/'+id})});
  if(ops.length){SYNC.pushed=cur;FB.batch(ops)}
  cfgPush();
}
/* ---- v210: trava do orçamento (configuração). A gravação só vale se a versão da nuvem for a que este aparelho viu (rev);
   senão a nuvem vence, o ajuste não salvo fica guardado e a versão anterior sempre fica no histórico (cfghist). ---- */
function devLabel(){var ap='navegador';try{if(navigator.standalone||window.matchMedia('(display-mode: standalone)').matches)ap='app na tela inicial'}catch(e){}return ap}
function setHi(r){if(r>SYNC.hi){SYNC.hi=r;try{localStorage.setItem(HIKEY,SYNC.uid+':'+r)}catch(e){}}}
function stashLocal(why){try{localStorage.setItem(REJKEY,JSON.stringify({c:jclean(cfgOf(S)),at:Date.now(),why:why||''}))}catch(e){}SYNC.notice={at:Date.now(),why:why||''};try{toast('Seu último ajuste não foi salvo: '+(why||'a nuvem estava mais nova')+'. Ele ficou guardado em Versões salvas.')}catch(e){}}
function cfgPush(force){
  if(!window.FB||!SYNC.on||!SYNC.ready)return;
  var cj=JSON.stringify(cfgOf(S));
  if(!force&&cj===SYNC.cfgPushed)return;
  if(!FB.cfgSave){FB.batch([{set:['data/config',{c:jclean(cfgOf(S)),ts:Date.now()}]}]);SYNC.cfgPushed=cj;return}
  if(SYNC.cfgBusy){SYNC.cfgAgain=true;return}
  SYNC.cfgBusy=true;clearTimeout(SYNC.cfgRetryT);
  var base=force?Math.max(SYNC.rev,SYNC.hi):SYNC.rev;SYNC.sendRev=base+1;
  var payload={c:jclean(cfgOf(S)),ts:Date.now(),by:(FB.user&&FB.user.email)||'',dev:devLabel()};
  FB.cfgSave('data/config','cfghist',base,payload,!!force).then(function(r){
    SYNC.cfgBusy=false;
    if(r&&r.ok){SYNC.rev=r.rev;setHi(r.rev);SYNC.cfgPushed=cj;SYNC.cfgAgain=false;
      if(JSON.stringify(cfgOf(S))!==cj)cfgPush();
      try{document.dispatchEvent(new Event('gx-sync'))}catch(e){}}
    else cfgConflict(r&&r.cur,r&&r.rev)
  }).catch(function(e){
    SYNC.cfgBusy=false;
    if(e&&e.code==='permission-denied')return;
    SYNC.cfgRetryT=setTimeout(function(){cfgPush()},8000)});
}
function cfgConflict(cur,rev){
  if(cur&&cur.c){SYNC.cfg=cur;stashLocal('outro aparelho mudou o orçamento antes');SYNC.rev=rev||0;
    if((rev||0)>=SYNC.hi){setHi(rev||0);applyCfg(cur.c);SYNC.cfgPushed=JSON.stringify(cfgOf(S));try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}if(MIGCHG){MIGCHG=false;SYNC.cfgPushed='';save()}refreshUI()}
    else cfgHeal(cur)}
}
/* a nuvem "voltou no tempo" (rev menor do que já vimos): um app antigo gravou por cima. Restaura a última versão do histórico. */
function cfgHeal(d){
  if(SYNC.healing||!window.FB||!FB.cfgHist)return;SYNC.healing=true;
  FB.cfgHist('cfghist',12).then(function(h){
    SYNC.healing=false;
    var last=null;(h||[]).forEach(function(x){if(x&&x.c&&!x.legacy&&(!last||(x.rev||0)>(last.rev||0)))last=x});
    if(!last)return;
    SYNC.rev=(d&&d.rev)||0;applyCfg(jclean(last.c));SYNC.cfgPushed='';
    try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}
    cfgPush(true);refreshUI();
    try{toast('Um aparelho com o app desatualizado gravou o orçamento por cima. Restaurei a versão mais recente e guardei a outra em Versões salvas.')}catch(e){}
  }).catch(function(){SYNC.healing=false})
}
/* aplica a configuração vinda da nuvem. Retorna 0 = não aplicou, 1 = aplicou, 2 = aplicou e migrou algo (precisa regravar) */
function cfgIn(){
  var d=SYNC.cfg;if(!d||!d.c)return 0;
  var rv=d.rev||0;
  if(rv<SYNC.hi){if(!SYNC.cfgCache){cfgHeal(d)}return 0}
  var pend=SYNC.ready&&(SYNC.cfgBusy||JSON.stringify(cfgOf(S))!==SYNC.cfgPushed);
  if(pend){
    if(rv<=Math.max(SYNC.rev,SYNC.cfgBusy?SYNC.sendRev:0))return 0;
    stashLocal('outro aparelho mudou o orçamento antes')}
  SYNC.rev=rv;setHi(rv);
  applyCfg(d.c);var mg=MIGCHG;MIGCHG=false;SYNC.cfgPushed=mg?'':JSON.stringify(cfgOf(S));
  return mg?2:1}
function step(changed){
  if(!SYNC.on||!SYNC.cfgSeen||!SYNC.entSeen)return;
  if(SYNC.ready&&!changed)return;
  var synced=false;try{synced=localStorage.getItem(SKEY)===SYNC.uid}catch(e){}
  if(!SYNC.ready){
    if(!synced&&!(SYNC.cfgServer&&SYNC.entServer))return;
    var rem=SYNC.ent.slice().sort(byId),ids={};rem.forEach(function(e){ids[e.id]=1});
    if(synced){S.entries=rem}
    else{S.entries=rem.concat(S.entries.filter(function(e){return e&&e.id&&!ids[e.id]}).map(jclean)).sort(byId)}
    setBaseline(rem);
    if(!cfgIn())SYNC.cfgPushed=(SYNC.cfg&&SYNC.cfg.c)?JSON.stringify(cfgOf(S)):'';
    try{localStorage.setItem(SKEY,SYNC.uid)}catch(e){}
    SYNC.ready=true;save();refreshUI();applyLock();return;
  }
  S.entries=SYNC.ent.slice().sort(byId);setBaseline(S.entries);
  var mg=cfgIn()===2;
  try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}
  if(mg)save();
  refreshUI();
}
function syncStop(){clearTimeout(SYNC.slowT);SYNC.slow=false;SYNC.unsubs.forEach(function(f){try{f()}catch(e){}});SYNC.unsubs=[];SYNC.on=false;SYNC.ready=false;SYNC.cfgSeen=SYNC.entSeen=SYNC.cfgServer=SYNC.entServer=false;SYNC.cfgSig=SYNC.entSig=null}
function syncStart(u){
  syncStop();SYNC.uid=u.uid;SYNC.on=true;try{var hv=(localStorage.getItem(HIKEY)||'').split(':');SYNC.hi=hv[0]===u.uid?(+hv[1]||0):0}catch(e){SYNC.hi=0}SYNC.rev=0;SYNC.slowT=setTimeout(function(){SYNC.slow=true;applyLock()},12000);
  SYNC.unsubs.push(FB.watchDoc('gx-cfg','data/config',function(d,meta){
    var sg=JSON.stringify(d);var ch=sg!==SYNC.cfgSig||(!meta.fromCache&&SYNC.cfgCache);SYNC.cfgCache=!!meta.fromCache;SYNC.cfgSig=sg;SYNC.cfg=d;SYNC.cfgSeen=true;if(!meta.fromCache)SYNC.cfgServer=true;step(ch)}));
  SYNC.unsubs.push(FB.watchCol('gx-ent','entries',function(list,meta){
    var sg=JSON.stringify(list);var ch=sg!==SYNC.entSig;SYNC.entSig=sg;SYNC.ent=list;SYNC.entSeen=true;if(!meta.fromCache)SYNC.entServer=true;step(ch)}));
}
function cloudInfo(){
  if(!window.FB||!FB.user)return{off:true};
  var ts=SYNC.cfg&&SYNC.cfg.ts?new Date(SYNC.cfg.ts).toLocaleString('pt-BR'):'';
  return{off:false,on:SYNC.on,ready:SYNC.ready,server:!!(SYNC.cfgServer&&SYNC.entServer),cfg:!!(SYNC.cfg&&SYNC.cfg.c),ts:ts,cent:SYNC.ent.length,lent:S.entries.length};
}
function forceUp(){
  if(!SYNC.on||!window.FB)return false;
  var ops=[],cur={};
  S.entries.forEach(function(e){if(e&&e.id){cur[e.id]=JSON.stringify(e);ops.push({set:['entries/'+e.id,jclean(e)]})}});
  SYNC.ent.forEach(function(e){if(e&&e.id&&!(e.id in cur))ops.push({del:'entries/'+e.id})});
  FB.batch(ops);
  SYNC.pushed=cur;SYNC.ready=true;cfgPush(true);
  try{localStorage.setItem(SKEY,SYNC.uid)}catch(e){}
  try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}
  return true;
}
function forceDown(){
  if(!SYNC.on||!window.FB)return false;
  if(!(SYNC.cfg&&SYNC.cfg.c)&&!SYNC.ent.length)return false;
  S.entries=SYNC.ent.slice().sort(byId);setBaseline(S.entries);
  if(SYNC.cfg&&SYNC.cfg.c){applyCfg(SYNC.cfg.c);SYNC.cfgPushed=JSON.stringify(cfgOf(S));SYNC.rev=SYNC.cfg.rev||0;setHi(SYNC.rev)}
  SYNC.ready=true;
  try{localStorage.setItem(SKEY,SYNC.uid)}catch(e){}
  save();return true;
}
function mountStrip(){var el=document.getElementById('gx-sync');if(!el)return;if(window.FB)FB.strip(el);else el.innerHTML='<span class="fbs">☁ Salvo só neste aparelho (Firebase indisponível)</span>'}
function waitSync(){if(!window.FB||!FB.user||!SYNC.on||SYNC.ready)return false;var sb=false;try{sb=localStorage.getItem(SKEY)===SYNC.uid}catch(e){}return !sb}
function canWrite(){return !window.FB||!!(FB.user&&FB.status&&FB.status.state!=='denied')}
var lockWas=null,fbWait=true;
function applyLock(){
  if(!root)return;
  var lock=!canWrite()||waitSync(),g=$('#gx-gate');
  root.classList.toggle('locked',lock);
  if(g){
    g.hidden=!lock;
    if(lock){
      var stt=window.FB&&FB.status?FB.status.state:'nofb',msg,btn='';
      if(!window.FB){msg=fbWait?'<b>Carregando o login…</b>':'<b>Não foi possível carregar o login.</b> Sem internet, o Controle de Gastos não abre. Conecte-se e recarregue a página.'}
      else if(stt==='init'){msg='<b>Verificando o login…</b>'}
      else if(waitSync()){msg=SYNC.slow?'<b>Não consegui baixar os dados da nuvem neste navegador.</b> A conta está certa, mas o servidor não respondeu. Causas comuns: bloqueador de anúncios ou de rastreamento, VPN, proxy ou rede da empresa, modo de navegação privada. Teste desativando o bloqueador para este site, ou use outra rede, e recarregue a página. Enquanto isso, nada é mostrado para não exibir dados errados.':'<b>Baixando seus dados da nuvem…</b> Na primeira visita neste aparelho isso leva alguns segundos.'}
      else if(stt==='denied'){msg='<b>Esta conta não tem acesso.</b> Entre com uma das contas Google autorizadas.';btn='<button type="button" class="btn" id="gate-out">Trocar de conta</button>'}
      else{msg='<b>Entre com o Google para usar o Controle de Gastos.</b> Só assim os lançamentos são salvos na nuvem e aparecem nos dois celulares. Você entra uma vez por aparelho.';btn='<button type="button" class="btn" id="gate-in">Entrar com Google</button>'}
      g.innerHTML='<h3>'+(waitSync()?'☁ Sincronizando os dados':'🔒 Controle de Gastos bloqueado')+'</h3><p style="margin:0;font-size:15px">'+msg+'</p>'+btn;
      var bi=$('#gate-in'),bo=$('#gate-out');
      if(bi)bi.onclick=function(){FB.login()};
      if(bo)bo.onclick=function(){FB.logout()};
    }
  }
  if(lockWas===true&&!lock){try{render()}catch(e){}}
  lockWas=lock;
}
function initSync(){
  if(SYNC.bound||!window.FB)return;SYNC.bound=true;mountStrip();
  FB.onAuth(function(u){syncStop();if(u)syncStart(u);else refreshUI();applyLock()});
  FB.onStatus(function(s){if(s.state==='denied'||s.state==='out')syncStop();applyLock()});
  applyLock();
}
if(root){setTimeout(function(){fbWait=false;applyLock()},5000)}
if(window.FB)initSync();else{document.addEventListener('fb-ready',initSync);if(root)setTimeout(applyLock,0);if(root)setTimeout(function(){if(!window.FB)mountStrip()},4000)}


/* ---------- formatação e conversão ---------- */
var nfc={};
function money(v,c){c=c||'EUR';if(!nfc[c]){try{nfc[c]=new Intl.NumberFormat('pt-BR',{style:'currency',currency:c})}catch(e){nfc[c]={format:function(x){return c+' '+(Math.round(x*100)/100).toLocaleString('pt-BR',{minimumFractionDigits:2})}}}}return nfc[c].format(v||0)}
function num(s){s=String(s==null?'':s).trim().replace(/\s/g,'');if(!s)return NaN;if(s.indexOf(',')>-1)s=s.replace(/\./g,'').replace(',','.');return parseFloat(s)}
function brlPer(c){if(c==='BRL')return 1;if(c==='EUR')return S.rates.eurBrl;if(c==='USD')return S.rates.usdBrl;var x=S.extra.filter(function(e){return e.code===c})[0];return x?x.brl:1}
function perEur(c){return S.rates.eurBrl/brlPer(c)}
function toEUR(v,c){return v/perEur(c)}
function fromEUR(v,c){return v*perEur(c)}
function entryBrl(e){return e.brl!=null?e.brl:fromEUR(e.eur,'BRL')}
function conv(v,from,to){return from===to?v:fromEUR(toEUR(v,from),to)}
function r2(v){return Math.round(v*100)/100}
function fin(v){return (Math.round((+v||0)*100)/100).toFixed(2).replace('.',',')}
function finq(v){return String(Math.round(v*1000)/1000).replace('.',',')}
function fin4(v){var t=String(Math.round(v*10000)/10000);if(t.indexOf('.')<0)t+='.00';else if(t.split('.')[1].length<2)t+='0';return t.replace('.',',')}
function brl(eur){return money(eur*S.rates.eurBrl,'BRL')}
function both(eur){return money(eur)+' · '+brl(eur)}
function dnum(s){var p=String(s).split('-');return Date.UTC(+p[0],+p[1]-1,+p[2])/864e5}
function todayStr(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function fmtDate(s){var p=s.split('-');var d=new Date(Date.UTC(+p[0],+p[1]-1,+p[2]));return new Intl.DateTimeFormat('pt-BR',{weekday:'short',day:'2-digit',month:'2-digit',year:'2-digit',timeZone:'UTC'}).format(d).replace('.','')}
function mById(id){return S.methods.filter(function(m){return m.id===id})[0]}
function bById(id){return S.cats.filter(function(c){return c.id===id})[0]}
function lEur(l){return toEUR(l.val,l.cur)}
function isPre(e){return e.date<S.trip.start}
function isPost(e){return e.date>S.trip.end}
function wOf(e){return isPre(e)?'pre':(isPost(e)?'post':'trip')}
function debited(e){return e.debit!=null?e.debit:e.amt}

/* ---------- cálculos ---------- */
function balance(m){var b=m.init;S.entries.forEach(function(e){
  if(e.t==='g'&&e.m===m.id)b-=debited(e);
  else if(e.t==='t'){if(e.from===m.id)b-=e.out;if(e.to===m.id)b+=e.in}
  else if(e.t==='a'&&e.m===m.id)b+=e.delta});return b}
function stats(){
  var by={},byT={},byP={},byO={},spentT=0,spentP=0,spentO=0,spentTb=0,spentPb=0,spentOb=0;
  S.entries.forEach(function(e){if(e.t!=='g')return;by[e.cat]=(by[e.cat]||0)+e.eur;if(isPre(e)){byP[e.cat]=(byP[e.cat]||0)+e.eur;spentP+=e.eur;spentPb+=entryBrl(e)}else if(isPost(e)){byO[e.cat]=(byO[e.cat]||0)+e.eur;spentO+=e.eur;spentOb+=entryBrl(e)}else{byT[e.cat]=(byT[e.cat]||0)+e.eur;spentT+=e.eur;spentTb+=entryBrl(e)}});
  var budT=0,budP=0,budO=0,need=0,bT={},bP={},bO={},bBal={};
  S.budget.forEach(function(l){var v=lEur(l);if(l.when==='pre'){budP+=v;bP[l.cat]=(bP[l.cat]||0)+v}else if(l.when==='post'){budO+=v;bO[l.cat]=(bO[l.cat]||0)+v}else{budT+=v;bT[l.cat]=(bT[l.cat]||0)+v;if(l.bal)bBal[l.cat]=(bBal[l.cat]||0)+v}});
  Object.keys(bBal).forEach(function(c){need+=Math.max(0,bBal[c]-(byT[c]||0))});
  var total=dnum(S.trip.end)-dnum(S.trip.start)+1;
  var last='';S.entries.forEach(function(e){if(e.t==='g'&&!isPre(e)&&!isPost(e)&&e.date>last)last=e.date});
  var t=todayStr(),auto=(t>=S.trip.start&&t<=S.trip.end)?t:(last||S.trip.start);
  var ref=S.refDate||auto;
  var idx=Math.max(0,Math.min(total,dnum(ref)-dnum(S.trip.start)+1));
  var left=idx===0?total:Math.max(1,total-idx+1);
  var avail=0;S.methods.forEach(function(m){if(m.cnt)avail+=toEUR(balance(m),m.cur)});
  var rem=budT-spentT;
  return{by:by,byT:byT,byP:byP,byO:byO,bO:bO,spentO:spentO,spentOb:spentOb,budO:budO,bT:bT,bP:bP,spentT:spentT,spentTb:spentTb,spentPb:spentPb,spentP:spentP,budT:budT,budP:budP,need:need,rem:rem,total:total,ref:ref,idx:idx,left:left,avail:avail,
    perDay:rem/left,avg:idx>0?spentT/idx:0,proj:idx>0?spentT/idx*total:0,started:t>=S.trip.start||!!S.refDate||last!==''}
}

/* gasto de um dia x previsto por dia (o que sobrava do orçamento da viagem, dividido pelos dias que restavam) */
function dayInfo(date){var st=stats(),sp=0,before=0,n=0;
 S.entries.forEach(function(e){if(e.t!=='g'||isPre(e)||isPost(e))return;if(e.date===date){sp+=e.eur;n++}else if(e.date<date)before+=e.eur});
 var di=dnum(date)-dnum(S.trip.start)+1,left=Math.max(1,st.total-di+1),plan=(st.budT-before)/left;
 return{spent:sp,n:n,plan:Math.max(0,plan),inTrip:date>=S.trip.start&&date<=S.trip.end}}
if(!root){window.GX={dayInfo:dayInfo,stats:stats,money:money,brl:brl,both:both,S:function(){return S}};return}

/* ---------- estado do formulário ---------- */
var CI={bed:'<path d="M2 4v17M2 8h18a2 2 0 0 1 2 2v10M2 17h20M6 8v9"/>',coffee:'<path d="M10 2v2M14 2v2M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/>',
 food:'<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
 fuel:'<path d="M3 22h12M4 9h10M14 22V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v18M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 4 0V9.8a2 2 0 0 0-.6-1.4L18 5"/>',
 car:'<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2M9 17h6"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',
 road:'<path d="M4 19 8 5M20 19 16 5M12 6v2M12 12v2M12 18v2"/>',park:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/>',
 bus:'<path d="M8 6v6M15 6v6M2 12h19.6M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3M9 18h5"/><circle cx="7" cy="18" r="2"/><circle cx="16" cy="18" r="2"/>',
 ticket:'<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2ZM13 5v2M13 17v2M13 11v2"/>',
 bag:'<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4ZM3 6h18M16 10a4 4 0 0 1-8 0"/>',
 receipt:'<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1ZM16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8M12 17.5v-11"/>',
 plane:'<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2Z"/>',
 spark:'<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9ZM19 3v4M21 5h-4"/>',shield:'<path d="M20 13c0 5-3.5 7.5-7.7 8.9a1 1 0 0 1-.6 0C7.5 20.500 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.500-1.200 6.200-2.700a1.200 1.200 0 0 1 1.600 0C14.500 3.800 17 5 19 5a1 1 0 0 1 1 1Z"/>',
 dots:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',tag:'<path d="M12.600 2.600A2 2 0 0 0 11.200 2H4a2 2 0 0 0-2 2v7.200a2 2 0 0 0 .6 1.400l8.700 8.700a2.400 2.400 0 0 0 3.400 0l6.600-6.600a2.400 2.400 0 0 0 0-3.400Z"/><circle cx="7.500" cy="7.500" r=".5"/>'};
var CIMAP={pass:'plane',alim:'food',hosp:'bed',cafe:'coffee',almoco:'food',jantar:'food',comb:'fuel',pedagio:'road',estac:'park',transp:'bus',ingr:'ticket',extras:'spark',compras:'bag',outros:'dots',taxas:'receipt',carro:'car',voo:'plane'};
var CIKW=[[/hosped|hotel|aloja|dorm|pousada|airbnb/,'bed'],[/caf[eé]|padaria|lanche/,'coffee'],[/almo|jant|restaur|aliment|comida|refei|bar\b|jantar|mercado|supermerc/,'food'],[/combust|gasol|etanol|abastec/,'fuel'],[/aluguel|locadora|carro|ve[ií]culo/,'car'],[/ped[aá]gio|estrada|vinheta/,'road'],[/estacion/,'park'],[/transp|uber|bolt|t[aá]xi|taxi|metr|[oô]nibus|trem|barco|ferry|balsa/,'bus'],[/ingress|passeio|museu|parque|tour|entrada|atra/,'ticket'],[/compra|souvenir|lembran|presente|roupa/,'bag'],[/taxa|imposto|tarifa|multa/,'receipt'],[/passag|voo|a[eé]reo|bagagem/,'plane'],[/seguro|saúde|saude|farm/,'shield'],[/extra|divers|lazer/,'spark'],[/outro/,'dots']];
function ci(c){if(!c)return '';var k=CIMAP[c.id];if(!k){var n=(c.name||'').toLowerCase();for(var i=0;i<CIKW.length;i++)if(CIKW[i][0].test(n)){k=CIKW[i][1];break}}
  return '<span class="ci" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+CI[k||'tag']+'</svg></span>'}
var D={line:null,route:false};
function openIds(){try{return JSON.parse(localStorage.getItem('gx-orc-open')||'[]')}catch(e){return[]}}
function setOpen(ids){try{localStorage.setItem('gx-orc-open',JSON.stringify(ids))}catch(e){}}
function openCat(id){var o=openIds();if(o.indexOf(id)<0){o.push(id);setOpen(o)}}
function addCancels(l){l.forEach(function(p){var a=$('#'+p[0]);if(!a||(a.nextSibling&&a.nextSibling.className==='btn sec sm cx'))return;var c=document.createElement('button');c.type='button';c.className='btn sec sm cx';c.textContent='Cancelar';c.onclick=function(){$$('input',a.parentNode).forEach(function(i){i.value=i.id==='b-qty'?'1':''})};a.parentNode.insertBefore(c,a.nextSibling)})}
function catLines(id){return S.budget.filter(function(l){return l.cat===id})}
function lnName(l,i){return l.label||('Linha '+(i+1))}
function subTxt(e){var cls=catLines(e.cat),lq=e.ln?lnById(e.ln):(cls.length===1?cls[0]:null);return lq&&cls.indexOf(lq)>-1?' › '+esc(lnName(lq,cls.indexOf(lq))):''}
function lnById(id){return S.budget.filter(function(l){return l.id===id})[0]||null}
var F={ln:null,mode:'g',cat:null,meth:null,ecur:'EUR',step:1,country:null,ctouched:false,whereOpen:false,edit:null,editT:null,editA:null,brlTouched:false,tIn:false,debTouched:false,dateTouched:false,curTouched:false,ov:{},ovSrc:{},ovCur:null};
F.ecur=(mById(S.last.method)&&mById(S.last.method).dcur)||S.last.cur||'EUR';
var tab='lancar';try{tab=sessionStorage.getItem('gx-tab')||'lancar'}catch(e){}
var undoSnap=null,toastT=null;
function toast(msg,undo){
  var t=$('#gx-toast',document);if(!t)return;
  t.innerHTML='<span>'+esc(msg)+'</span>'+(undo?'<button type="button" id="gx-undo">Desfazer</button>':'');
  t.hidden=false;clearTimeout(toastT);toastT=setTimeout(function(){t.hidden=true},6000);
  var u=$('#gx-undo',document);if(u)u.onclick=function(){if(undoSnap){S.entries=JSON.parse(undoSnap);save();render()}t.hidden=true}
}
function snap(){undoSnap=JSON.stringify(S.entries)}
function stepOk(n){if(n===1)return !!mById(F.meth);if(n===2)return !!bById(F.cat)&&(catLines(F.cat).length>1?(!!F.ln||!!F.legacy):true);return true}
function stepGuardQuiet(n){if(n>=2&&!stepOk(1))return 1;if(n>=3&&!stepOk(2))return 2;return n}
function stepGuard(n){if(n>=2&&!stepOk(1)){toast('Escolha primeiro o meio de pagamento (passo 1)');return 1}if(n>=3&&!stepOk(2)){toast(bById(F.cat)?'Escolha a subcategoria (passo 2)':'Escolha a categoria (passo 2)');return 2}return n}
function setTab(t){tab=t;if(t==='lancar'&&!F.edit&&!F.editT&&!F.editA&&F.mode==='g')F.step=1;try{sessionStorage.setItem('gx-tab',t)}catch(e){}render();window.scrollTo(0,0);if(t==='lancar'&&F.mode==='g'){try{$('#g-amt').focus()}catch(e){}}}
$$('.gx-tabs button').forEach(function(b){b.addEventListener('click',function(){setTab(b.dataset.tab)})});

/* ---------- LANÇAR ---------- */
function countryByName(n){return S.countries.filter(function(c){return c.name===n})[0]}
function countryFor(date){var r=S.route.slice().sort(function(a,b){return a.from<b.from?-1:1}),n=null;r.forEach(function(x){if(x.from<=date)n=x.c});return countryByName(n)||S.countries[0]}
function curCountry(date){return(F.ctouched&&countryByName(F.country))||countryFor(date)}
function dateDefault(){var t=todayStr();return t<=S.trip.end?t:stats().ref}
function chipsMeth(){
  var h='';S.methods.forEach(function(m){h+='<button type="button" class="chip" data-id="'+m.id+'" aria-pressed="'+(F.meth===m.id)+'">'+esc(m.name)+'<small>'+money(balance(m),m.cur)+'</small></button>'});
  var el=$('#g-meths');el.innerHTML=h;$$('.chip',el).forEach(function(c){c.onclick=function(){F.meth=c.dataset.id;S.last.method=F.meth;F.debTouched=false;F.step=2;save();rLancar()}})
}
function renderWhere(ct,dt){
  var h='<div class="wr"><span>Onde: <b>'+esc(ct.name)+'</b> · '+ct.cur+(F.ctouched?'':' <small>(pela data)</small>')+(dt<S.trip.start?' <em class="tag">antes da viagem</em>':(dt>S.trip.end?' <em class="tag">depois da viagem</em>':''))+'</span><button type="button" class="btn sec sm" id="w-chg">'+(F.whereOpen?'fechar':'mudar')+'</button></div>';
  if(F.whereOpen)h+='<div class="chips">'+S.countries.map(function(c){return '<button type="button" class="chip" data-c="'+esc(c.name)+'" aria-pressed="'+(c.name===ct.name)+'">'+esc(c.name)+'<small>'+c.cur+'</small></button>'}).join('')+'</div>';
  var w=$('#g-where');w.innerHTML=h;
  $('#w-chg').onclick=function(){F.whereOpen=!F.whereOpen;rLancar()};
  $$('[data-c]',w).forEach(function(b){b.onclick=function(){F.country=b.dataset.c;F.ctouched=true;F.curTouched=false;F.debTouched=false;F.whereOpen=false;rLancar();$('#g-amt').focus()}})
}
function rAlert(){var b=$('#k-alert');if(!b)return;var t=todayStr(),i=dayInfo(t);
  if(!i.inTrip||!i.n||i.plan<=0){b.hidden=true;return}
  var r=i.spent/i.plan;if(r<.8){b.hidden=true;return}
  b.hidden=false;b.className='card galert '+(r>1?'bad':'warn');
  b.innerHTML=r>1?'<b>Orçamento do dia estourado.</b> Hoje você gastou '+money(i.spent)+', '+money(i.spent-i.plan)+' acima dos '+money(i.plan)+' previstos por dia.':'<b>Perto do limite do dia.</b> Hoje: '+money(i.spent)+' de '+money(i.plan)+' previstos ('+Math.round(r*100)+'%).'}
function rLancar(){
  if(!mById(F.meth))F.meth=null;
  if(!bById(F.cat))F.cat=null;
  ['g','t','a'].forEach(function(k){$('#p-'+k).hidden=F.mode!==k});
  var st=stats();
  $('#k-saldo').innerHTML='<b>'+money(st.avail)+'</b><span>saldo</span>';
  $('#k-gasto').innerHTML='<b>'+money(st.spentT)+'</b><span>gasto</span>';
  rAlert();
  var k=$('#k-dia');k.className='kpi '+(st.idx===0||st.perDay>=st.avg?'ok':'warn');
  k.innerHTML='<b>'+money(Math.max(0,st.perDay))+'</b><span>por dia ('+st.left+' d)</span>';
  if(F.mode==='g'){
    var dt=$('#g-date').value||dateDefault(F.cat),ct=curCountry(dt);
    if(!F.curTouched)F.ecur=ct.cur;
    var h='';S.cats.forEach(function(b){h+='<button type="button" class="chip" data-id="'+b.id+'" aria-pressed="'+(F.cat===b.id)+'">'+ci(b)+esc(b.name)+'</button>'});
    var ce=$('#g-cats');ce.innerHTML=h;$$('.chip',ce).forEach(function(c){c.onclick=function(){
      F.cat=c.dataset.id;S.last.cat=F.cat;F.ln=null;
      if(!F.dateTouched)$('#g-date').value=dateDefault(F.cat);
      var many=catLines(F.cat).length>1;F.step=many?2:3;save();rLancar();if(!many)$('#g-amt').focus()}});
    var cl=catLines(F.cat),se=$('#g-subs');
    if(!se){se=document.createElement('div');se.id='g-subs';se.className='subs';ce.parentNode.appendChild(se)}
    if(F.ln&&!cl.some(function(l){return l.id===F.ln}))F.ln=null;
    if(cl.length===1)F.ln=cl[0].id;
    if(cl.length>=1){var sh='<div class="lbl">Subcategoria'+(cl.length>1?' <span class="hint">(escolha uma)</span>':'')+'</div><div class="chips">';cl.forEach(function(l,i){sh+='<button type="button" class="chip" data-ln="'+l.id+'" aria-pressed="'+(F.ln===l.id)+'">'+esc(lnName(l,i))+'</button>'});se.innerHTML=sh+'</div>';se.hidden=false;
      $$('[data-ln]',se).forEach(function(b){b.onclick=function(){F.ln=b.dataset.ln;F.step=3;rLancar();$('#g-amt').focus()}})}
    else{se.innerHTML='';se.hidden=true;F.ln=null}
    chipsMeth();renderWhere(ct,dt);
    $('#g-ecur').innerHTML=curList().map(function(c){return '<button type="button" data-c="'+c+'" aria-pressed="'+(c===F.ecur)+'">'+curSym(c)+'</button>'}).join('');
    if(F.ovCur!==F.ecur){ovClear();F.ovCur=F.ecur}
    var m=mById(F.meth),cb=bById(F.cat),a=num($('#g-amt').value),diff=!!m&&m.cur!==F.ecur,gv=a>0?gVals(a):null;
    F.step=stepGuardQuiet(F.step);
    $('#s2').classList.toggle('lock',!stepOk(1));$('#s3').classList.toggle('lock',!(stepOk(1)&&stepOk(2)));
    [1,2,3].forEach(function(n){$('#s'+n).classList.toggle('on',F.step===n);$('#s'+n+' .stp-h').setAttribute('aria-expanded',String(F.step===n))});
    $('#sv1').innerHTML=m?esc(m.name)+' <small>'+money(balance(m),m.cur)+'</small>':'—';
    var cl2=catLines(F.cat),lx=lnById(F.ln);$('#sv2').textContent=cb?cb.name+(lx&&cl2.length>0?' › '+lnName(lx,cl2.indexOf(lx)):''):'—';
    $('#sv3').textContent=a>0?money(a,F.ecur):'informe o valor';
    $('#g-deb').hidden=!diff;
    if(diff){$('#g-debname').textContent=m.name;$('#g-debcur').textContent=m.cur;var dd=$('#g-debit');if(THREE.indexOf(m.cur)>-1){if(document.activeElement!==dd)dd.value=gv?fin(gv.v[m.cur]):''}else if(!F.debTouched)dd.value=a>0?fin(conv(a,F.ecur,m.cur)):''}
    renderConv(a,m,diff,gv);
    var go=$('#g-go');
    var ok1=stepOk(1),ok2=stepOk(2);
    go.textContent=!ok1?'Escolha o meio de pagamento':(!ok2?(cb?'Escolha a subcategoria':'Escolha a categoria'):(F.edit?'Salvar alteração':(a>0?('Lançar '+money(a,F.ecur)+(cb?' · '+cb.name:'')):'Digite o valor')));
    go.disabled=!(a>0&&ok1&&ok2);
    $('#g-cancel').hidden=!F.edit;
  }
  if(F.mode==='t'){
    var opts=S.methods.map(function(m){return '<option value="'+m.id+'">'+esc(m.name)+' ('+m.cur+')</option>'}).join('');
    var tf=$('#t-from'),tt=$('#t-to'),pf=tf.value,pt=tt.value;
    tf.innerHTML=opts;tt.innerHTML=opts;
    tf.value=mById(pf)?pf:(S.methods[0]&&S.methods[0].id);
    tt.value=mById(pt)?pt:(S.methods[1]?S.methods[1].id:tf.value);
    tUpdate();
  }
  if(F.mode==='a'){
    var am=$('#a-m'),pv=am.value;
    am.innerHTML=S.methods.map(function(m){return '<option value="'+m.id+'">'+esc(m.name)+' ('+m.cur+')</option>'}).join('');
    am.value=mById(pv)?pv:(S.methods[0]&&S.methods[0].id);
    aUpdate();
  }
}
function endEditTA(){F.editT=null;F.editA=null;F.tIn=false;['t-out','t-in','t-desc','a-real','a-desc'].forEach(function(i){var x=$('#'+i);if(x)x.value=''})}
function balEx(m,id){var all=S.entries;S.entries=all.filter(function(x){return x.id!==id});var b=balance(m);S.entries=all;return b}
function tUpdate(){
  var f=mById($('#t-from').value),t=mById($('#t-to').value);if(!f||!t)return;
  $('#t-out-cur').textContent=f.cur;$('#t-in-cur').textContent=t.cur;
  var out=num($('#t-out').value);
  $('#t-go').textContent=F.editT?'Salvar alteração':'Registrar';$('#t-cancel').hidden=!F.editT;
  if(!F.tIn)$('#t-in').value=out>0?fin(conv(out,f.cur,t.cur)):'';
}
function aUpdate(){
  var m=mById($('#a-m').value);if(!m)return;
  var cur=balEx(m,F.editA);$('#a-cur').textContent=m.cur;$('#a-go').textContent=F.editA?'Salvar alteração':'Corrigir saldo';$('#a-cancel').hidden=!F.editA;
  $('#a-now').textContent=(F.editA?'Saldo calculado sem esta correção: ':'Saldo calculado agora: ')+money(cur,m.cur)+(m.cur!=='EUR'?' · '+money(toEUR(cur,m.cur)):'');
  var real=num($('#a-real').value);
  $('#a-diff').textContent=isFinite(real)?('Ajuste de '+(real-cur>=0?'+':'')+money(real-cur,m.cur)):'';
}
function resetForm(){F.meth=null;F.cat=null;F.ln=null;F.legacy=false;ovClear();F.ovCur=null;F.step=1;F.ctouched=false;F.country=null;F.whereOpen=false;F.edit=null;F.debTouched=false;F.dateTouched=false;F.curTouched=false;$('#g-amt').value='';$('#g-debit').value='';$('#g-desc').value='';$('#g-date').value=dateDefault(F.cat)}
var THREE=['EUR','BRL','USD'];
function ovClear(){F.ov={};F.ovSrc={}}
/* valores do lançamento nas 3 moedas: a moeda do gasto é a digitada; as outras vêm da cotação do app, a não ser que você tenha digitado (F.ov) */
function gVals(a){
  var known={},v={},srcOf={};
  if(THREE.indexOf(F.ecur)>-1)known[F.ecur]=a;
  THREE.forEach(function(c){if(c!==F.ecur&&F.ov[c]>0)known[c]=F.ov[c]});
  THREE.forEach(function(c){
    if(known[c]!=null){v[c]=known[c];return}
    var od=THREE.filter(function(x){return x!==c&&known[x]!=null});
    if(od.length){srcOf[c]=od[0];v[c]=conv(known[od[0]],od[0],c)}
    else{srcOf[c]=F.ecur;v[c]=conv(a,F.ecur,c)}});
  return{v:v,known:known,srcOf:srcOf}}
function ovMan(){return THREE.filter(function(c){return F.ov[c]>0&&F.ovSrc[c]==='digitada'})}
function ratesTxt(gv){
  var any=THREE.some(function(c){return F.ov[c]>0}),P=[['EUR','BRL'],['USD','BRL'],['EUR','USD']];
  return P.map(function(p){var X=p[0],Y=p[1],r=gv.v[Y]/gv.v[X],tag;
    if(!any)tag='app';
    else if(gv.known[X]!=null&&gv.known[Y]!=null){tag=((gv.known[X]!=null&&X!==F.ecur&&F.ovSrc[X]==='gravada')||(Y!==F.ecur&&F.ovSrc[Y]==='gravada'))?'gravada':'digitada'}
    else if(gv.srcOf[X]===Y||gv.srcOf[Y]===X)tag='app';
    else tag='derivada';
    return '<span class="crt '+tag+'">1 '+curSym(X)+' = '+curSym(Y)+' '+fin4(r)+' <i>'+(tag==='app'?'cotação do app':tag==='derivada'?'derivada':tag)+'</i></span>'}).join('')}
function renderConv(a,m,diff,gv){
  var box=$('#g-conv');
  if(!(a>0)){box.innerHTML='';box.dataset.k='';return}
  var cl=curList(),key=F.ecur+'|'+cl.join(',');
  if(box.dataset.k!==key){
    box.innerHTML='<div class="cvs">'+cl.map(function(c){
      var ed=THREE.indexOf(c)>-1&&c!==F.ecur;
      if(ed)return '<label class="cv ed" data-c="'+c+'"><small>'+curSym(c)+'</small><input type="text" inputmode="decimal" data-ov="'+c+'" aria-label="Valor em '+c+', toque para corrigir"><em></em></label>';
      return '<span class="cv'+(c===F.ecur?' on':'')+'" data-c="'+c+'"><small>'+curSym(c)+'</small><b></b></span>'}).join('')+'</div><div class="cvx"></div>';
    box.dataset.k=key}
  cl.forEach(function(c){
    var n=box.querySelector('[data-c="'+c+'"]');if(!n)return;
    var ed=THREE.indexOf(c)>-1&&c!==F.ecur,val=THREE.indexOf(c)>-1?gv.v[c]:(c===F.ecur?a:conv(a,F.ecur,c));
    if(ed){var inp=n.querySelector('input'),man=F.ov[c]>0;
      if(document.activeElement!==inp)inp.value=fin(val);
      n.classList.toggle('man',man);
      n.querySelector('em').textContent=man?(F.ovSrc[c]==='gravada'?'gravado':'digitado'):'cotação do app'}
    else n.querySelector('b').textContent=money(val,c)});
  var x='<div class="crts">'+ratesTxt(gv)+'</div>';
  if(THREE.some(function(c){return F.ov[c]>0}))x+='<button type="button" class="lnk" data-ovreset>Voltar às cotações do app</button>';
  if(!diff&&m)x+='<p class="hint" style="margin:6px 0 0">Sai de <b>'+esc(m.name)+'</b>: '+money(a,m.cur)+'</p>';
  box.querySelector('.cvx').innerHTML=x}
function submitG(){
  var m=mById(F.meth),a=num($('#g-amt').value);
  if(!m){toast('Escolha o meio de pagamento (passo 1)');F.step=1;rLancar();return}
  if(!F.cat){toast('Escolha a categoria (passo 2)');F.step=2;rLancar();return}
  if(!(a>0)){toast('Informe um valor maior que zero');$('#g-amt').focus();return}
  if(catLines(F.cat).length>1&&!F.ln&&!F.legacy){toast('Escolha a subcategoria');F.step=2;rLancar();return}
  var gv=gVals(a),diff=m.cur!==F.ecur,deb=diff?num($('#g-debit').value):a;
  if(!(deb>0))deb=THREE.indexOf(m.cur)>-1?gv.v[m.cur]:conv(a,F.ecur,m.cur);
  if(m.cnt){var old=F.edit?S.entries.filter(function(x){return x.id===F.edit})[0]:null,bal=balance(m)+(old&&old.m===m.id?debited(old):0);
    if(bal-deb<-0.005&&!confirm(bal<=0.005?m.name+' está zerado (saldo '+money(bal,m.cur)+'). Lançar mesmo assim?':m.name+' tem só '+money(bal,m.cur)+' e este gasto é de '+money(deb,m.cur)+'. Vai ficar negativo. Lançar mesmo assim?'))return}
  snap();
  var e={id:F.edit||uid(),t:'g',date:$('#g-date').value||dateDefault(F.cat),m:m.id,cur:F.ecur,amt:r2(a),debit:r2(deb),cat:F.cat,ln:F.ln||null,desc:$('#g-desc').value.trim(),eur:Math.round(gv.v.EUR*10000)/10000,usd:r2(gv.v.USD),brl:r2(gv.v.BRL),ctry:curCountry($('#g-date').value||dateDefault(F.cat)).name};
  var mn=ovMan();if(mn.length)e.man=mn;
  if(isFuel(F.cat,F.ln)||F.fuelOpen){var fl=num($('#g-fl').value),fk=num($('#g-fkm').value);if(fl>0||fk>0)e.fuel={l:fl>0?r2(fl):null,km:fk>0?Math.round(fk):null}}
  if(F.edit){S.entries=S.entries.map(function(x){return x.id===F.edit?e:x})}else S.entries.push(e);
  S.last.cur=F.ecur;save();var was=F.edit;resetForm();render();
  toast((was?'Alterado: ':'Lançado: ')+money(a,e.cur)+(diff?' · debitado '+money(deb,m.cur):'')+' · '+(bById(e.cat)?bById(e.cat).name:''),true);
  $('#g-amt').focus();
}
function submitT(){
  var f=mById($('#t-from').value),t=mById($('#t-to').value),o=num($('#t-out').value),i=num($('#t-in').value);
  if(!f||!t||f.id===t.id){toast('Escolha meios diferentes');return}
  if(!(o>0)||!(i>0)){toast('Informe o valor que sai e o que entra');return}
  snap();var te={id:F.editT||uid(),t:'t',date:dateDefault(),from:f.id,to:t.id,out:r2(o),in:r2(i),desc:$('#t-desc').value.trim()};
  var wasT=F.editT;
  if(wasT){S.entries=S.entries.map(function(x){if(x.id===wasT){te.date=x.date;return te}return x})}else S.entries.push(te);
  save();endEditTA();if(wasT){F.mode='g'}render();
  toast((wasT?'Alterado: ':'Movido: ')+money(o,f.cur)+' → '+money(i,t.cur),true);
}
function submitA(){
  var m=mById($('#a-m').value),real=num($('#a-real').value);
  if(!m||!isFinite(real)){toast('Informe o saldo real');return}
  var d=r2(real-balEx(m,F.editA));if(d===0){toast('Saldo já confere');return}
  snap();var ae={id:F.editA||uid(),t:'a',date:dateDefault(),m:m.id,delta:d,desc:$('#a-desc').value.trim()||'Correção de saldo'};
  var wasA=F.editA;
  if(wasA){S.entries=S.entries.map(function(x){if(x.id===wasA){ae.date=x.date;return ae}return x})}else S.entries.push(ae);
  save();endEditTA();if(wasA){F.mode='g'}render();
  toast('Saldo de '+m.name+' corrigido ('+(d>=0?'+':'')+money(d,m.cur)+')',true);
}

/* ---------- RESUMO ---------- */
function preBuckets(){
  var B={br:{name:'Pago aqui, em reais',hint:'antes da viagem, em R$',planned:0,spent:0,spentB:0,cats:{}},out:{name:'Antecipado em outra moeda',hint:'antes da viagem, em € ou US$',planned:0,spent:0,spentB:0,cats:{}}};
  function row(k,c){return B[k].cats[c]||(B[k].cats[c]={p:0,s:0})}
  S.budget.forEach(function(l){if(l.when!=='pre')return;var k=l.cur==='BRL'?'br':'out',v=lEur(l);B[k].planned+=v;row(k,l.cat).p+=v});
  S.entries.forEach(function(e){if(e.t!=='g'||!isPre(e))return;var k=e.cur==='BRL'?'br':'out';B[k].spent+=e.eur;B[k].spentB+=entryBrl(e);row(k,e.cat).s+=e.eur});
  return B}
var selMeio=null;
function mhist(m){
  var rows=[],gast=0;
  S.entries.forEach(function(e){
    if(e.t==='g'&&e.m===m.id){var dd=debited(e),b=bById(e.cat),c=e.cur||m.cur;gast+=dd;
      rows.push({d:e.date,id:e.id,l:ci(b)+esc(b?b.name:'Sem categoria')+subTxt(e)+(isPre(e)?' <em class="tag">antes</em>':(isPost(e)?' <em class="tag">depois</em>':''))+(e.desc?' · '+esc(e.desc):''),m:esc(e.ctry||''),v:'−'+money(dd,m.cur),s:(c!==m.cur?'gasto de '+money(e.amt,c):'')})}
    else if(e.t==='t'){var f=mById(e.from),t=mById(e.to);
      if(e.from===m.id)rows.push({d:e.date,id:e.id,l:'Saque / saldo movido'+(e.desc?' · '+esc(e.desc):''),m:'para '+esc(t?t.name:'?'),v:'−'+money(e.out,m.cur),s:''});
      if(e.to===m.id)rows.push({d:e.date,id:e.id+'b',l:'Saque / saldo movido'+(e.desc?' · '+esc(e.desc):''),m:'de '+esc(f?f.name:'?'),v:'+'+money(e.in,m.cur),s:''})}
    else if(e.t==='a'&&e.m===m.id)rows.push({d:e.date,id:e.id,l:'Correção de saldo'+(e.desc&&e.desc!=='Correção de saldo'?' · '+esc(e.desc):''),m:'',v:(e.delta>=0?'+':'−')+money(Math.abs(e.delta),m.cur),s:''})});
  rows.sort(function(a,b){return a.d<b.d?1:a.d>b.d?-1:(a.id<b.id?1:-1)});
  var h='<div id="mh" style="display:grid;gap:8px;border-top:1px solid var(--line);padding-top:10px"><h3 style="font-size:1rem">Histórico · '+esc(m.name)+'</h3><div class="split3">'+
    '<div class="sp"><span>Saldo inicial</span><b>'+money(m.init,m.cur)+'</b></div>'+
    '<div class="sp"><span>Gasto neste meio</span><b>'+money(gast,m.cur)+'</b>'+(m.cur!=='EUR'?'<small>'+money(toEUR(gast,m.cur))+'</small>':'')+'</div>'+
    '<div class="sp"><span>Saldo atual</span><b>'+money(balance(m),m.cur)+'</b></div></div>';
  if(!rows.length)return h+'<p class="hint" style="margin:0">Nenhum movimento neste meio ainda.</p></div>';
  var cur='';h+='<div class="list">';
  rows.forEach(function(r){
    if(r.d!==cur){cur=r.d;h+='<div class="dh"><span>'+fmtDate(cur)+'</span><span></span></div>'}
    h+='<div class="it"><div>'+r.l+(r.m?'<div class="m">'+r.m+'</div>':'')+'</div><div class="v">'+r.v+(r.s?'<small>'+r.s+'</small>':'')+'</div></div>'});
  return h+'</div></div>'}
function rResumo(){
  var st=stats(),h='';
  var okSaldo=st.avail>=st.need,plan=st.budT/st.total;
  var cls,msg;
  if(!st.started||st.idx===0){
    cls='';msg='<b>A viagem ainda não começou.</b> Orçamento da viagem: '+both(st.budT)+' para '+st.total+' dias ('+money(plan)+' por dia). '+(okSaldo?'O dinheiro que você tem nos meios cobre o previsto.':'O dinheiro nos meios não cobre o previsto: faltam '+money(st.need-st.avail)+'.');
  }else{
    var over=st.proj-st.budT;
    if(st.rem<0){cls='bad';msg='<b>Orçamento estourado</b> em '+money(-st.rem)+'. Já gastou '+money(st.spentT)+' de '+money(st.budT)+'.'}
    else if(over<=0){cls='ok';msg='<b>No ritmo certo.</b> Gastando '+money(st.avg)+' por dia, você fecha em cerca de '+money(st.proj)+', abaixo dos '+money(st.budT)+' previstos.'}
    else if(over<=st.budT*0.1){cls='warn';msg='<b>Atenção ao ritmo.</b> Gastando '+money(st.avg)+' por dia, você fecha em cerca de '+money(st.proj)+', '+money(over)+' acima do previsto. Para ficar dentro, gaste até '+money(Math.max(0,st.perDay))+' por dia daqui em diante.'}
    else{cls='bad';msg='<b>Ritmo acima do orçamento.</b> Gastando '+money(st.avg)+' por dia, você fecha em cerca de '+money(st.proj)+', '+money(over)+' acima do previsto. Para ficar dentro, só '+money(Math.max(0,st.perDay))+' por dia daqui em diante.'}
    msg+=' '+(okSaldo?'O dinheiro nos meios cobre o que falta.':'<b>Atenção:</b> o dinheiro nos meios não cobre o que falta gastar ('+money(st.need-st.avail)+' a menos).');
  }
  h+='<div class="banner '+cls+'">'+msg+'</div>';
  var pct=st.budT>0?st.spentT/st.budT:0;
  h+='<div class="kpis">';
  h+='<div class="kpi"><span>Gasto na viagem</span><b>'+money(st.spentT)+'</b><span>'+money(st.spentTb,'BRL')+' · '+Math.round(pct*100)+'% do orçamento</span><div class="bar '+(pct>1?'bad':'')+'" style="margin-top:6px"><i style="width:'+Math.min(100,pct*100)+'%"></i></div></div>';
  h+='<div class="kpi '+(st.rem<0?'bad':'')+'"><span>Ainda posso gastar</span><b>'+money(st.rem)+'</b><span>'+brl(st.rem)+' · '+money(Math.max(0,st.perDay))+' por dia (' +st.left+' d)</span></div>';
  h+='</div>';
  h+='<div class="card"><h3>Dinheiro que tenho nos meios</h3><div class="split3">'+
   '<div class="sp"><span>Tenho agora</span><b>'+money(st.avail)+'</b><small>'+brl(st.avail)+'</small></div>'+
   '<div class="sp"><span>Falta gastar (previsto)</span><b>'+money(st.need)+'</b><small>'+brl(st.need)+'</small></div>'+
   '<div class="sp '+(okSaldo?'ok':'bad')+'"><span>'+(okSaldo?'Sobram':'Faltam')+'</span><b>'+money(Math.abs(st.avail-st.need))+'</b><small>'+brl(Math.abs(st.avail-st.need))+'</small></div>'+
   '</div><p class="hint" style="margin:0">Soma do que sobrou em Cash, Wise etc. (só os meios marcados como "contam").</p></div>';
  // médias por dia + categorias
  var pdAvg=st.idx>0?st.avg:null,pdLeft=st.perDay;
  var avgCls=pdAvg==null?'':(pdAvg>plan*1.1?'bad':(pdAvg>plan?'warn':'ok'));
  var leftCls=pdLeft<=0?'bad':(pdLeft<plan*0.85?'warn':'ok');
  h+='<div class="card"><h3>Onde estou gastando</h3>';
  h+='<div class="avgs"><div class="av"><span>Previsto por dia</span><b>'+money(plan)+'</b></div><div class="av '+avgCls+'"><span>Gasto por dia (média)</span><b>'+(pdAvg==null?'–':money(pdAvg))+'</b></div><div class="av '+leftCls+'"><span>Posso gastar por dia</span><b>'+money(Math.max(0,pdLeft))+'</b></div></div>';
  var flagTxt=[];
  if(pdAvg!=null&&pdAvg>plan)flagTxt.push('você está gastando '+money(pdAvg-plan)+' por dia a mais que o previsto');
  if(pdLeft<plan*0.85&&st.idx>0)flagTxt.push('o que sobra permite '+money(Math.max(0,pdLeft))+' por dia, abaixo dos '+money(plan)+' previstos');
  if(flagTxt.length)h+='<p class="alert">Atenção: '+flagTxt.join('; ')+'.</p>';
  var ids={};S.cats.forEach(function(c){ids[c.id]=1});
  var rows=S.cats.filter(function(c){return (st.bT[c.id]||0)>0||(st.byT[c.id]||0)>0}).map(function(c){
    var v=st.bT[c.id]||0,g=st.byT[c.id]||0,p=v>0?g/v:(g>0?9:0);
    var avg=st.idx>0?g/st.idx:null,pr=avg==null?0:avg*st.total,left=(v-g)/st.left;
    var lvl=g>v?'bad':((avg!=null&&pr>v*1.05)||p>0.85?'warn':'');
    return{c:c,v:v,g:g,p:p,avg:avg,pr:pr,left:left,lvl:lvl}}).sort(function(x,y){var o={bad:2,warn:1,'':0};return(o[y.lvl]-o[x.lvl])||(y.p-x.p)});
  function subRows(c){var ls=catLines(c.id);if(ls.length<2&&!(ls[0]&&ls[0].label))return '';
    var sp={};S.entries.forEach(function(e){if(e.t!=='g'||e.cat!==c.id||isPre(e)||isPost(e))return;var k=(e.ln&&ls.some(function(l){return l.id===e.ln}))?e.ln:(ls.length===1?ls[0].id:'_x');sp[k]=(sp[k]||0)+e.eur});
    var out='';ls.forEach(function(l,i){var pl=(l.when==='pre'||l.when==='post')?0:lEur(l),g=sp[l.id]||0;if(!(pl>0||g>0))return;var p=pl>0?g/pl:(g>0?9:0),lv=g>pl?'bad':(p>0.85?'warn':'');
      out+='<div class="sub"><div class="sl"><span>'+esc(lnName(l,i))+'</span><span>'+money(g)+' de '+money(pl)+'</span></div><div class="bar mini '+lv+'"><i style="width:'+Math.min(100,p*100)+'%"></i></div></div>'});
    if(sp._x>0)out+='<div class="sub"><div class="sl"><span>Sem subcategoria</span><span>'+money(sp._x)+'</span></div></div>';
    return out?'<div class="subs-r">'+out+'</div>':''}
  rows.forEach(function(r){
    var tag=r.lvl==='bad'?(r.g>r.v?' <em class="tag bad">estourou</em>':''):(r.lvl==='warn'?' <em class="tag warn">atenção</em>':'');
    var extra=[];
    extra.push(r.avg==null?'sem gastos ainda':'média '+money(r.avg)+'/dia');
    extra.push(r.left>0?'pode gastar '+money(r.left)+'/dia':'sem saldo no orçamento');
    var proj=(r.avg!=null&&r.pr>r.v*1.05&&r.g<=r.v)?'<div class="m wn">No ritmo atual fecha em '+money(r.pr)+' ('+money(r.pr-r.v)+' acima do previsto).</div>':'';
    h+='<div class="cat '+r.lvl+'"><div class="l"><span>'+esc(r.c.name)+tag+'</span><span>'+Math.round(r.p*100)+'%</span></div><div class="bar '+r.lvl+'"><i style="width:'+Math.min(100,r.p*100)+'%"></i></div><div class="m">'+money(r.g)+' de '+money(r.v)+' · resta '+money(r.v-r.g)+'</div><div class="m">'+extra.join(' · ')+'</div>'+proj+subRows(r.c)+'</div>'});
  if(!rows.length)h+='<p class="hint">Ainda não há gastos na viagem.</p>';
  h+='</div>';
  h+='<div class="card"><h3>Quanto tenho em cada meio</h3><p class="hint" style="margin:0">Toque num meio para ver o histórico dele.</p><div class="mpills">';
  S.methods.forEach(function(m){var bl=balance(m),e=toEUR(bl,m.cur);
    h+='<button type="button" class="chip" data-pm="'+m.id+'" aria-pressed="'+(selMeio===m.id)+'">'+esc(m.name)+'<small>'+money(bl,m.cur)+(m.cur!=='EUR'?' · '+money(e):'')+(m.cnt?'':' · não conta')+'</small></button>'});
  h+='</div><div class="split3" style="margin-top:2px"><div class="sp"><span>Total dos meios que contam</span><b>'+money(st.avail)+'</b><small>'+brl(st.avail)+'</small></div></div>';
  if(selMeio&&mById(selMeio))h+=mhist(mById(selMeio));
  h+='</div>';
  h+='<details class="card"><summary>Como o cálculo funciona e dia de referência</summary><div style="display:grid;gap:8px;margin-top:8px">';
  h+='<p class="gs">Dia de referência: <b>'+fmtDate(st.ref)+'</b> (dia '+st.idx+' de '+st.total+'). Deixe vazio para usar a data de hoje durante a viagem, ou o último gasto lançado. Para simular, escolha um dia:</p>';
  h+='<label class="f" style="max-width:220px"><input type="date" id="r-ref" value="'+esc(S.refDate)+'" aria-label="Dia de referência"></label>';
  h+='<p class="hint">Gasto por dia = gasto da viagem ÷ dias decorridos. Posso gastar por dia = o que ainda resta do orçamento ÷ dias que faltam (contando o de referência). Gastos com data anterior ao início da viagem (' +fmtDate(S.trip.start)+') contam como "antes da viagem". O dinheiro dos meios "cobre" quando soma pelo menos o que falta gastar nas linhas marcadas como "sai do saldo dos meios".</p></div></details>';
  $('#v-resumo').innerHTML=h;
  $$('[data-pm]').forEach(function(bt){bt.onclick=function(){selMeio=(selMeio===bt.dataset.pm)?null:bt.dataset.pm;rResumo();var x=$('#mh');if(x&&selMeio)x.scrollIntoView({block:'nearest'})}});
  var rr=$('#r-ref');if(rr)rr.onchange=function(){S.refDate=this.value;save();render()};
}

/* ---------- EXTRATO ---------- */
var fxOpen=false;
var FX={q:'',type:'',when:'',cat:[],meth:[],ctry:[],from:'',to:''};
function fxCount(){var n=0;['q','type','when','from','to'].forEach(function(k){if(FX[k])n++});['cat','meth','ctry'].forEach(function(k){if(FX[k].length)n++});return n}
function fxReset(){FX.q='';FX.type='';FX.when='';FX.cat=[];FX.meth=[];FX.ctry=[];FX.from='';FX.to=''}
function fxMatch(e){
  if(FX.type&&e.t!==FX.type)return false;
  if(FX.cat.length&&!(e.t==='g'&&FX.cat.indexOf(e.cat)>-1))return false;
  if(FX.meth.length&&!(FX.meth.indexOf(e.m)>-1||FX.meth.indexOf(e.from)>-1||FX.meth.indexOf(e.to)>-1))return false;
  if(FX.ctry.length&&!(e.t==='g'&&FX.ctry.indexOf(e.ctry)>-1))return false;
  if(FX.when==='pre'&&!isPre(e))return false;
  if(FX.when==='trip'&&wOf(e)!=='trip')return false;
  if(FX.when==='post'&&!isPost(e))return false;
  if(FX.from&&e.date<FX.from)return false;
  if(FX.to&&e.date>FX.to)return false;
  if(FX.q){var c=bById(e.cat),m=mById(e.m),f=mById(e.from),t=mById(e.to);
    var hay=[e.desc,c&&c.name,m&&m.name,f&&f.name,t&&t.name,e.ctry,e.t==='t'?'saque transferência':'',e.t==='a'?'correção ajuste':''].join(' ').toLowerCase();
    if(hay.indexOf(FX.q.toLowerCase())<0)return false}
  return true}
function rExtrato(){
  var all=S.entries;
  if(!all.length){$('#v-extrato').innerHTML='<div class="card"><p class="hint">Nenhum lançamento ainda. Use a aba Lançar.</p></div>';return}
  function chip(group,val,text,on,sub){return '<button type="button" class="chip fch" data-fg="'+group+'" data-fv="'+esc(val)+'" aria-pressed="'+on+'">'+(group==='cat'?ci(bById(val)):'')+esc(text)+(sub?'<small>'+esc(sub)+'</small>':'')+'</button>'}
  var ctries={};all.forEach(function(e){if(e.ctry)ctries[e.ctry]=1});
  var used={};all.forEach(function(e){if(e.t==='g')used[e.cat]=1});
  var n=fxCount();
  var h=fuelCard()+'<div class="card fxb"><div class="fxs"><span class="hint" id="fx-sum"></span><button type="button" class="btn sec sm" id="fx-csv">Exportar CSV</button><button type="button" class="btn sec sm" id="fx-clr">Limpar filtros</button></div><details id="fx-d"'+(fxOpen?' open':'')+'><summary><span><b>Filtros</b>'+(n?' <em class="tag">'+n+' ativo'+(n>1?'s':'')+'</em>':'')+'</span><span class="chev" aria-hidden="true"></span></summary><div class="fxbody">'+
   '<label class="f">Buscar<input type="text" id="fx-q" value="'+esc(FX.q)+'" placeholder="descrição, categoria, meio, país"></label>'+
   '<div class="lbl">Tipo</div><div class="chips">'+chip('type','','Todos',!FX.type)+chip('type','g','Gastos',FX.type==='g')+chip('type','t','Saques',FX.type==='t')+chip('type','a','Correções de saldo',FX.type==='a')+'</div>'+
   '<div class="lbl">Quando</div><div class="chips">'+chip('when','','Qualquer época',!FX.when)+chip('when','pre','Antes da viagem',FX.when==='pre')+chip('when','trip','Durante a viagem',FX.when==='trip')+chip('when','post','Depois da viagem',FX.when==='post')+'</div>'+
   '<div class="lbl">Categoria <span class="hint">(pode escolher várias)</span></div><div class="chips">'+S.cats.map(function(c){return chip('cat',c.id,c.name,FX.cat.indexOf(c.id)>-1)}).join('')+'</div>'+
   '<div class="lbl">Meio de pagamento <span class="hint">(pode escolher vários)</span></div><div class="chips">'+S.methods.map(function(m){return chip('meth',m.id,m.name,FX.meth.indexOf(m.id)>-1)}).join('')+'</div>'+
   (Object.keys(ctries).length?'<div class="lbl">País</div><div class="chips">'+Object.keys(ctries).map(function(c){return chip('ctry',c,c,FX.ctry.indexOf(c)>-1)}).join('')+'</div>':'')+
   '<div class="lbl">Período</div><div class="fxg"><label class="f">De<input type="date" id="fx-from" value="'+esc(FX.from)+'"></label><label class="f">Até<input type="date" id="fx-to" value="'+esc(FX.to)+'"></label></div>'+
   '</div></details></div><div class="card" id="fx-meios"></div><div class="card" id="fx-list"></div>';
  $('#v-extrato').innerHTML=h;
  $$('.fch').forEach(function(b){b.onclick=function(){var g=b.dataset.fg,v=b.dataset.fv;
    if(g==='type'||g==='when')FX[g]=(FX[g]===v?'':v);
    else{var i=FX[g].indexOf(v);if(i>-1)FX[g].splice(i,1);else FX[g].push(v)}
    rExtrato()}});
  $('#fx-from').onchange=function(){FX.from=this.value;rExtrato()};
  $('#fx-to').onchange=function(){FX.to=this.value;rExtrato()};
  $('#fx-d').addEventListener('toggle',function(){fxOpen=this.open});
  $('#fx-q').addEventListener('input',function(){FX.q=this.value.trim();drawList();$('#fx-clr').hidden=!fxCount()});
  $('#fx-clr').onclick=function(){fxReset();rExtrato()};
  $('#fx-csv').onclick=exportCsv;
  drawList();
}
/* combustível: litros e km no lançamento, e resumo de consumo no extrato */
var FUELRE=/combust|gasolin|diesel|abastec/i;
function isFuel(catId,lnId){if(catId==='comb')return true;var b=bById(catId);if(b&&FUELRE.test(b.name||''))return true;var l=lnId?lnById(lnId):null;return !!(l&&FUELRE.test(l.label||''))}
function fuelUI(){var box=$('#g-fuel'),tg=$('#g-fuel-t');if(!box)return;
  if(!(F.mode==='g'&&F.cat)){F.fuelOpen=false;F.fuelFor=null;box.hidden=true;if(tg)tg.hidden=true;return}
  var auto=isFuel(F.cat,F.ln),on=auto||!!F.fuelOpen;
  if(F.fuelFor!==(F.edit||'new')){F.fuelFor=F.edit||'new';var en=F.edit?S.entries.filter(function(x){return x.id===F.edit})[0]:null,f=(en&&en.fuel)||{};
    if(en&&en.fuel)F.fuelOpen=true;on=auto||!!F.fuelOpen;
    $('#g-fl').value=f.l!=null?String(f.l).replace('.',','):'';$('#g-fkm').value=f.km!=null?String(f.km):''}
  box.hidden=!on;if(tg)tg.hidden=true}
function fuelCard(){
  var fs=S.entries.filter(function(e){return e.t==='g'&&e.fuel&&(e.fuel.l>0||e.fuel.km>0)});
  if(!fs.length)return '';
  var L=0,E=0,B=0,n=0;fs.forEach(function(e){if(e.fuel.l>0){L+=e.fuel.l;n++}E+=e.eur;B+=entryBrl(e)});
  var kms=fs.filter(function(e){return e.fuel.km>0}).map(function(e){return e.fuel.km}).sort(function(a,b){return a-b});
  var dist=kms.length>1?kms[kms.length-1]-kms[0]:0,s=[];
  s.push('<b>'+fs.length+'</b> abastecimento'+(fs.length>1?'s':'')+(L>0?' · <b>'+(Math.round(L*10)/10).toLocaleString('pt-BR')+' L</b>':'')+' · '+money(E)+' ('+money(B,'BRL')+')');
  if(L>0&&E>0){var pl=0,pn=0;fs.forEach(function(e){if(e.fuel.l>0){pl+=e.fuel.l;pn+=e.eur}});s.push('preço médio <b>'+money(pn/pl)+'/L</b>')}
  if(dist>0){
    /* consumo: litros abastecidos depois do primeiro registro (supõe tanque cheio a cada parada) ÷ km rodados */
    var withKm=fs.filter(function(e){return e.fuel.km>0&&e.fuel.l>0}).sort(function(a,b){return a.fuel.km-b.fuel.km});
    if(withKm.length>1){var lit=0,eu=0;withKm.slice(1).forEach(function(e){lit+=e.fuel.l;eu+=e.eur});var d2=withKm[withKm.length-1].fuel.km-withKm[0].fuel.km;
      if(d2>0&&lit>0)s.push('consumo <b>'+(Math.round(d2/lit*10)/10).toLocaleString('pt-BR')+' km/L</b> · custo <b>'+money(eu/d2*100)+' por 100 km</b>')}
    s.push(dist.toLocaleString('pt-BR')+' km rodados entre o 1º e o último registro')}
  return '<div class="card"><div class="hint" style="font-weight:600">⛽ Combustível</div><p style="margin:6px 0 0;line-height:1.7">'+s.join('<br>')+'</p><p class="hint" style="margin:6px 0 0">O consumo só fica certo se você encher o tanque a cada abastecimento e registrar o km do hodômetro.</p></div>'}
/* exportar o extrato (com os filtros atuais) em CSV para planilha */
function exportCsv(){
  var es=S.entries.filter(fxMatch).sort(function(a,b){return a.date<b.date?-1:a.date>b.date?1:(a.id<b.id?-1:1)});
  if(!es.length){toast('Nada para exportar com esses filtros');return}
  function q(v){v=v==null?'':String(v);return /[";\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}
  function n(v){return v==null||v===''||isNaN(v)?'':String(Math.round(v*100)/100).replace('.',',')}
  var rows=[['Data','Tipo','Categoria','Descrição','País','Meio de pagamento','Moeda','Valor na moeda','Valor em EUR','Valor em BRL','Litros','Km']];
  es.forEach(function(e){
    if(e.t==='g'){var m=mById(e.m),b=bById(e.cat),c=e.cur||(m?m.cur:'EUR'),f=e.fuel||{};
      rows.push([e.date,'Gasto',b?b.name:'',e.desc||'',e.ctry||'',m?m.name:'',c,n(e.amt),n(e.eur),n(entryBrl(e)),n(f.l),n(f.km)])}
    else if(e.t==='t'){var a=mById(e.from),z=mById(e.to);
      rows.push([e.date,'Transferência','',(e.desc||'')+' ('+(a?a.name:'?')+' → '+(z?z.name:'?')+')','','',a?a.cur:'',n(e.out),'','','',''])}
    else{var mm=mById(e.m);rows.push([e.date,'Correção de saldo','',e.desc||'','',mm?mm.name:'',mm?mm.cur:'',n(e.delta),'','','',''])}});
  var csv='\ufeff'+rows.map(function(r){return r.map(q).join(';')}).join('\r\n');
  try{var bl=new Blob([csv],{type:'text/csv;charset=utf-8'}),u=URL.createObjectURL(bl),a=document.createElement('a');
    a.href=u;a.download='gastos-benelux-2027-'+todayStr()+'.csv';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(u);a.remove()},1500);
    toast(es.length+' lançamentos exportados')}catch(x){toast('Não foi possível exportar neste navegador')}
}
function ledger(){var bal={},after={},eod={},dayg={},ord=S.entries.map(function(e,i){return{e:e,i:i}}).sort(function(a,b){return a.e.date<b.e.date?-1:a.e.date>b.e.date?1:a.i-b.i});
  S.methods.forEach(function(m){bal[m.id]=m.init});
  function snap(){var o={};for(var k in bal)o[k]=bal[k];return o}
  ord.forEach(function(x,j){var e=x.e,ch=[];
    if(e.t==='g'&&bal[e.m]!==undefined){bal[e.m]-=debited(e);ch=[e.m];var d=dayg[e.date]||(dayg[e.date]={eur:0,brl:0,n:0});d.eur+=e.eur;d.brl+=entryBrl(e);d.n++}
    else if(e.t==='t'){if(bal[e.from]!==undefined){bal[e.from]-=e.out;ch.push(e.from)}if(bal[e.to]!==undefined){bal[e.to]+=e.in;ch.push(e.to)}}
    else if(e.t==='a'&&bal[e.m]!==undefined){bal[e.m]+=e.delta;ch=[e.m]}
    var a={};ch.forEach(function(k){a[k]=bal[k]});after[e.id]=a;
    if(j===ord.length-1||ord[j+1].e.date!==e.date)eod[e.date]=snap()});
  return{after:after,eod:eod,dayg:dayg}}
function balTxt(a){var r=[];S.methods.forEach(function(m){if(a&&a[m.id]!==undefined&&m.cnt!==false)r.push(esc(m.name)+': <b'+(a[m.id]<-0.005?' style="color:#B3341F"':'')+'>'+money(a[m.id],m.cur)+'</b>')});return r.length?'<div class="m">saldo após · '+r.join(' · ')+'</div>':''}
function closing(date,LG){var d=LG.dayg[date],eo=LG.eod[date];if(!eo)return '';
  var rows=S.methods.filter(function(m){return m.cnt}).map(function(m){return '<tr><td>'+esc(m.name)+'</td><td style="text-align:right"><b'+(eo[m.id]<-0.005?' style="color:#B3341F"':'')+'>'+money(eo[m.id],m.cur)+'</b></td></tr>'}).join('');
  return '<details class="clo" style="margin:4px 0 12px;padding:8px 12px;border:1px dashed var(--line,#b9c4c8);border-radius:10px"><summary style="cursor:pointer;font-weight:600">🌙 Fechamento de '+fmtDate(date)+'</summary><p style="margin:8px 0 4px">'+(d?'Gastos do dia: <b>'+money(d.eur)+'</b> ('+money(d.brl,'BRL')+') em '+d.n+' lançamento'+(d.n>1?'s':''):'Sem gastos neste dia.')+'</p><div class="lbl">Saldos ao fim do dia</div><table style="width:100%;border-collapse:collapse">'+rows+'</table></details>'}
/* total de gastos por meio de pagamento, respeitando os filtros do extrato */
function meiosCard(es){
  var box=$('#fx-meios');if(!box)return;
  var by={},tn=0,te=0,tb=0;
  es.forEach(function(e){if(e.t!=='g')return;var k=e.m||'?',o=by[k]||(by[k]={n:0,eur:0,brl:0,deb:0});o.n++;o.eur+=e.eur;o.brl+=entryBrl(e);o.deb+=debited(e);tn++;te+=e.eur;tb+=entryBrl(e)});
  var ks=Object.keys(by).sort(function(a,b){return by[b].eur-by[a].eur});
  if(!ks.length){box.hidden=true;box.innerHTML='';return}
  /* sem filtro, entram também os meios que ainda não têm gasto, para mostrar o saldo de todos */
  var zero=[];if(!fxCount())S.methods.forEach(function(m){if(!by[m.id])zero.push(m.id)});
  box.hidden=false;
  function saldo(m){if(!m)return '<td class="sdo">—</td>';var bl=balance(m);
    return '<td class="sdo'+(bl<-0.005?' sdn':'')+'">'+money(bl,m.cur)+(m.cur!=='EUR'?'<small>≈ '+money(toEUR(bl,m.cur))+'</small>':'')+(m.cnt?'':'<small>não conta no saldo</small>')+'</td>'}
  var rows=ks.map(function(k){var o=by[k],m=mById(k),pc=te>0?Math.round(o.eur/te*100):0;
    var extra=(m&&m.cur!=='EUR'&&m.cur!=='BRL')?'<small>debitado '+money(o.deb,m.cur)+'</small>':'';
    return '<tr><td>'+esc(m?m.name:'Meio removido')+'<small class="pd">'+o.n+' lançamento'+(o.n>1?'s':'')+' · '+pc+'% do total</small></td><td class="cg">'+money(o.eur)+extra+'</td><td class="cp">'+money(o.brl,'BRL')+'</td>'+saldo(m)+'</tr>'}).join('')
   +zero.map(function(id){var m=mById(id);return '<tr><td>'+esc(m.name)+'<small class="pd">sem lançamentos</small></td><td class="cg">'+money(0)+'</td><td class="cp">'+money(0,'BRL')+'</td>'+saldo(m)+'</tr>'}).join('');
  var avail=0;S.methods.forEach(function(m){if(m.cnt)avail+=toEUR(balance(m),m.cur)});
  box.innerHTML='<h3>Gasto e saldo por meio de pagamento</h3><p class="hint">'+(fxCount()?'O gasto é só dos lançamentos que passam pelos filtros acima.':'Todos os gastos lançados.')+' Saques e correções de saldo não entram no gasto. O saldo é o de agora e não muda com os filtros.</p><div class="tblw"><table class="otbl mtot"><thead><tr><th>Meio</th><th>Gasto em €</th><th>Em R$</th><th>Saldo</th></tr></thead><tbody>'+rows+'</tbody><tfoot><tr class="ot"><td>Total<small class="pd">'+tn+' lançamento'+(tn>1?'s':'')+'</small></td><td class="cg">'+money(te)+'</td><td class="cp">'+money(tb,'BRL')+'</td><td class="sdo'+(avail<-0.005?' sdn':'')+'">'+money(avail)+'<small>só os meios que contam</small></td></tr></tfoot></table></div>'}
function drawList(){
  var es=S.entries.filter(fxMatch).sort(function(a,b){return a.date<b.date?1:a.date>b.date?-1:(a.id<b.id?1:-1)});
  var gsum=0,gb=0,gn=0;es.forEach(function(e){if(e.t==='g'){gsum+=e.eur;gb+=entryBrl(e);gn++}});
  $('#fx-sum').textContent=(fxCount()?es.length+' de '+S.entries.length+' lançamentos':es.length+' lançamentos')+(gn?' · gastos '+money(gsum)+' ('+money(gb,'BRL')+')':'');
  $('#fx-clr').hidden=!fxCount();
  meiosCard(es);
  var L=$('#fx-list');
  if(!es.length){L.innerHTML='<p class="hint">Nenhum lançamento com esses filtros.</p>';return}
  var LG=ledger(),h='',cur='',dayTot={};
  es.forEach(function(e){if(e.t==='g'&&wOf(e)==='trip')dayTot[e.date]=(dayTot[e.date]||0)+e.eur});
  es.forEach(function(e){
    if(e.date!==cur){if(cur)h+=closing(cur,LG);cur=e.date;h+='<div class="dh"><span>'+fmtDate(cur)+'</span><span>'+(dayTot[cur]?money(dayTot[cur]):'')+'</span></div>'}
    if(e.t==='g'){var m=mById(e.m),b=bById(e.cat),c=e.cur||(m?m.cur:'EUR');
      var sub=[];if(m&&m.cur!==c)sub.push('debitado '+money(debited(e),m.cur));if(m&&m.cur==='BRL'&&c!=='BRL'&&e.amt>0&&debited(e)>0)sub.push('cotação '+qfmt(debited(e)/e.amt)+' por '+curSym(c));if(c==='BRL'&&e.eur>0&&entryBrl(e)>0)sub.push('cotação '+qfmt(entryBrl(e)/e.eur)+' por €');if(e.man&&e.man.length&&c!=='BRL'&&!(m&&m.cur==='BRL')&&e.eur>0&&entryBrl(e)>0)sub.push('cotação '+qfmt(entryBrl(e)/e.eur)+' por €');if(c!=='EUR')sub.push('≈ '+money(e.eur));if(c!=='BRL')sub.push(money(entryBrl(e),'BRL'));
      var cls=catLines(e.cat),lq=e.ln?lnById(e.ln):(cls.length===1?cls[0]:null),lt=lq&&cls.indexOf(lq)>-1?' › '+esc(lnName(lq,cls.indexOf(lq))):'';
      h+='<div class="it"><div>'+ci(b)+esc(b?b.name:'Sem categoria')+lt+(isPre(e)?' <em class="tag">antes</em>':(isPost(e)?' <em class="tag">depois</em>':''))+(e.desc?'<div class="dsc">'+esc(e.desc)+'</div>':'')+'<div class="m">'+esc(m?m.name:'?')+(e.ctry?' · '+esc(e.ctry):'')+'</div>'+balTxt(LG.after[e.id])+'</div><div class="v">'+money(e.amt,c)+(sub.length?'<small>'+sub.join(' · ')+'</small>':'')+'</div><div class="acts"><button class="btn sec sm" data-edit="'+e.id+'">Editar</button><button class="btn sec sm danger" data-del="'+e.id+'">Apagar</button></div></div>'}
    else if(e.t==='t'){var f=mById(e.from),t=mById(e.to);
      h+='<div class="it"><div>Saque / saldo movido'+(e.desc?' · '+esc(e.desc):'')+'<div class="m">'+esc(f?f.name:'?')+' → '+esc(t?t.name:'?')+'</div>'+balTxt(LG.after[e.id])+'</div><div class="v">'+money(e.out,f?f.cur:'EUR')+'<small>→ '+money(e.in,t?t.cur:'EUR')+'</small></div><div class="acts"><button class="btn sec sm" data-editt="'+e.id+'">Editar</button><button class="btn sec sm danger" data-del="'+e.id+'">Apagar</button></div></div>'}
    else{var mm=mById(e.m);
      h+='<div class="it"><div>Correção de saldo'+(e.desc&&e.desc!=='Correção de saldo'?' · '+esc(e.desc):'')+'<div class="m">'+esc(mm?mm.name:'?')+'</div>'+balTxt(LG.after[e.id])+'</div><div class="v">'+(e.delta>=0?'+':'')+money(e.delta,mm?mm.cur:'EUR')+'</div><div class="acts"><button class="btn sec sm" data-edita="'+e.id+'">Editar</button><button class="btn sec sm danger" data-del="'+e.id+'">Apagar</button></div></div>'}
  });
  if(cur)h+=closing(cur,LG);
  L.innerHTML=h;
  $$('[data-del]',L).forEach(function(b){b.onclick=function(){snap();S.entries=S.entries.filter(function(x){return x.id!==b.dataset.del});save();render();toast('Lançamento apagado',true)}});
  $$('[data-editt]',L).forEach(function(b){b.onclick=function(){
    var e=S.entries.filter(function(x){return x.id===b.dataset.editt})[0];if(!e)return;
    endEditTA();F.mode='t';F.editT=e.id;F.tIn=true;setTab('lancar');
    $('#t-from').value=e.from;$('#t-to').value=e.to;$('#t-out').value=fin(e.out);$('#t-in').value=fin(e.in);$('#t-desc').value=e.desc||'';tUpdate()}});
  $$('[data-edita]',L).forEach(function(b){b.onclick=function(){
    var e=S.entries.filter(function(x){return x.id===b.dataset.edita})[0];if(!e)return;
    endEditTA();F.mode='a';F.editA=e.id;setTab('lancar');
    $('#a-m').value=e.m;var mm=mById(e.m);$('#a-real').value=fin(balEx(mm,e.id)+e.delta);$('#a-desc').value=e.desc||'';aUpdate()}});
  $$('[data-edit]',L).forEach(function(b){b.onclick=function(){
    var e=S.entries.filter(function(x){return x.id===b.dataset.edit})[0];if(!e)return;
    F.mode='g';F.step=3;F.whereOpen=false;F.ctouched=!!e.ctry;F.country=e.ctry||null;F.edit=e.id;F.cat=e.cat;F.ln=e.ln||null;F.legacy=!e.ln;F.meth=e.m;F.ecur=e.cur||'EUR';F.debTouched=true;F.dateTouched=true;F.curTouched=true;
    setTab('lancar');$('#g-amt').value=fin(e.amt);$('#g-date').value=e.date;$('#g-desc').value=e.desc||'';
    var m=mById(e.m);$('#g-debit').value=fin(debited(e));F.debTouched=true;
    ovClear();F.ovCur=F.ecur;var mg=e.man||[];
    [['EUR',e.eur],['BRL',e.brl],['USD',e.usd]].forEach(function(p){if(p[0]!==F.ecur&&p[1]!=null&&p[1]>0){F.ov[p[0]]=p[1];F.ovSrc[p[0]]=mg.indexOf(p[0])>-1?'digitada':'gravada'}});
    $('#g-conv').dataset.k='';rLancar()}});
}

/* ---------- COMPRA DE MOEDA ---------- */
var MC={rowEdit:null,edit:null,cur:'EUR',m:'',date:'',brl:'',amt:''};
function mcCurs(){return curList().filter(function(c){return c!=='BRL'})}
function mcMeths(cur){return S.methods.filter(function(m){return m.cur===cur}).concat(S.methods.filter(function(m){return m.cur!==cur}))}
function qfmt(v){return 'R$ '+(Math.round(v*10000)/10000).toFixed(4).replace('.',',')}
function mcStats(){
  var per={},meth={},tb=0,te=0,eE=0,eO=0;
  (S.mc||[]).forEach(function(p){
    var x=per[p.cur]||(per[p.cur]={amt:0,brl:0,n:0});x.amt+=p.amt;x.brl+=p.brl;x.n++;
    var eq=toEUR(p.amt,p.cur);
    var y=meth[p.m]||(meth[p.m]={amt:0,brl:0,eq:0,n:0,cur:p.cur,mix:false});if(y.cur!==p.cur)y.mix=true;y.amt+=p.amt;y.brl+=p.brl;y.eq+=eq;y.n++;
    tb+=p.brl;te+=eq;if(p.cur==='EUR')eE+=p.amt;else eO+=eq});
  return{per:per,meth:meth,brl:tb,eq:te,eurDirect:eE,eurConv:eO}}
function mcPct(v){return (v>0?'+':'')+(Math.round(v*10)/10).toString().replace('.',',')+'%'}
function mcCalc(){
  var el=$('#mc-calc');if(!el)return;
  var b=num(MC.brl),a=num(MC.amt);
  if(!(b>0)||!(a>0)){el.innerHTML='Digite o valor pago em R$ e o valor recebido na moeda para ver a cotação.';return}
  var q=b/a,site=brlPer(MC.cur),d=(q/site-1)*100;
  el.innerHTML='Cotação desta compra: <b>'+qfmt(q)+'</b> por '+esc(curSym(MC.cur))+' <small>· site hoje '+qfmt(site)+' ('+mcPct(d)+')</small>'}
function mcReset(){MC.edit=null;MC.brl='';MC.amt='';MC.date=todayStr()}
function rMoedas_(){rMoeda()}
function mcRowForm(p){
  var cs=mcCurs();
  return '<div class="it mcre" data-id="'+p.id+'"><div class="mcrf"><label class="f">Data<input type="date" class="mcr-d" value="'+esc(p.date)+'"></label><label class="f">Valor pago (R$)<input type="text" inputmode="decimal" class="mcr-brl" value="'+fin(p.brl)+'"></label><label class="f">Moeda<select class="mcr-c">'+cs.map(function(c){return '<option'+(c===p.cur?' selected':'')+'>'+c+'</option>'}).join('')+'</select></label><label class="f">Valor recebido<input type="text" inputmode="decimal" class="mcr-amt" value="'+fin(p.amt)+'"></label><label class="f" style="grid-column:1/-1">Meio<select class="mcr-m">'+mcMeths(p.cur).map(function(m){return '<option value="'+m.id+'"'+(m.id===p.m?' selected':'')+'>'+esc(m.name)+'</option>'}).join('')+'</select></label></div><div class="acts"><button type="button" class="btn sm" data-mcs>Salvar</button><button type="button" class="btn sec sm" data-mcx>Cancelar edição</button></div></div>'}
function rMoeda(){
  var el=$('#v-moeda'),st=mcStats(),list=(S.mc||[]).slice().sort(function(a,b){return a.date<b.date?1:a.date>b.date?-1:(a.id<b.id?1:-1)});
  if(!MC.date)MC.date=todayStr();
  if(mcCurs().indexOf(MC.cur)<0)MC.cur='EUR';
  var ms_=mcMeths(MC.cur);if(!ms_.some(function(m){return m.id===MC.m}))MC.m=ms_[0]?ms_[0].id:'';
  var hist='',hm='';
  var h='<div class="card"><h3>'+(MC.edit?'Editar compra de moeda':'Registrar compra de moeda')+'</h3><p class="hint">Informe quanto pagou em reais, qual moeda comprou, quanto recebeu e para qual meio o dinheiro foi. O site registra a data e calcula a cotação.</p>'+
   '<form id="mc-form" autocomplete="off"><div class="row2"><label class="f">Data<input type="date" id="mc-date" value="'+esc(MC.date)+'"></label><label class="f">Valor pago (R$)<input type="text" id="mc-brl" inputmode="decimal" placeholder="0,00" value="'+esc(MC.brl)+'"></label></div>'+
   '<div class="lbl" style="margin-top:10px">Moeda comprada</div><div class="cs" id="mc-cur" role="group" aria-label="Moeda comprada">'+mcCurs().map(function(c){return '<button type="button" data-c="'+c+'" aria-pressed="'+(c===MC.cur)+'">'+c+'</button>'}).join('')+'</div>'+
   '<div class="row2" style="margin-top:10px"><label class="f">Valor recebido ('+esc(curSym(MC.cur))+')<input type="text" id="mc-amt" inputmode="decimal" placeholder="0,00" value="'+esc(MC.amt)+'"></label><label class="f">Para qual meio vai<select id="mc-m">'+ms_.map(function(m){return '<option value="'+m.id+'"'+(m.id===MC.m?' selected':'')+'>'+esc(m.name)+'</option>'}).join('')+'</select></label></div>'+
   '<p class="hint" id="mc-calc" style="margin:10px 0 0"></p>'+
   '<div class="sticky-go"><button type="submit" class="btn" id="mc-go">'+(MC.edit?'Salvar alterações':'Registrar compra')+'</button>'+(MC.edit?'<button type="button" class="btn sec" id="mc-cancel">Cancelar</button>':'')+'</div></form></div>';
  /* resumo por moeda */
  var curs=['EUR','USD'];mcCurs().forEach(function(c){if(curs.indexOf(c)<0&&st.per[c])curs.push(c)});
  h+='<div class="card"><h3>O que já comprei</h3>';
  if(!list.length){h+='<p class="hint">Nenhuma compra registrada ainda.</p></div>'}
  else{
    var NM={EUR:'Euro',USD:'Dólar'};
    h+='<div class="split3 mck"><div class="sp gg"><span>Total pago</span><b>'+money(st.brl,'BRL')+'</b><small>'+list.length+' compra'+(list.length>1?'s':'')+'</small></div>'+
     curs.filter(function(c){return st.per[c]}).map(function(c){var x=st.per[c];return '<div class="sp"><span>'+esc(NM[c]||c)+' comprado</span><b>'+(x?money(x.amt,c):'—')+'</b><small>'+(x?'cotação média <b>'+qfmt(x.brl/x.amt)+'</b> · '+money(x.brl,'BRL'):'nenhuma compra')+'</small></div>'}).join('')+
     '<div class="sp gr ok"><span>Euro total</span><b>'+money(st.eq)+'</b><small>cotação média <b>'+qfmt(st.brl/st.eq)+'</b> · '+money(st.eurDirect)+' em euro + '+money(st.eurConv)+' convertidos de outras moedas</small></div></div>'+
     '<div class="tblw"><table class="otbl mct"><thead><tr><th>Moeda</th><th>Comprado</th><th>R$ pago</th><th>Cotação média</th></tr></thead><tbody>';
    function sd(d){var q=d.split('-');return q[2]+'/'+q[1]+'/'+q[0].slice(2)}
    curs.filter(function(c){return st.per[c]}).forEach(function(c){var x=st.per[c];
      h+='<tr class="oc mcg"><td>'+esc(NM[c]||c)+' <small class="pd">'+x.n+' compra'+(x.n>1?'s':'')+'</small></td><td>'+money(x.amt,c)+(c!=='EUR'?'<small>≈ '+money(toEUR(x.amt,c))+'</small>':'')+'</td><td>'+money(x.brl,'BRL')+'</td><td><b>'+qfmt(x.brl/x.amt)+'</b><small>site: '+qfmt(brlPer(c))+'</small></td></tr>';
      list.filter(function(p){return p.cur===c}).forEach(function(p){var m=mById(p.m);
        if(MC.rowEdit===p.id){h+='<tr class="mcl"><td colspan="4">'+mcRowForm(p)+'</td></tr>';return}
        h+='<tr class="ol mcl"><td>'+sd(p.date)+' <span class="mcto">→ <b>'+esc(m?m.name:'(meio removido)')+'</b></span></td><td>'+money(p.amt,p.cur)+'</td><td>'+money(p.brl,'BRL')+'</td><td>'+qfmt(p.brl/p.amt)+'</td></tr><tr class="mca"><td colspan="4"><div class="acts"><button type="button" class="btn sec sm" data-mce="'+p.id+'">Editar</button><button type="button" class="btn sec sm danger" data-mcd="'+p.id+'">Cancelar compra</button></div></td></tr>'})});
    h+='<tr class="oc"><td>Euro total<small class="pd">€ + outras moedas convertidas em €</small></td><td>'+money(st.eq)+'</td><td>'+money(st.brl,'BRL')+'</td><td><b>'+qfmt(st.brl/st.eq)+'</b><small>site: '+qfmt(S.rates.eurBrl)+'</small></td></tr></tbody></table></div>'+
     '<p class="hint">Em cada compra: <b>Editar</b> corrige ali mesmo e <b>Cancelar compra</b> remove. As outras moedas viram euro pela cotação da seção Câmbio, mais abaixo (US$ 1 = '+money(toEUR(1,'USD'))+' hoje). A cotação média é o total pago em R$ dividido pelo total recebido.</p></div>';
    /* por meio */
    var ids=Object.keys(st.meth),rows=ids.map(function(id){var y=st.meth[id];return{id:id,m:mById(id),y:y,q:y.brl/y.eq,qn:y.mix?null:y.brl/y.amt}}).sort(function(a,b){return a.q-b.q});
    var best=rows.length>1?rows[0].id:null;
    hm+='<div class="card"><h3>Cotação média por meio</h3><p class="hint">Quanto custou, em média, cada € que foi parar em cada meio. Quanto menor, melhor.'+(best?' O melhor meio fica em destaque.':'')+'</p><div class="tblw"><table class="otbl mct"><thead><tr><th>Meio</th><th>Recebido</th><th>Cotação média</th><th>R$ por €</th></tr></thead><tbody>';
    rows.forEach(function(r){var isB=r.id===best,y=r.y,cm=r.m?r.m.cur:y.cur;
      hm+='<tr class="'+(isB?'best':'')+'"><td>'+(isB?'<span class="mcb">★ Melhor</span> ':'')+esc(r.m?r.m.name:'(meio removido)')+'<small class="pd">'+y.n+' compra'+(y.n>1?'s':'')+'</small></td><td>'+money(y.amt,cm)+(cm!=='EUR'?'<small>≈ '+money(y.eq)+'</small>':'')+'<small>pago '+money(y.brl,'BRL')+'</small></td><td>'+(r.qn!=null?qfmt(r.qn)+'<small>por '+esc(curSym(cm))+'</small>':'—')+'</td><td><b>'+qfmt(r.q)+'</b>'+(best&&!isB?'<small>'+mcPct((r.q/rows[0].q-1)*100)+' vs melhor</small>':'')+'</td></tr>'});
    hm+='</tbody></table></div>'+(rows.some(function(r){return r.m&&r.m.cur!=='EUR'})?'<p class="hint">Para comparar meios de moedas diferentes, o dólar é convertido em euro pela cotação do site; a comparação é uma aproximação.</p>':'')+'</div>';
  }
  h+=hm+cambioHtml();
  el.innerHTML=h;
  var f=$('#mc-form');
  $('#mc-date').onchange=function(){MC.date=this.value};
  $('#mc-brl').addEventListener('input',function(){MC.brl=this.value;mcCalc()});
  $('#mc-amt').addEventListener('input',function(){MC.amt=this.value;mcCalc()});
  $('#mc-m').onchange=function(){MC.m=this.value};
  $$('#mc-cur button').forEach(function(b){b.onclick=function(){MC.cur=b.dataset.c;var mm=S.methods.filter(function(m){return m.cur===MC.cur})[0];if(mm)MC.m=mm.id;rMoeda();try{$('#mc-amt').focus()}catch(e){}}});
  if($('#mc-cancel'))$('#mc-cancel').onclick=function(){mcReset();rMoeda()};
  $$('[data-mcd]',el).forEach(function(b){b.onclick=function(){if(!confirm('Cancelar esta compra de moeda? Ela sai do histórico e dos cálculos.'))return;S.mc=S.mc.filter(function(x){return x.id!==b.dataset.mcd});if(MC.edit===b.dataset.mcd)mcReset();save();rMoeda();toast('Compra cancelada')}});
  $$('[data-mce]',el).forEach(function(b){b.onclick=function(){MC.rowEdit=b.dataset.mce;rMoedas_()}});
  $$('[data-mcx]',el).forEach(function(b){b.onclick=function(){MC.rowEdit=null;rMoedas_()}});
  $$('.mcre',el).forEach(function(row){var id=row.dataset.id;
    var cs=$('.mcr-c',row),ms=$('.mcr-m',row);
    function fill(){var cur=cs.value,keep=ms.value,a=mcMeths(cur);ms.innerHTML=a.map(function(m){return '<option value="'+m.id+'"'+(m.id===keep?' selected':'')+'>'+esc(m.name)+'</option>'}).join('');if(!a.some(function(m){return m.id===keep})&&a[0])ms.value=a[0].id}
    cs.onchange=function(){var mm=S.methods.filter(function(m){return m.cur===cs.value})[0];if(mm)ms.value=mm.id;fill()};
    $('[data-mcs]',row).onclick=function(){
      var d=$('.mcr-d',row).value,bb=num($('.mcr-brl',row).value),aa=num($('.mcr-amt',row).value);
      if(!d){toast('Informe a data');return}if(!(bb>0)){toast('Informe o valor pago em R$');return}if(!(aa>0)){toast('Informe o valor recebido');return}
      if(!mById(ms.value)){toast('Escolha o meio');return}
      S.mc=S.mc.map(function(x){return x.id===id?{id:id,date:d,brl:r2(bb),cur:cs.value,amt:r2(aa),m:ms.value}:x});
      MC.rowEdit=null;save();rMoedas_();toast('Compra atualizada')}});
  f.addEventListener('submit',function(ev){ev.preventDefault();
    var b=num(MC.brl),a=num(MC.amt);
    if(!MC.date){toast('Informe a data');return}
    if(!(b>0)){toast('Informe o valor pago em R$');return}
    if(!(a>0)){toast('Informe o valor recebido na moeda');return}
    if(!mById(MC.m)){toast('Escolha o meio que recebeu o dinheiro');return}
    var rec={id:MC.edit||uid(),date:MC.date,brl:r2(b),cur:MC.cur,amt:r2(a),m:MC.m};
    if(MC.edit)S.mc=S.mc.map(function(x){return x.id===MC.edit?rec:x});else S.mc.push(rec);
    var was=MC.edit;mcReset();save();rMoeda();toast(was?'Compra atualizada':'Compra registrada: cotação '+qfmt(rec.brl/rec.amt))});
  cambioBind();
  mcCalc();
}

/* ---------- MEIOS ---------- */
var CV={a:'100,00',from:'EUR'};
function curUsed(code){return S.methods.some(function(m){return m.cur===code})||S.countries.some(function(c){return c.cur===code})||S.budget.some(function(l){return l.cur===code})||S.entries.some(function(e){return e.cur===code})}
function drawConv(){
  var a=num(CV.a),out=$('#cv-out');if(!out)return;
  if(!(a>=0)){out.innerHTML='<p class="hint">Digite um valor.</p>';return}
  out.innerHTML='<div class="cvs cvw">'+curList().map(function(c){return '<span class="cv'+(c===CV.from?' on':'')+'"><small>'+c+'</small><b>'+money(conv(a,CV.from,c),c)+'</b></span>'}).join('')+'</div>'+
   '<p class="hint" style="margin:6px 0 0">Cotações usadas (em R$): '+curList().filter(function(c){return c!=='BRL'}).map(function(c){return money(1,c)+' = '+money(brlPer(c),'BRL')}).join(' · ')+'</p>'}
function cambioHtml(){
  var h='<div class="card"><h3>Conversor de moedas</h3><p class="hint">Usa as cotações da seção Câmbio, logo abaixo. Euro, dólar e real ficam sempre disponíveis; as outras moedas você adiciona lá.</p><div class="amt" style="margin-top:4px"><input type="text" id="cv-amt" inputmode="decimal" value="'+esc(CV.a)+'" aria-label="Valor a converter" style="font-size:1.5rem;min-height:52px"><select id="cv-from" style="max-width:110px" aria-label="Moeda de origem">'+curOpts(CV.from)+'</select></div><div id="cv-out"></div></div>';
  h+='<div class="card"><h3>Câmbio</h3><div class="row2"><label class="f">1 US$ = quantos R$?<input type="text" inputmode="decimal" id="c-usd" value="'+fin4(S.rates.usdBrl)+'"></label><label class="f">1 € = quantos R$?<input type="text" inputmode="decimal" id="c-brl" value="'+fin4(S.rates.eurBrl)+'"></label></div><div class="acts" style="margin-top:10px"><button type="button" class="btn sec sm" id="fx-upd">↻ Atualizar cotações</button></div><div id="fx-prop"></div><p class="hint" id="fx-when">'+(S.ratesAt?'Cotações aplicadas em '+esc(S.ratesAt)+'.':'Cotações digitadas à mão.')+'</p><h3 style="margin-top:12px">Outras moedas</h3><p class="hint">Informe sempre quanto vale <b>1 unidade em R$</b>. As conversões entre dólar, euro e as outras moedas são calculadas a partir daí. Use para um país com moeda diferente de euro, dólar e real.</p>'+
  S.extra.map(function(x,i){return '<div class="xrow crow" data-x="'+i+'"><label class="f">1 '+esc(x.code)+' = quantos R$?<input type="text" inputmode="decimal" data-f="brl" value="'+fin4(x.brl)+'"></label><button type="button" class="btn sec sm danger" data-rm>Remover '+esc(x.code)+'</button></div>'}).join('')+
  '<div class="crow"><label class="f">Código (3 letras)<input type="text" id="x-code" maxlength="3" placeholder="GBP" style="text-transform:uppercase"></label><label class="f">1 unidade = quantos R$?<input type="text" id="x-rate" inputmode="decimal" placeholder="7,20"></label><button type="button" class="btn sm" id="x-add">Salvar moeda</button></div>'+
  '<p class="hint">Cada gasto guarda o valor em euro e em reais da hora em que foi lançado. Mudar o câmbio depois não altera os já lançados, mas os saldos e o orçamento passam a usar o novo valor.</p></div>';
  return h}
function cambioBind(){
  $('#cv-amt').addEventListener('input',function(){CV.a=this.value;drawConv()});
  $('#cv-from').onchange=function(){CV.from=this.value;drawConv()};
  drawConv();
  $$('.xrow[data-x]').forEach(function(row){var i=+row.dataset.x,x=S.extra[i];
    $('[data-f=brl]',row).onchange=function(){var v=num(this.value);if(v>0){x.brl=v;S.ratesAt='';save();toast('Cotação salva');render()}else toast('Digite um valor maior que zero')};
    $('[data-rm]',row).onclick=function(){if(curUsed(x.code)){alert('A moeda '+x.code+' está em uso (meio, país, orçamento ou lançamento). Troque antes de remover.');return}S.extra.splice(i,1);save();render()}});
  $('#x-add').onclick=function(){var c=($('#x-code').value||'').trim().toUpperCase(),v=num($('#x-rate').value);
    if(!/^[A-Z]{3}$/.test(c)){toast('Use o código de 3 letras, como GBP');return}
    if(curList().indexOf(c)>-1){toast('Essa moeda já existe');return}
    if(!(v>0)){toast('Informe quantos R$ vale 1 '+c);return}
    S.extra.push({code:c,brl:v});save();render();toast('Moeda adicionada: '+c)};
  $('#fx-upd').onclick=function(){
    var btn=this,box=$('#fx-prop');btn.disabled=true;box.innerHTML='<p class="hint">Buscando a cotação média do dia…</p>';
    var syms=['USD','BRL'].concat(S.extra.map(function(x){return x.code}));
    function tm(u){var c=new AbortController(),t=setTimeout(function(){c.abort()},8000);return fetch(u,{signal:c.signal}).then(function(r){clearTimeout(t);if(!r.ok)throw new Error('http '+r.status);return r.json()})}
    tm('https://api.frankfurter.dev/v1/latest?base=EUR&symbols='+syms.join(',')).then(function(j){return{rates:j.rates,date:j.date,src:'Banco Central Europeu (frankfurter.dev)'}})
    .catch(function(){return tm('https://open.er-api.com/v6/latest/EUR').then(function(j){return{rates:j.rates,date:(j.time_last_update_utc||'').slice(5,16),src:'open.er-api.com'}})})
    .then(function(o){
      var r=o.rates||{};if(!(r.USD>0)||!(r.BRL>0))throw new Error('sem dados');
      var R4=function(v){return Math.round(v*10000)/10000},P={usdBrl:R4(r.BRL/r.USD),eurBrl:R4(r.BRL),extra:{}};
      S.extra.forEach(function(x){if(r[x.code]>0)P.extra[x.code]=R4(r.BRL/r[x.code])});
      var ln=['1 US$ = R$ '+fin4(P.usdBrl),'1 € = R$ '+fin4(P.eurBrl)].concat(Object.keys(P.extra).map(function(c){return '1 '+c+' = R$ '+fin4(P.extra[c])}));
      box.innerHTML='<div class="alert" style="margin-top:8px"><b>Cotação média do dia</b> ('+esc(o.src)+', '+esc(o.date||'hoje')+')<br>'+ln.map(esc).join(' · ')+'<br><span class="hint">É a cotação média de mercado; o cartão da Wise cobra uma taxa pequena por cima. Depois de aplicar, você ainda pode ajustar à mão.</span><div class="acts" style="margin-top:8px"><button type="button" class="btn sm" id="fx-ok">Aplicar</button><button type="button" class="btn sec sm" id="fx-no">Cancelar</button></div></div>';
      $('#fx-no').onclick=function(){box.innerHTML=''};
      $('#fx-ok').onclick=function(){S.rates.usdBrl=P.usdBrl;S.rates.eurBrl=P.eurBrl;S.extra.forEach(function(x){if(P.extra[x.code])x.brl=P.extra[x.code]});
        var d=new Date();S.ratesAt=('0'+d.getDate()).slice(-2)+'/'+('0'+(d.getMonth()+1)).slice(-2)+'/'+d.getFullYear()+' ('+(o.src.indexOf('frankfurter')>-1?'BCE':'open.er-api')+')';save();render();toast('Cotações atualizadas')};
    }).catch(function(){box.innerHTML='<p class="hint" style="color:var(--c-warn)">Não consegui buscar a cotação agora (sem internet?). Os valores atuais continuam; você pode digitar à mão.</p>'})
    .then(function(){btn.disabled=false});
  };
  function fxManual(el,set,quiet){var v=num(el.value);if(!(v>0)){if(!quiet)toast('Digite um valor maior que zero');return false}
    if(v<1||v>20){if(!quiet)toast('Confira: 1 unidade deveria valer entre R$ 1 e R$ 20');return false}
    set(v);S.ratesAt='';save();var w=$('#fx-when');if(w)w.textContent='Cotações digitadas à mão.';drawConv();if(!quiet)toast('Cotação salva');return true}
  function fxBind(el,set){var t;
    el.addEventListener('input',function(){clearTimeout(t);t=setTimeout(function(){fxManual(el,set,true)},700)});
    el.onchange=function(){clearTimeout(t);fxManual(el,set,false);render()}}
  fxBind($('#c-usd'),function(v){S.rates.usdBrl=v});
  fxBind($('#c-brl'),function(v){S.rates.eurBrl=v});
  addCancels([['x-add']]);
}
function rMeios(){
  var h='';
  h+='<div class="card"><h3>Meios de pagamento</h3><p class="hint">Edite nome, moeda e saldo inicial antes da viagem. O saldo atual muda a cada lançamento e aparece nas três moedas.</p>';
  S.methods.forEach(function(m){
    var used=S.entries.some(function(e){return e.m===m.id||e.from===m.id||e.to===m.id});
    var b=balance(m),e=toEUR(b,m.cur);
    h+='<div class="mrow" data-m="'+m.id+'"><label class="f">Nome<input type="text" data-f="name" value="'+esc(m.name)+'"></label>'+
    '<label class="f">Moeda<select data-f="cur"'+(used?' disabled title="Já tem lançamentos"':'')+'>'+curOpts(m.cur)+'</select></label>'+
    '<label class="f">Saldo inicial<input type="text" inputmode="decimal" data-f="init" value="'+fin(m.init)+'"></label>'+
    '<button type="button" class="btn sec sm danger" data-rm="'+m.id+'">Remover</button>'+
    '<div class="hint" style="grid-column:1/-1">Saldo atual: <b>'+money(b,m.cur)+'</b>'+(m.cur!=='EUR'?' · '+money(e):'')+(m.cur!=='BRL'?' · '+brl(e):'')+'</div>'+
    '<label class="chk" style="grid-column:1/-1"><input type="checkbox" data-f="cnt"'+(m.cnt?' checked':'')+'> Conta no saldo disponível da viagem</label>'+'<div class="sbar" style="grid-column:1/-1" hidden><span>Alterações não salvas</span><button type="button" class="btn sm" data-sv>Salvar</button><button type="button" class="btn sec sm" data-cx>Cancelar</button></div>'+'</div>'});
  h+='</div><div class="card"><h3>Novo meio</h3><div class="mrow"><label class="f">Nome<input type="text" id="n-name" placeholder="Ex.: Cartão de crédito A"></label><label class="f">Moeda<select id="n-cur">'+curOpts('EUR')+'</select></label><label class="f">Saldo inicial<input type="text" inputmode="decimal" id="n-init" placeholder="0,00"></label><button type="button" class="btn sm" id="n-add">Salvar meio</button></div></div>';
  h+='<div class="card"><h3>Países e moedas</h3><p class="hint">A moeda do país vem como padrão ao lançar. Dá para trocar em cada lançamento.</p>';
  S.countries.forEach(function(c,i){h+='<div class="crow" data-ci="'+i+'"><label class="f">País<input type="text" data-f="name" value="'+esc(c.name)+'"></label><label class="f">Moeda<select data-f="cur">'+curOpts(c.cur)+'</select></label><button type="button" class="btn sec sm danger" data-rm>Remover</button></div>'});
  h+='<div class="crow"><label class="f">Novo país<input type="text" id="cn-name" placeholder="Ex.: Albânia"></label><label class="f">Moeda<select id="cn-cur">'+curOpts('EUR')+'</select></label><button type="button" class="btn sm" id="cn-add">Salvar país</button></div></div>';
  h+='<div class="card"><h3>Roteiro: país por data</h3><p class="hint">Cada linha vale a partir da data indicada, até a próxima. É daqui que o site tira o país de cada lançamento.</p>';
  S.route.forEach(function(r,i){h+='<div class="crow" data-ri="'+i+'"><label class="f">A partir de<input type="date" data-f="from" value="'+esc(r.from)+'"></label><label class="f">País<select data-f="c">'+S.countries.map(function(c){return '<option'+(c.name===r.c?' selected':'')+'>'+esc(c.name)+'</option>'}).join('')+'</select></label><button type="button" class="btn sec sm danger" data-rm>Remover</button></div>'});
  h+=''+(D.route?'<div class="crow draft"><label class="f">A partir de<input type="date" id="r-from" value="'+esc(S.trip.start)+'"></label><label class="f">País<select id="r-c">'+S.countries.map(function(c){return '<option>'+esc(c.name)+'</option>'}).join('')+'</select></label><button type="button" class="btn sm" id="r-save">Salvar</button><button type="button" class="btn sec sm" id="r-cancel">Cancelar</button></div>':'<div class="acts"><button type="button" class="btn sec sm" id="r-add">+ Nova mudança de país</button></div>')+'</div>';
  var ci=cloudInfo(),cl;
  if(ci.off)cl='<p class="hint">Sem login Google ativo: os dados ficam só neste aparelho.</p>';
  else cl='<p class="hint"><b>Situação:</b> '+(ci.ready?'sincronização ativa':(ci.server?'aguardando conclusão da primeira troca':'<b>aguardando resposta do servidor</b> (este aparelho ainda não confirmou os dados da nuvem)'))+'.<br><b>Lançamentos:</b> '+ci.lent+' neste aparelho · '+ci.cent+' na nuvem.<br><b>Orçamento na nuvem:</b> '+(ci.cfg?'sim'+(ci.ts?' (gravado em '+ci.ts+')':''):'não encontrado')+'.</p><div class="acts"><button type="button" class="btn sec sm" id="d-up">Enviar deste aparelho para a nuvem</button><button type="button" class="btn sec sm" id="d-down">Baixar da nuvem para este aparelho</button></div>';
  h+='<div class="card"><h3>Nuvem e sincronização</h3>'+cl+'<p class="hint">Use "Enviar" no aparelho que tem os dados certos. Depois use "Baixar" nos outros. Cada botão pede confirmação.</p></div>';
  h+='<div class="card"><h3>Dados e backup</h3><p class="hint">Com o login Google (faixa no topo), os dados sincronizam entre os seus aparelhos e ficam também neste. Exporte um JSON para ter uma cópia de segurança.</p><div class="acts"><button type="button" class="btn sec sm" id="d-exp">Exportar JSON</button><label class="btn sec sm" style="display:inline-flex;align-items:center;cursor:pointer">Importar JSON<input type="file" id="d-imp" accept="application/json" hidden></label><button type="button" class="btn sec sm danger" id="d-clr">Apagar lançamentos</button><button type="button" class="btn sec sm danger" id="d-rst">Restaurar tudo ao padrão</button></div></div>';
  $('#v-meios').innerHTML=h;
  $$('.mrow[data-m]').forEach(function(row){var m=mById(row.dataset.m);
    var bar=$('.sbar',row);
    function dirty(e){if(e.target.closest('[data-f]'))bar.hidden=false}
    row.addEventListener('input',dirty);row.addEventListener('change',dirty);
    $('[data-cx]',bar).onclick=function(){render()};
    $('[data-sv]',bar).onclick=function(){
      var nm=$('[data-f=name]',row).value.trim();if(nm)m.name=nm;
      var cs=$('[data-f=cur]',row);if(cs&&!cs.disabled)m.cur=cs.value;
      var v=num($('[data-f=init]',row).value);if(isFinite(v))m.init=r2(v);
      m.cnt=$('[data-f=cnt]',row).checked;save();render();toast('Meio salvo')};
    $('[data-rm]',row).onclick=function(){
      var used=S.entries.some(function(e){return e.m===m.id||e.from===m.id||e.to===m.id});
      if(used){alert('Este meio já tem lançamentos. Apague-os antes ou apenas desmarque "Conta no saldo".');return}
      if(confirm('Remover '+m.name+'?')){S.methods=S.methods.filter(function(x){return x.id!==m.id});save();render()}}});
  $('#n-add').onclick=function(){var n=$('#n-name').value.trim();if(!n){toast('Dê um nome ao meio');return}
    var v=num($('#n-init').value);S.methods.push({id:uid(),name:n,cur:$('#n-cur').value,dcur:$('#n-cur').value,init:isFinite(v)?r2(v):0,cnt:true});save();render()};
  $$('.crow[data-ci]').forEach(function(row){var i=+row.dataset.ci,c=S.countries[i];
    $$('[data-f]',row).forEach(function(inp){inp.onchange=function(){if(inp.dataset.f==='name'){var nn=inp.value.trim();if(nn){S.route.forEach(function(r){if(r.c===c.name)r.c=nn});c.name=nn}}else c.cur=inp.value;save();render()}});
    $('[data-rm]',row).onclick=function(){if(S.route.some(function(r){return r.c===c.name})){alert('Este país está no roteiro. Troque ou remova essa data antes.');return}if(S.countries.length<2)return;S.countries.splice(i,1);save();render()}});
  $$('.crow[data-ri]').forEach(function(row){var i=+row.dataset.ri,r=S.route[i];
    $$('[data-f]',row).forEach(function(inp){inp.onchange=function(){if(inp.dataset.f==='from'){if(inp.value)r.from=inp.value}else r.c=inp.value;save();render()}});
    $('[data-rm]',row).onclick=function(){if(S.route.length<2)return;S.route.splice(i,1);save();render()}});
  $('#cn-add').onclick=function(){var n=$('#cn-name').value.trim();if(!n||countryByName(n)){toast('Informe um nome novo');return}S.countries.push({name:n,cur:$('#cn-cur').value});save();render()};
  if($('#r-add'))$('#r-add').onclick=function(){D.route=true;render()};
  if($('#r-save')){$('#r-cancel').onclick=function(){D.route=false;render()};$('#r-save').onclick=function(){S.route.push({from:$('#r-from').value||S.trip.start,c:$('#r-c').value});S.route.sort(function(a,b){return a.from<b.from?-1:1});D.route=false;save();render()}}
  addCancels([['n-add'],['cn-add']]);
  if($('#d-up'))$('#d-up').onclick=function(){if(confirm('Substituir a nuvem pelos dados DESTE aparelho (orçamento, meios, moedas e '+S.entries.length+' lançamentos)? Os outros aparelhos passam a ver estes dados.')){if(forceUp()){toast('Enviado para a nuvem');render()}else alert('Não foi possível: sem login ativo.')}};
  if($('#d-down'))$('#d-down').onclick=function(){if(confirm('Substituir os dados DESTE aparelho pelos da nuvem ('+SYNC.ent.length+' lançamentos)?')){if(forceDown()){toast('Dados baixados da nuvem');render()}else alert('A nuvem está vazia ou ainda não respondeu. Nada foi alterado.')}};
  $('#d-exp').onclick=function(){var b=new Blob([JSON.stringify(S,null,1)],{type:'application/json'});var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='gastos-benelux-2027.json';document.body.appendChild(a);a.click();a.remove()};
  $('#d-imp').onchange=function(){var f=this.files[0];if(!f)return;var r=new FileReader();r.onload=function(){try{var o=JSON.parse(r.result);if(o&&(o.v===1||o.v===2||o.v===3)&&o.methods&&o.budget&&o.entries){S=migrate(o);save();render();toast('Dados importados')}else toast('Arquivo inválido')}catch(e){toast('Arquivo inválido')}};r.readAsText(f)};
  $('#d-clr').onclick=function(){if(confirm('Apagar todos os lançamentos? Meios e orçamento ficam. Vale também para a nuvem e para os outros aparelhos.')){S.entries=[];save();render()}};
  $('#d-rst').onclick=function(){if(confirm('Restaurar meios, orçamento e lançamentos ao padrão? O histórico de compra de moeda é mantido. Vale também para a nuvem e para os outros aparelhos.')){var keepMc=S.mc;S=defaults();S.mc=keepMc||[];save();render()}};
}

/* ---------- ORÇAMENTO ---------- */
function whenOpts(sel){return '<option value="trip"'+(sel==='trip'?' selected':'')+'>Durante a viagem</option><option value="pre"'+(sel==='pre'?' selected':'')+'>Antes da viagem</option><option value="post"'+(sel==='post'?' selected':'')+'>Depois da viagem</option>'}
function lineRow(l,n){
  return '<div class="brow lr" data-l="'+l.id+'"><div class="lh">Linha '+n+'</div><label class="f nm">Nome da linha (subcategoria)<input type="text" data-f="label" value="'+esc(l.label)+'" placeholder="Ex.: Hotel de Bruges"></label>'+
  '<div class="qu"><label class="f">Quantidade<input type="text" inputmode="decimal" data-f="qty" value="'+finq(l.qty)+'"></label><label class="f">Valor unitário<input type="text" inputmode="decimal" data-f="unit" value="'+fin(l.unit)+'"></label><div class="f qt"><span>Total</span><b>'+money(l.val,l.cur)+'</b>'+(l.cur!=='EUR'?'<small>≈ '+both(lEur(l))+'</small>':'')+'</div></div>'+
  '<label class="f">Moeda<select data-f="cur">'+curOpts(l.cur)+'</select></label><label class="f">Quando paga<select data-f="when">'+whenOpts(l.when)+'</select></label>'+
  (l.when==='trip'?'<label class="chk"><input type="checkbox" data-f="bal"'+(l.bal?' checked':'')+'> sai do dinheiro dos meios</label>':(l.when==='post'?'<span class="hint">paga depois da viagem; não sai do dinheiro dos meios na viagem</span>':'<span class="hint">paga daqui'+(l.cur==='BRL'?', em reais':', em '+l.cur)+'</span>'))+
  '<button type="button" class="btn sec sm danger" data-rml="'+l.id+'">Remover linha</button></div>'}
var orcView='tab';try{orcView=sessionStorage.getItem('gx-orc')||'tab'}catch(e){}
var orcW='all',orcP='all';try{orcW=sessionStorage.getItem('gx-orcw')||'all';orcP=sessionStorage.getItem('gx-orcp')||'all'}catch(e){}
function orcWBar(){function b(a,v,x,on){return '<button type="button" class="chip" data-'+a+'="'+v+'" aria-pressed="'+on+'">'+x+'</button>'}
  return '<div class="owfw"><div class="chips owf" role="group" aria-label="Filtrar pelo momento do pagamento">'+b('ow','all','Todos',orcW==='all')+b('ow','pre','Antes',orcW==='pre')+b('ow','trip','Durante',orcW==='trip')+'</div>'+
  '<div class="chips owf" role="group" aria-label="Filtrar pela situação do pagamento">'+b('op','all','Pago ou não',orcP==='all')+b('op','pago','Pago',orcP==='pago')+b('op','nao','Não pago',orcP==='nao')+'</div></div>'+
  '<p class="hint owfn">'+(orcW==='all'&&orcP==='all'?'Os filtros escondem as linhas de item e recalculam as linhas de total só com o que ficar visível.':'Os totais abaixo usam só as linhas do filtro. "Fora do filtro" mostra o resto e o "Total geral" fecha a conta. "Já nos meios" soma tudo, porque o dinheiro dos meios não é separado por linha.')+'</p>'}
function bindOW(){$$('[data-ow],[data-op]',$('#v-orc')).forEach(function(b){b.onclick=function(){var y=window.scrollY,k=b.dataset.ow!==undefined?'ow':'op',v=b.dataset[k];
  if(k==='ow'){orcW=v;try{sessionStorage.setItem('gx-orcw',v)}catch(e){}}else{orcP=v;try{sessionStorage.setItem('gx-orcp',v)}catch(e){}}
  rOrcTab();window.scrollTo(0,y);var n=$('[data-'+k+'="'+v+'"]',$('#v-orc'));if(n)n.focus({preventScroll:true})}})}
try{if(/[?&]aba=orcamento/.test(location.search)){tab='orc';orcView='tab';sessionStorage.setItem('gx-tab','orc');sessionStorage.setItem('gx-orc','tab');history.replaceState(null,'',location.pathname)}}catch(e){}
try{if(/[?&]aba=lancar/.test(location.search)){tab='lancar';F.mode='g';F.step=1;F.edit=null;F.editT=null;F.editA=null;sessionStorage.setItem('gx-tab','lancar');history.replaceState(null,'',location.pathname)}}catch(e){}
/* v208: exportar o orçamento para conferência (linhas, pagamentos e totais). Não leva saldos dos meios de pagamento. */
function xpCat(id){var c=bById(id);return c?c.name:id}
function xpPack(){
  var st=stats(),B=preBuckets(),d=new Date();
  var ls=S.budget.map(function(l){var q=+l.qty,u=+l.unit,flags=[];
    if(!isNaN(q)&&!isNaN(u)&&Math.abs(q*u-l.val)>0.005)flags.push('qtd x unitário diferente do valor');
    if(!bById(l.cat))flags.push('categoria inexistente');
    return{id:l.id,categoria:xpCat(l.cat),linha:l.label||'',qtd:l.qty,unitario:l.unit,valor:l.val,moeda:l.cur,quando:l.when,saldo_em_dinheiro:!!l.bal,em_eur:r2(lEur(l)),alertas:flags}});
  var cats={};ls.forEach(function(l){var c=cats[l.categoria]||(cats[l.categoria]={linhas:0,antes_eur:0,durante_eur:0,depois_eur:0});c.linhas++;
    if(l.quando==='pre')c.antes_eur+=l.em_eur;else if(l.quando==='post')c.depois_eur+=l.em_eur;else c.durante_eur+=l.em_eur});
  Object.keys(cats).forEach(function(k){var c=cats[k];c.antes_eur=r2(c.antes_eur);c.durante_eur=r2(c.durante_eur);c.depois_eur=r2(c.depois_eur);c.total_eur=r2(c.antes_eur+c.durante_eur+c.depois_eur)});
  var gs=S.entries.filter(function(e){return e&&e.t==='g'}).map(function(e){return{id:e.id,data:e.date,categoria:xpCat(e.cat),linha:e.ln?((lnById(e.ln)||{}).label||e.ln):'',valor:e.amt,moeda:e.cur,eur:e.eur,brl:e.brl,meio:e.m,descricao:e.desc||e.note||''}});
  var sy={};try{sy={nuvem_ligada:!!SYNC.on,sincronizado:!!SYNC.ready,config_na_nuvem:!!(SYNC.cfg&&SYNC.cfg.c),config_gravada_em:SYNC.cfg&&SYNC.cfg.ts?new Date(SYNC.cfg.ts).toISOString():null,lancamentos_na_nuvem:SYNC.ent.length,lancamentos_neste_aparelho:S.entries.length,revisao:SYNC.rev,revisao_maxima_vista:SYNC.hi,config_por:(SYNC.cfg&&SYNC.cfg.by)||'',config_aparelho:(SYNC.cfg&&SYNC.cfg.dev)||'',alteracao_pendente:JSON.stringify(cfgOf(S))!==SYNC.cfgPushed}}catch(e){}
  var js='';try{js=(document.querySelector('script[src*="gastos.js"]').getAttribute('src')||'')}catch(e){}
  var ap='';try{ap=(navigator.standalone||window.matchMedia('(display-mode: standalone)').matches)?'app na tela inicial':'navegador'}catch(e){}
  return{app:'benelux2027',tipo:'orcamento-para-conferencia',gerado_em:d.toISOString(),script:js,aparelho:ap,
    cambio:S.rates,viagem:S.trip,data_de_referencia:S.refDate||'',
    totais_eur:{antes:r2(st.budP),durante:r2(st.budT),depois:r2(st.budO),geral:r2(st.budP+st.budT+st.budO),gasto_antes:r2(st.spentP),gasto_durante:r2(st.spentT),gasto_depois:r2(st.spentO)},
    antes_em_reais_planejado_eur:r2(B.br.planned),antes_outra_moeda_planejado_eur:r2(B.out.planned),
    categorias:cats,linhas:ls,pagamentos:gs,meios:S.methods.map(function(m){return{id:m.id,nome:m.name,moeda:m.cur,conta_no_saldo:!!m.cnt}}),sincronizacao:sy}}
function xpText(){return JSON.stringify(xpPack(),null,1)}
function xpStamp(){var d=new Date(),p=function(n){return (n<10?'0':'')+n};return d.getFullYear()+p(d.getMonth()+1)+p(d.getDate())+'-'+p(d.getHours())+p(d.getMinutes())}
function xpDl(){try{var b=new Blob([xpText()],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='benelux2027-orcamento-'+xpStamp()+'.json';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1500);toast('Arquivo do orçamento gerado')}catch(e){toast('Não consegui gerar o arquivo. Tente Copiar o texto.')}}
function xpCopy(){var tx;try{tx=xpText()}catch(e){toast('Não consegui montar o texto');return}
  function fb(){try{var ta=document.createElement('textarea');ta.value=tx;ta.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.appendChild(ta);ta.focus();ta.select();var ok=document.execCommand('copy');ta.remove();toast(ok?'Orçamento copiado. Cole na conversa':'Não consegui copiar. Use Baixar')}catch(e){toast('Não consegui copiar. Use Baixar')}}
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(tx).then(function(){toast('Orçamento copiado. Cole na conversa')},fb)}else fb()}
function xpBox(){return '<div class="bkc" style="margin:16px 0;padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:var(--surface)"><b>Orçamento para conferência</b><div class="hint" style="margin:4px 0 8px">Gera um arquivo com as linhas, os pagamentos e os totais calculados, para você enviar e eu validar. Não leva saldos dos cartões nem senhas.</div><div class="acts"><button type="button" class="btn sec sm" data-xp="dl">Baixar o arquivo</button><button type="button" class="btn sec sm" data-xp="cp">Copiar o texto</button></div></div>'}
function xpBind(){$$('[data-xp]',$('#v-orc')).forEach(function(b){b.onclick=function(){if(b.dataset.xp==='dl')xpDl();else xpCopy()}});
  $$('[data-ck="retry"]',$('#v-orc')).forEach(function(b){b.onclick=function(){cfgPush(false);toast('Tentando gravar…');setTimeout(function(){try{rOrc()}catch(e){}},1500)}});verLoad()}

/* ---- v210: Conferência automática + Versões salvas ---- */
var REF=[];
var REFSUM={hosp:1425,ingrPre:0,ingrTrip:128};
function fmE(v){return ms(v)}
function chkRun(){
  var R=[];function add(lv,t,d){R.push({lv:lv,t:t,d:d||''})}
  var st=stats(),tot=r2(st.budP+st.budT+st.budO),B=S.budget;
  function cn(l){var c=bById(l.cat);return c?c.name:''}
  /* --- internas --- */
  var q=B.filter(function(l){var a=+l.qty,u=+l.unit;return !isNaN(a)&&!isNaN(u)&&Math.abs(a*u-l.val)>0.005});
  q.length?add('bad','Quantidade × unitário diferente do valor em '+q.length+' linha(s)',q.map(function(l){return (l.label||cn(l))}).join(', ')):add('ok','Quantidade × unitário = valor em todas as '+B.length+' linhas');
  var s=0;B.forEach(function(l){s+=lEur(l)});
  Math.abs(s-tot)>0.02?add('bad','A soma das linhas não bate com o total do orçamento',fmE(s)+' × '+fmE(tot)):add('ok','Soma das linhas = total do orçamento ('+fmE(tot)+')');
  var nc=B.filter(function(l){return !bById(l.cat)});
  nc.length?add('bad',nc.length+' linha(s) sem categoria',nc.map(function(l){return l.label}).join(', ')):add('ok','Todas as linhas têm categoria');
  var nz=B.filter(function(l){return !(+l.val>0)});
  nz.length?add('warn',nz.length+' linha(s) com valor zero ou negativo',nz.map(function(l){return (l.label||cn(l))}).join(', ')):add('ok','Nenhuma linha com valor zero ou negativo');
  var dup={};B.forEach(function(l){var k=l.cat+'|'+String(l.label||'').trim().toLowerCase()+'|'+l.when;(dup[k]=dup[k]||[]).push(l)});
  var dd=Object.keys(dup).filter(function(k){return dup[k].length>1});
  dd.length?add('warn','Linhas repetidas (possível soma em dobro)',dd.map(function(k){return dup[k][0].label||cn(dup[k][0])}).join(', ')):add('ok','Nenhuma linha repetida');
  var G=S.entries.filter(function(e){return e&&e.t==='g'});
  var nm=G.filter(function(e){return !mById(e.m)});
  nm.length?add('bad',nm.length+' lançamento(s) com meio de pagamento inexistente'):add('ok','Todos os '+G.length+' lançamentos têm meio de pagamento');
  var rc=S.methods.filter(function(m){return /^Meio recuperado/.test(m.name||'')});
  if(rc.length)add('warn','Meio de pagamento recriado automaticamente: renomeie em Meios',rc.map(function(m){return m.name}).join(', '));
  var nl=G.filter(function(e){return e.ln&&!lnById(e.ln)});
  nl.length?add('bad',nl.length+' lançamento(s) ligado(s) a uma linha que não existe mais'):add('ok','Todos os lançamentos estão ligados a linhas existentes');
  var nv=G.filter(function(e){return (e.cur==='EUR'&&Math.abs((e.eur||0)-e.amt)>0.01)||(e.cur==='BRL'&&Math.abs((e.brl||0)-e.amt)>0.01)});
  nv.length?add('bad',nv.length+' lançamento(s) com valor em euro ou reais que não confere com o valor lançado'):add('ok','Valores em € e R$ dos lançamentos conferem');
  (S.rates&&S.rates.eurBrl>0&&S.rates.usdBrl>0)?add('ok','Cotações preenchidas (€1 = R$ '+String(S.rates.eurBrl).replace('.',',')+')'):add('bad','Cotação do euro ou do dólar vazia');
  var pp=[];B.forEach(function(l){var sp=0,n=0;G.forEach(function(e){if(e.ln===l.id){sp+=(e.eur||0);n++}});if(n){var pl=lEur(l);if(pl>0&&Math.abs(sp-pl)/pl>0.05)pp.push((l.label||cn(l))+': pago '+fmE(sp)+', previsto '+fmE(pl))}});
  if(pp.length)add('info','Pago diferente do previsto (normal quando o câmbio muda)',pp.join(' · '));
  /* --- contra o portal --- */
  var rd=[],miss=[],ok=0;
  REF.forEach(function(r){
    var f=B.filter(function(l){return r.re.test(l.label||'')&&r.cat.test(cn(l))});
    if(!f.length){miss.push(r.k+': linha não encontrada');return}
    if(f.length>1){miss.push(r.k+': '+f.length+' linhas parecidas');return}
    var l=f[0],v=lEur(l);
    if(Math.abs(v-r.eur)>1.0001)rd.push(r.k+': orçamento '+fmE(v)+', portal '+fmE(r.eur));
    else if(r.when&&l.when!==r.when)rd.push(r.k+': está em "'+(l.when==='pre'?'Antes':'Durante')+'" no orçamento, deveria estar em "'+(r.when==='pre'?'Antes':'Durante')+'"');
    else ok++});
  rd.length?add('warn',rd.length+' valor(es) diferente(s) do portal',rd.join(' · ')):add('ok',ok+' referências de hotel ou ingresso cadastradas (nenhuma ainda)');
  if(miss.length)add('warn','Itens do portal que não achei no orçamento',miss.join(' · '));
  var hs=0;B.forEach(function(l){if(/hosped/i.test(cn(l)))hs+=lEur(l)});
  Math.abs(hs-REFSUM.hosp)>1.0001?add('warn','Total de hospedagem: orçamento '+fmE(hs)+', portal '+fmE(REFSUM.hosp)):add('ok','Total de hospedagem bate com o portal ('+fmE(hs)+')');
  var ip=0,it=0;B.forEach(function(l){if(/ingress|passeio/i.test(cn(l))&&!/opcional/i.test(l.label||'')){if(l.when==='pre')ip+=lEur(l);else it+=lEur(l)}});
  Math.abs(ip-REFSUM.ingrPre)>1.0001?add('warn','Ingressos "Antes" (sem opcionais): orçamento '+fmE(ip)+', portal '+fmE(REFSUM.ingrPre)):add('ok','Ingressos "Antes" batem com o portal ('+fmE(ip)+')');
  Math.abs(it-REFSUM.ingrTrip)>1.0001?add('warn','Passeios "Durante": orçamento '+fmE(it)+', portal '+fmE(REFSUM.ingrTrip)):add('ok','Passeios "Durante" batem com o portal ('+fmE(it)+')');
  /* --- nuvem --- */
  if(window.FB&&FB.user){
    if(!SYNC.on||!SYNC.ready)add('warn','Ainda não sincronizado com a nuvem');
    else{
      var pend=JSON.stringify(cfgOf(S))!==SYNC.cfgPushed;
      pend?add('warn','Há ajuste deste aparelho ainda não gravado na nuvem','__retry__'):add('ok','Orçamento gravado na nuvem (revisão '+(SYNC.rev||0)+')');
      (SYNC.ent.length!==S.entries.length)?add('bad','Lançamentos: '+S.entries.length+' neste aparelho, '+SYNC.ent.length+' na nuvem'):add('ok',S.entries.length+' lançamentos iguais neste aparelho e na nuvem');
      if(SYNC.notice)add('warn','Seu último ajuste não foi salvo porque outro aparelho mudou o orçamento antes ('+new Date(SYNC.notice.at).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+')','Ficou guardado em Versões salvas, abaixo.')}
  }
  return R}
function chkBox(){
  var R;try{R=chkRun()}catch(e){return '<div class="bkc" style="margin:16px 0;padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:var(--surface)"><b>Conferência automática</b><div class="hint">Não consegui rodar a conferência agora.</div></div>'}
  var n={ok:0,warn:0,bad:0};R.forEach(function(r){if(n[r.lv]!==undefined)n[r.lv]++});
  var col={ok:'var(--c-tip)',warn:'var(--c-eat)',bad:'var(--c-warn)',info:'var(--muted)'},ic={ok:'✓',warn:'⚠',bad:'✕',info:'ℹ'};
  function row(r){return '<li style="display:flex;gap:8px;margin:6px 0"><b style="color:'+col[r.lv]+';flex:none;width:1.2em">'+ic[r.lv]+'</b><span>'+esc(r.t)+(r.d&&r.d!=='__retry__'?'<small class="hint" style="display:block">'+esc(r.d)+'</small>':'')+(r.d==='__retry__'?' <button type="button" class="btn sec sm" data-ck="retry">Gravar agora</button>':'')+'</span></li>'}
  var al=R.filter(function(r){return r.lv!=='ok'}),oks=R.filter(function(r){return r.lv==='ok'});
  var head=n.bad?'<b style="color:var(--c-warn)">'+n.bad+' problema(s)</b>':(n.warn?'<b style="color:var(--c-eat)">'+n.warn+' aviso(s)</b>':'<b style="color:var(--c-tip)">Tudo conferido</b>');
  return '<div class="bkc" id="gx-chk" style="margin:16px 0;padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:var(--surface)"><b>Conferência automática</b> · '+head+' <span class="hint">('+n.ok+' itens ok)</span>'
    +'<div class="hint" style="margin:4px 0 6px">Roda sozinha toda vez que a tela abre: soma, quantidade × valor, meios de pagamento, lançamentos, comparação com o portal e estado da nuvem.</div>'
    +(al.length?'<ul style="list-style:none;padding:0;margin:0">'+al.map(row).join('')+'</ul>':'')
    +'<details style="margin-top:6px"><summary class="hint" style="cursor:pointer">Ver o que está ok</summary><ul style="list-style:none;padding:0;margin:0">'+oks.map(row).join('')+'</ul></details></div>'}
var VER={tok:0,list:[]};
function verBox(){
  if(!window.FB||!FB.user||!FB.cfgHist)return '';
  return '<div class="bkc" style="margin:16px 0;padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:var(--surface)"><b>Versões salvas</b><div class="hint" style="margin:4px 0 8px">A nuvem guarda uma cópia do orçamento e dos meios de pagamento a cada gravação. Se algo voltar errado, restaure uma versão. Os lançamentos não mudam.</div><div id="gx-ver" class="hint">Carregando…</div></div>'}
function verDraw(){
  var el=$('#gx-ver');if(!el)return;
  var rows=[],rj=null;try{rj=JSON.parse(localStorage.getItem(REJKEY)||'null')}catch(e){}
  function nmeios(c){return (c&&c.methods||[]).map(function(m){return m.name}).join(', ')}
  function when(t){return t?new Date(t).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'?'}
  if(rj&&rj.c)rows.push({lab:'Ajuste não salvo deste aparelho · '+when(rj.at),c:rj.c});
  VER.list.forEach(function(v){rows.push({lab:when(v.saved)+(v.legacy?' · gravada por app antigo':'')+' · '+((v.dev||'aparelho ?'))+(v.by?' · '+v.by.split('@')[0]:''),c:v.c,rev:v.rev})});
  if(!rows.length){el.textContent='Ainda não há versões. A primeira aparece na próxima alteração do orçamento.';return}
  VER.rows=rows;
  el.innerHTML='<ul style="list-style:none;padding:0;margin:0">'+rows.map(function(r,i){var c=r.c||{};return '<li style="margin:8px 0;padding-top:8px;border-top:1px solid var(--line)"><span style="color:var(--ink)">'+esc(r.lab)+'</span><small class="hint" style="display:block">'+(c.budget||[]).length+' linhas · meios: '+esc(nmeios(c)||'—')+'</small><button type="button" class="btn sec sm" data-vr="'+i+'" style="margin-top:4px">Restaurar esta versão</button></li>'}).join('')+'</ul>';
  $$('[data-vr]',el).forEach(function(b){b.onclick=function(){var r=VER.rows[+b.dataset.vr];if(!r)return;
    if(!confirm('Restaurar esta versão do orçamento e dos meios de pagamento?\n\n'+r.lab+'\n\nOs lançamentos não mudam.'))return;
    applyCfg(jclean(r.c));S.last=S.last||{method:'cash',cat:'alim',cur:'EUR'};save();render();toast('Versão restaurada')}});
}
function verLoad(){
  var el=$('#gx-ver');if(!el||!window.FB||!FB.cfgHist||!FB.user)return;
  var tok=++VER.tok;
  FB.cfgHist('cfghist',8).then(function(l){if(tok!==VER.tok)return;VER.list=l||[];verDraw()}).catch(function(){var e2=$('#gx-ver');if(e2)e2.textContent='Não consegui carregar as versões agora.'})}

function orcSeg(){return '<div class="seg orcseg" role="group" aria-label="Visão do orçamento"><button type="button" data-ov="tab" aria-pressed="'+(orcView==='tab')+'">Ver tabela</button><button type="button" data-ov="edit" aria-pressed="'+(orcView==='edit')+'">Configurar orçamento</button></div>'}
function bindSeg(){$$('[data-ov]',$('#v-orc')).forEach(function(b){b.onclick=function(){orcView=b.dataset.ov;try{sessionStorage.setItem('gx-orc',orcView)}catch(e){}rOrc();window.scrollTo(0,0)}})}
function ms(v){return new Intl.NumberFormat('pt-BR',{style:'currency',currency:'EUR',minimumFractionDigits:2,maximumFractionDigits:2}).format(v||0)}
function spentIn(e,cur){return cur==='BRL'?entryBrl(e):(cur==='USD'?(e.usd!=null?e.usd:conv(e.eur,'EUR','USD')):e.eur)}
function pgCell(){return '<td class="cz okp"><span class="pgb">Pago</span></td>'}
function rOrcTab(){
  if(orcW!=='all'||orcP!=='all'){rOrcTabF();return}
  var st=stats(),B=preBuckets(),h=orcSeg();
  function cell(v,cls){return '<td class="'+(cls||'')+'">'+ms(v)+'</td>'}
  h+='<div class="card"><h3>Orçamento em tabela</h3><p class="hint">Valores em euro. Previsto vem das linhas do orçamento; gasto vem dos lançamentos (antes e durante a viagem). Linhas pagas ficam em verde, com ✓ e o selo "Pago". Para mudar valores, moedas ou linhas, toque em uma categoria ou em "Configurar orçamento".</p>@@TOP@@'+orcWBar()+'<div class="tblw"><table class="otbl"><thead><tr><th>Item</th><th>Previsto</th><th>Gasto</th><th>Resta</th></tr></thead><tbody>';
  S.cats.forEach(function(c){
    var ls=S.budget.filter(function(l){return l.cat===c.id}),plan=(st.bT[c.id]||0)+(st.bP[c.id]||0)+(st.bO[c.id]||0),sp=st.by[c.id]||0,rest=plan-sp;
    var planB=0,spB=0,mix={};ls.forEach(function(l){planB+=conv(l.val,l.cur,'BRL');mix[l.cur]=1});S.entries.forEach(function(e){if(e.t==='g'&&e.cat===c.id)spB+=entryBrl(e)});
    var nm=Object.keys(mix).length;
    function cb(v,b,cls){return '<td class="'+cls+'">'+ms(v)+'<small class="rb">'+money(b,'BRL')+'</small></td>'}
    /* pago na moeda da própria linha: evita falso "negativo" quando a cotação do dia do gasto difere da cotação atual do orçamento */
    var lpaid={},allPaid=ls.length>0,anyPlan=false;
    ls.forEach(function(l){var sc=0;S.entries.forEach(function(e){if(e.t!=='g'||e.cat!==c.id)return;if(e.ln?e.ln===l.id:ls.length===1)sc+=spentIn(e,l.cur)});
      var tol=Math.max(0.015,Math.abs(l.val)*0.002),pd=l.val>0.005&&sc>=l.val-tol;lpaid[l.id]=pd;if(l.val>0.005){anyPlan=true;if(!pd)allPaid=false}});
    var noOrphan=ls.length===1||S.entries.every(function(e){return e.t!=='g'||e.cat!==c.id||(e.ln&&ls.some(function(l){return l.id===e.ln}))});
    var paidC=(plan>0.005&&Math.abs(rest)<=0.005)||(anyPlan&&allPaid&&noOrphan),restS=paidC?0:rest,restSB=paidC?0:planB-spB;
    h+='<tr class="oc go'+(plan===0&&sp===0?' zero':'')+(paidC?' paid':'')+'" data-goc="'+c.id+'"><td>'+ci(c)+esc(c.name)+(plan>0?'<small class="pd">previsto '+money(plan/st.total)+'/dia · '+money(planB/st.total,'BRL')+'/dia'+(((st.bT[c.id]||0)>0&&Math.abs((st.bT[c.id]||0)-plan)>0.005)?'<br>só durante a viagem '+money(st.bT[c.id]/st.total)+'/dia':'')+'</small>':'')+(nm>1?' <em class="tag" title="Linhas em moedas diferentes: cada uma é convertida pela cotação">'+Object.keys(mix).join(' + ')+'</em>':'')+'</td>'+cb(plan,planB,'cp')+cb(sp,spB,'cg')+(paidC?pgCell():cb(restS,restSB,rest<-0.005?'neg cr':(rest>0.005?'cr':'cz')))+'</tr>';
    var showLines=ls.length>1||(ls[0]&&(ls[0].label||ls[0].cur!=='EUR'||ls[0].when==='pre'));
    if(showLines){var sumL=0,sumLB=0;
      ls.forEach(function(l){
        var sL=0,sLB=0;S.entries.forEach(function(e){if(e.t!=='g'||e.cat!==c.id)return;var mine=e.ln?e.ln===l.id:ls.length===1;if(mine){sL+=e.eur;sLB+=entryBrl(e)}});sumL+=sL;sumLB+=sLB;
        var pl=lEur(l),plB=conv(l.val,l.cur,'BRL'),rL=pl-sL;
        var paidL=(pl>0.005&&Math.abs(rL)<=0.005)||!!lpaid[l.id],rLs=paidL?0:rL,rLB=paidL?0:plB-sLB;
        h+='<tr class="ol'+(paidL?' paid':'')+'"><td>'+esc(l.label||'(sem descrição)')+(l.qty!==1?' <span class="qx">'+finq(l.qty)+' × '+money(l.unit,l.cur)+'</span>':'')+' <em class="tag">'+(l.when==='pre'?'antes':(l.when==='post'?'depois':'durante'))+'</em></td><td class="cp">'+ms(pl)+(l.cur!=='EUR'?'<small>'+money(l.val,l.cur)+'</small>':'')+'</td>'+cb(sL,sLB,'cg')+(paidL?pgCell():cb(rLs,rLB,rL<-0.005?'neg cr':(rL>0.005?'cr':'cz')))+'</tr>'});
      var un=sp-sumL;
      if(ls.length>1&&Math.abs(un)>0.005){var unB=spB-sumLB;h+='<tr class="ol"><td>Lançamentos sem subcategoria</td><td></td>'+cb(un,unB,'cg')+'<td></td></tr>'}}});
  var tp=B.br.planned+B.out.planned+st.budT+st.budO,ts=B.br.spent+B.out.spent+st.spentT+st.spentO;
  function pB(f){var t=0;S.budget.forEach(function(l){if(f(l))t+=conv(l.val,l.cur,'BRL')});return t}
  function cellB(v,b,cls){return '<td class="'+(cls||'')+'">'+ms(v)+'<small class="rb">'+money(b,'BRL')+'</small></td>'}
  function tot(name,p,s,cls,pb,sb){var r=p-s,rb=pb-sb;return '<tr class="ot '+(cls||'')+'"><td>'+name+'</td>'+cellB(p,pb,'cp')+cellB(s,sb,'cg')+cellB(r,rb,r<-0.005?'neg cr':(r>0.005?'cr':'cz'))+'</tr>'}
  var pbBr=pB(function(l){return l.when==='pre'&&l.cur==='BRL'}),pbOut=pB(function(l){return l.when==='pre'&&l.cur!=='BRL'}),pbT=pB(function(l){return l.when!=='pre'&&l.when!=='post'}),pbO=pB(function(l){return l.when==='post'});
  (function(){var gp=pbBr+pbOut+pbT+pbO,gs=B.br.spentB+B.out.spentB+st.spentTb+st.spentOb,r=tp-ts,rb=gp-gs,rc=r<-0.005?'bad':(r>0.005?'bad':'ok');
    var av=st.avail,fal=r-av,falB=fal*S.rates.eurBrl;
    var top='<div class="gtop"><div class="gt-h">Total geral do orçamento</div><div class="split3">'+
      '<div class="sp gp"><span>Previsto</span><b>'+money(tp)+'</b><small>'+money(gp,'BRL')+'</small></div>'+
      '<div class="sp gg"><span>Gasto</span><b>'+money(ts)+'</b><small>'+money(gs,'BRL')+'</small></div>'+
      '<div class="sp gmx"><span>Já nos meios</span><b>'+money(av)+'</b><small>'+money(av*S.rates.eurBrl,'BRL')+'</small></div>'+
      '<div class="sp gr '+(fal>0.005?'rest':'ok')+'"><span>'+(fal>0.005?'Falta cobrir':(fal<-0.005?'Sobra nos meios':'Tudo coberto'))+'</span><b>'+money(Math.abs(fal))+'</b><small>'+money(Math.abs(falB),'BRL')+'</small></div></div><p class="hint gt-n">"Já nos meios" é o dinheiro que já saiu do seu bolso e está nos seus meios. "Falta cobrir" = previsto − gasto − o que já está nos meios.</p></div>';
    h=h.replace('@@TOP@@',top)})();
  h+='</tbody><tfoot>'+tot('Total geral<small class="pd">previsto '+money(tp/st.total)+'/dia · '+money((pbBr+pbOut+pbT+pbO)/st.total,'BRL')+'/dia</small>',tp,ts,'gt',pbBr+pbOut+pbT+pbO,B.br.spentB+B.out.spentB+st.spentTb+st.spentOb)+'<tr class="osub"><td colspan="4">Divisão por momento do pagamento</td></tr>'+tot('Antes da viagem · pago aqui em R$',B.br.planned,B.br.spent,'',pbBr,B.br.spentB)+tot('Antes da viagem · outra moeda',B.out.planned,B.out.spent,'',pbOut,B.out.spentB)+tot('Durante a viagem<small class="pd">previsto '+money(st.budT/st.total)+'/dia · '+money(st.budT/st.total*S.rates.eurBrl,'BRL')+'/dia</small>',st.budT,st.spentT,'',pbT,st.spentTb)+tot('Depois da viagem',st.budO,st.spentO,'',pbO,st.spentOb)+'</tfoot></table></div>';
  h+='<p class="hint">Em reais: previsto '+brl(tp)+' · gasto '+money(st.spentTb+st.spentPb+st.spentOb,'BRL')+'.</p><div class="acts"><button type="button" class="btn" data-ov="edit">Configurar orçamento</button></div></div>';
  $('#v-orc').innerHTML=h+chkBox()+xpBox()+verBox();bindSeg();bindOW();xpBind();
  $$('[data-goc]').forEach(function(r){r.onclick=function(){orcView='edit';try{sessionStorage.setItem('gx-orc','edit')}catch(e){}openCat(r.dataset.goc);rOrc();var t=$('[data-c="'+r.dataset.goc+'"]');if(t)t.scrollIntoView({block:'start'})}});
}
function rOrcTabF(){
  var st=stats(),B=preBuckets(),h=orcSeg();
  var G={p:B.br.planned+B.out.planned+st.budT+st.budO,s:B.br.spent+B.out.spent+st.spentT+st.spentO,pb:0,sb:B.br.spentB+B.out.spentB+st.spentTb+st.spentOb};S.budget.forEach(function(l){G.pb+=conv(l.val,l.cur,'BRL')});
  function cb(v,b,cls){return '<td class="'+cls+'">'+ms(v)+'<small class="rb">'+money(b,'BRL')+'</small></td>'}
  function tot(name,p,s,cls,pb,sb){var r=p-s,rb=pb-sb;return '<tr class="ot '+(cls||'')+'"><td>'+name+'</td>'+cb(p,pb,'cp')+cb(s,sb,'cg')+cb(r,rb,r<-0.005?'neg cr':(r>0.005?'cr':'cz'))+'</tr>'}
  function Z(){return{p:0,pb:0,s:0,sb:0}}
  function add(o,p,pb,s,sb){o.p+=p;o.pb+=pb;o.s+=s;o.sb+=sb}
  var T=Z();
  var desc=[orcW==='pre'?'Antes':(orcW==='trip'?'Durante':''),orcP==='pago'?'Pago':(orcP==='nao'?'Não pago':'')].filter(Boolean).join(' · ');
  var body='';
  S.cats.forEach(function(c){
    var ls=S.budget.filter(function(l){return l.cat===c.id}),K=Z(),mix={},anyPlan=false,allPaid=true,items='';
    var showLines=ls.length>1||(ls[0]&&(ls[0].label||ls[0].cur!=='EUR'||ls[0].when==='pre'));
    ls.forEach(function(l){
      var sL=0,sLB=0,sc=0;
      S.entries.forEach(function(e){if(e.t!=='g'||e.cat!==c.id)return;if(e.ln?e.ln===l.id:ls.length===1){sL+=e.eur;sLB+=entryBrl(e);sc+=spentIn(e,l.cur)}});
      var pl=lEur(l),plB=conv(l.val,l.cur,'BRL'),rL=pl-sL,tol=Math.max(0.015,Math.abs(l.val)*0.002);
      var paidL=(pl>0.005&&Math.abs(rL)<=0.005)||(l.val>0.005&&sc>=l.val-tol);
      var w=l.when==='pre'?'pre':(l.when==='post'?'post':'trip'),active=pl>0.005||sL>0.005;
      if(orcW!=='all'&&w!==orcW)return;
      if(orcP==='pago'&&!paidL)return;
      if(orcP==='nao'&&(paidL||!active))return;
      add(K,pl,plB,sL,sLB);add(T,pl,plB,sL,sLB);mix[l.cur]=1;
      if(pl>0.005){anyPlan=true;if(!paidL)allPaid=false}
      if(showLines){var rLs=paidL?0:rL,rLB=paidL?0:plB-sLB;
        items+='<tr class="ol'+(paidL?' paid':'')+'"><td>'+esc(l.label||'(sem descrição)')+(l.qty!==1?' <span class="qx">'+finq(l.qty)+' × '+money(l.unit,l.cur)+'</span>':'')+' <em class="tag">'+(w==='pre'?'antes':(w==='post'?'depois':'durante'))+'</em></td><td class="cp">'+ms(pl)+(l.cur!=='EUR'?'<small>'+money(l.val,l.cur)+'</small>':'')+'</td>'+cb(sL,sLB,'cg')+(paidL?pgCell():cb(rLs,rLB,rL<-0.005?'neg cr':(rL>0.005?'cr':'cz')))+'</tr>'}});
    var rest=K.p-K.s,paidC=anyPlan&&allPaid,nm=Object.keys(mix).length;
    body+='<tr class="oc go'+(K.p<0.005&&K.s<0.005?' zero':'')+(paidC?' paid':'')+'" data-goc="'+c.id+'"><td>'+ci(c)+esc(c.name)+(K.p>0.005?'<small class="pd">previsto '+money(K.p/st.total)+'/dia · '+money(K.pb/st.total,'BRL')+'/dia</small>':'')+(nm>1?' <em class="tag" title="Linhas em moedas diferentes: cada uma é convertida pela cotação">'+Object.keys(mix).join(' + ')+'</em>':'')+'</td>'+cb(K.p,K.pb,'cp')+cb(K.s,K.sb,'cg')+(paidC?pgCell():cb(rest,K.pb-K.sb,rest<-0.005?'neg cr':(rest>0.005?'cr':'cz')))+'</tr>'+items});
  var av=st.avail,fal=(T.p-T.s)-av,falB=fal*S.rates.eurBrl;
  var top='<div class="gtop"><div class="gt-h">Total do filtro: '+esc(desc)+'</div><div class="split3">'+
    '<div class="sp gp"><span>Previsto</span><b>'+money(T.p)+'</b><small>'+money(T.pb,'BRL')+'</small></div>'+
    '<div class="sp gg"><span>Gasto</span><b>'+money(T.s)+'</b><small>'+money(T.sb,'BRL')+'</small></div>'+
    '<div class="sp gmx"><span>Já nos meios</span><b>'+money(av)+'</b><small>'+money(av*S.rates.eurBrl,'BRL')+'</small></div>'+
    '<div class="sp gr '+(fal>0.005?'rest':'ok')+'"><span>'+(fal>0.005?'Falta cobrir':(fal<-0.005?'Sobra nos meios':'Tudo coberto'))+'</span><b>'+money(Math.abs(fal))+'</b><small>'+money(Math.abs(falB),'BRL')+'</small></div></div><p class="hint gt-n">"Falta cobrir" = previsto − gasto das linhas do filtro − o que já está nos meios (os meios valem para o orçamento todo).</p></div>';
  h+='<div class="card"><h3>Orçamento em tabela</h3><p class="hint">Valores em euro. Previsto vem das linhas do orçamento; gasto vem dos lançamentos. Linhas pagas ficam em verde, com ✓ e o selo "Pago". Para mudar valores, moedas ou linhas, toque em uma categoria ou em "Configurar orçamento".</p>'+top+orcWBar()+
    '<div class="tblw"><table class="otbl"><thead><tr><th>Item</th><th>Previsto</th><th>Gasto</th><th>Resta</th></tr></thead><tbody>'+body+'</tbody><tfoot>'+
    tot('Total do filtro<small class="pd">'+esc(desc)+' · previsto '+money(T.p/st.total)+'/dia · '+money(T.pb/st.total,'BRL')+'/dia</small>',T.p,T.s,'gt',T.pb,T.sb)+
    tot('Fora do filtro<small class="pd">as outras linhas e os lançamentos sem subcategoria</small>',G.p-T.p,G.s-T.s,'',G.pb-T.pb,G.sb-T.sb)+
    tot('Total geral<small class="pd">o mesmo que sem filtro</small>',G.p,G.s,'',G.pb,G.sb)+
    '</tfoot></table></div><p class="hint">Em reais, neste filtro: previsto '+money(T.pb,'BRL')+' · gasto '+money(T.sb,'BRL')+'.</p><div class="acts"><button type="button" class="btn" data-ov="edit">Configurar orçamento</button></div></div>';
  $('#v-orc').innerHTML=h+chkBox()+xpBox()+verBox();bindSeg();bindOW();xpBind();
  $$('[data-goc]').forEach(function(r){r.onclick=function(){orcView='edit';try{sessionStorage.setItem('gx-orc','edit')}catch(e){}openCat(r.dataset.goc);rOrc();var t=$('[data-c="'+r.dataset.goc+'"]');if(t)t.scrollIntoView({block:'start'})}});
}
function rOrc(){
  if(orcView==='tab'){rOrcTab();return}
  var st=stats(),h='',br=0,out=0,tr=0,po=0;
  S.budget.forEach(function(l){var v=lEur(l);if(l.when==='pre'){if(l.cur==='BRL')br+=v;else out+=v}else if(l.when==='post')po+=v;else tr+=v});
  h+='<div class="alert" style="border-color:var(--accent)"><b>Como funciona:</b> a categoria <b>não tem valor próprio</b>. O total dela é sempre a <b>soma das linhas</b> que estão dentro dela. Preencha quantidade e valor unitário em cada linha e, para detalhar (por exemplo, vários hotéis em Hospedagem), toque em <b>+ Linha</b>. Cada linha tem a própria moeda e o próprio momento de pagamento.</div>';
  h+='<div class="card"><h3>Como o orçamento está dividido</h3><div class="split3">'+
   '<div class="sp"><span>Pago aqui, em reais</span><b>'+money(br*S.rates.eurBrl,'BRL')+'</b><small>'+money(br)+' · antes da viagem</small></div>'+
   '<div class="sp"><span>Antecipado, outra moeda</span><b>'+money(out)+'</b><small>antes da viagem, em € ou US$</small></div>'+
   '<div class="sp"><span>Durante a viagem</span><b>'+money(tr)+'</b><small>'+brl(tr)+' · sai dos meios</small></div>'+
   '<div class="sp"><span>Depois da viagem</span><b>'+money(po)+'</b><small>'+brl(po)+' · após o retorno</small></div></div>'+
   '<p class="gs">Total: <b>'+both(br+out+tr+po)+'</b>. Cada categoria pode ter várias linhas, com valor, moeda e momento próprios. Assim a hospedagem, por exemplo, pode ter hotéis pagos antes e outros pagos na viagem.</p></div>';
  h+='<div class="card"><h3>+ Nova categoria</h3><p class="hint">Vira uma opção na hora de lançar. Os valores abaixo viram a primeira linha da categoria; depois você pode adicionar mais linhas, e o total será a soma delas.</p><div class="brow"><label class="f nm">Nome<input type="text" id="b-name" placeholder="Ex.: Souvenirs"></label><label class="f">Quantidade<input type="text" inputmode="decimal" id="b-qty" value="1"></label><label class="f">Valor unitário<input type="text" inputmode="decimal" id="b-unit" placeholder="0,00"></label><label class="f">Moeda<select id="b-cur">'+curOpts('EUR')+'</select></label><label class="f">Quando paga<select id="b-when">'+whenOpts('trip')+'</select></label><button type="button" class="btn sm" id="b-add">Salvar categoria</button></div></div>';
  h+='<div class="card"><h3>Ordem das categorias</h3><p class="hint">Define a ordem na tabela, na edição e nas opções de lançar. Toque nas setas para mover.</p>'+S.cats.map(function(c,i){return '<div class="acts" style="margin:4px 0;align-items:center"><span style="flex:1">'+(i+1)+'. '+esc(c.name)+'</span><button type="button" class="btn sec sm" data-mv="'+c.id+'" data-d="-1"'+(i===0?' disabled':'')+' aria-label="Subir '+esc(c.name)+'">↑</button><button type="button" class="btn sec sm" data-mv="'+c.id+'" data-d="1"'+(i===S.cats.length-1?' disabled':'')+' aria-label="Descer '+esc(c.name)+'">↓</button></div>'}).join('')+'</div>';
  h+='<div class="acts" style="margin:4px 0 8px"><button type="button" class="btn sec sm" id="o-exp">Expandir tudo</button><button type="button" class="btn sec sm" id="o-col">Recolher tudo</button></div>';
  S.cats.forEach(function(c){
    var ls=S.budget.filter(function(l){return l.cat===c.id}),pre=0,tri=0,pos=0;
    ls.forEach(function(l){if(l.when==='pre')pre+=lEur(l);else if(l.when==='post')pos+=lEur(l);else tri+=lEur(l)});
    var isOpen=openIds().indexOf(c.id)>-1||D.line===c.id;
    h+='<div class="card" data-c="'+c.id+'"><button type="button" class="ctg" data-tg="'+c.id+'" aria-expanded="'+isOpen+'"><span class="chev" aria-hidden="true">▸</span><b>'+ci(c)+esc(c.name)+'</b><span class="ctg-s">'+money(tri+pre+pos)+' · '+ls.length+(ls.length===1?' linha':' linhas')+'</span></button><div class="cbody"'+(isOpen?'':' hidden')+'><div class="chd"><label class="f nm">Categoria<input type="text" data-cn value="'+esc(c.name)+'"></label><button type="button" class="btn sec sm danger" data-rmc="'+c.id+'">Remover categoria</button></div>'+
       '<div class="ctot"><div><span>Total da categoria</span><small>soma de '+ls.length+(ls.length===1?' linha':' linhas')+'</small></div><div class="ctv"><b>'+money(tri+pre+pos)+'</b><small>'+(tri+pre+pos===0?'sem valor previsto':[tri>0?'durante '+money(tri):'',pre>0?'antes '+money(pre):'',pos>0?'depois '+money(pos):''].filter(Boolean).join(' · '))+'</small></div></div>';
    ls.forEach(function(l,ix){h+=lineRow(l,ix+1)});
    if(D.line===c.id)h+='<div class="brow lr draft"><div class="lh">Nova linha em '+esc(c.name)+'</div><label class="f nm">Nome da linha (subcategoria)<input type="text" id="dl-label" placeholder="Ex.: Hotel de Bruges"></label><div class="qu"><label class="f">Quantidade<input type="text" inputmode="decimal" id="dl-qty" value="1"></label><label class="f">Valor unitário<input type="text" inputmode="decimal" id="dl-unit" placeholder="0,00"></label></div><label class="f">Moeda<select id="dl-cur">'+curOpts(ls.length?ls[ls.length-1].cur:'EUR')+'</select></label><label class="f">Quando paga<select id="dl-when">'+whenOpts(ls.length?ls[ls.length-1].when:'trip')+'</select></label><div class="acts"><button type="button" class="btn sm" id="dl-save">Salvar linha</button><button type="button" class="btn sec sm" id="dl-cancel">Cancelar</button></div></div>';
  else h+='<div class="acts"><button type="button" class="btn sec sm" data-addl="'+c.id+'">+ Linha em '+esc(c.name)+'</button></div>';
  h+='<div class="sbar" hidden><span>Alterações não salvas</span><button type="button" class="btn sm" data-sv>Salvar</button><button type="button" class="btn sec sm" data-cx>Cancelar</button></div>'+'</div></div>'});
  h+='<div class="acts"><button type="button" class="btn sec sm" id="b-rst">Restaurar orçamento padrão</button></div>';
  $('#v-orc').innerHTML=orcSeg()+h+chkBox()+xpBox()+verBox();bindSeg();xpBind();
  $$('.brow[data-l]').forEach(function(row){var l=S.budget.filter(function(x){return x.id===row.dataset.l})[0];if(!l)return;
    $('[data-rml]',row).onclick=function(){S.budget=S.budget.filter(function(x){return x.id!==l.id});save();render()}});
  $$('.card[data-c]').forEach(function(card){var bar=$('.sbar',card);
    function prev(row){var q=num($('[data-f=qty]',row).value),u=num($('[data-f=unit]',row).value),cur=$('[data-f=cur]',row).value;var b=$('.qt b',row);if(b)b.textContent=money(r2((isFinite(q)?q:0)*(isFinite(u)?u:0)),cur)}
    function dirty(e){if(e.target.closest('.draft'))return;if(!e.target.closest('[data-cn],.brow[data-l]'))return;bar.hidden=false;var row=e.target.closest('.brow[data-l]');if(row)prev(row)}
    card.addEventListener('input',dirty);card.addEventListener('change',dirty);
    $('[data-cx]',bar).onclick=function(){render()};
    $('[data-sv]',bar).onclick=function(){
      var nm=$('[data-cn]',card).value.trim(),c=bById(card.dataset.c);if(c&&nm)c.name=nm;
      $$('.brow[data-l]',card).forEach(function(row){var l=S.budget.filter(function(x){return x.id===row.dataset.l})[0];if(!l)return;
        l.label=$('[data-f=label]',row).value.trim();
        var q=num($('[data-f=qty]',row).value),u=num($('[data-f=unit]',row).value);
        if(isFinite(q)&&q>=0)l.qty=Math.round(q*1000)/1000;if(isFinite(u)&&u>=0)l.unit=r2(u);l.val=r2(l.qty*l.unit);
        l.cur=$('[data-f=cur]',row).value;var w=$('[data-f=when]',row).value,bx=$('[data-f=bal]',row);
        if(w!==l.when){l.when=w;l.bal=w==='trip'}else if(bx)l.bal=bx.checked});
      save();render();toast('Alterações salvas')}});
  $$('[data-rmc]').forEach(function(b){b.onclick=function(){var c=bById(b.dataset.rmc);
    if(S.entries.some(function(e){return e.cat===c.id})){alert('Há lançamentos nesta categoria. Apague-os antes.');return}
    if(confirm('Remover '+c.name+' e as linhas dela?')){S.cats=S.cats.filter(function(x){return x.id!==c.id});S.budget=S.budget.filter(function(l){return l.cat!==c.id});save();render()}}});
  $$('[data-mv]').forEach(function(b){b.onclick=function(){var id=b.dataset.mv,d=+b.dataset.d,i=-1;S.cats.forEach(function(c,k){if(c.id===id)i=k});var j=i+d;if(i<0||j<0||j>=S.cats.length)return;
    var t=S.cats[i];S.cats[i]=S.cats[j];S.cats[j]=t;var y=window.scrollY;save();render();setTimeout(function(){window.scrollTo(0,y)},0)}});
  $$('[data-addl]').forEach(function(b){b.onclick=function(){D.line=b.dataset.addl;render();var x=$('#dl-label');if(x)x.focus()}});
  if($('#dl-save')){$('#dl-cancel').onclick=function(){D.line=null;render()};
    $('#dl-save').onclick=function(){var q=num($('#dl-qty').value),v=num($('#dl-unit').value),w=$('#dl-when').value;if(!(q>=0))q=1;if(!isFinite(v)||v<0)v=0;
      S.budget.push({id:uid(),cat:D.line,label:$('#dl-label').value.trim(),qty:q,unit:r2(v),val:r2(q*v),cur:$('#dl-cur').value,when:w,bal:w==='trip'});D.line=null;save();render();toast('Linha salva')}}
  $$('[data-tg]').forEach(function(t){t.onclick=function(){var id=t.dataset.tg,o=openIds(),i=o.indexOf(id),body=t.nextElementSibling;
    if(i>-1){o.splice(i,1);body.hidden=true;t.setAttribute('aria-expanded','false')}else{o.push(id);body.hidden=false;t.setAttribute('aria-expanded','true')}setOpen(o)}});
  $('#o-exp').onclick=function(){setOpen(S.cats.map(function(c){return c.id}));rOrc()};
  $('#o-col').onclick=function(){setOpen([]);rOrc()};
  addCancels([['b-add']]);
  $('#b-add').onclick=function(){var n=$('#b-name').value.trim(),q=num($('#b-qty').value),v=num($('#b-unit').value);if(!(q>=0))q=1;if(!n){toast('Dê um nome à categoria');$('#b-name').focus();return}
    var id=uid(),w=$('#b-when').value;S.cats.push({id:id,name:n});openCat(id);S.budget.push({id:uid(),cat:id,label:'',qty:q,unit:isFinite(v)&&v>=0?r2(v):0,val:isFinite(v)&&v>=0?r2(q*v):0,cur:$('#b-cur').value,when:w,bal:w==='trip'});save();render();toast('Categoria adicionada: '+n)};
  $('#b-rst').onclick=function(){if(confirm('Restaurar o orçamento padrão? Os lançamentos ficam, mas categorias e linhas criadas saem do orçamento.')){S.cats=defCats();S.budget=defLines();save();render()}};
}

/* ---------- render ---------- */
function pillify(root){
  $$('select',root).forEach(function(sel){
    var o=[].map.call(sel.options,function(x){return x.value});
    if(o.length<3||!o.every(function(v){return curList().indexOf(v)>-1}))return;
    if(sel.dataset.pl)return;sel.dataset.pl='1';sel.hidden=true;
    var g=document.createElement('div');g.className='cs cpl';g.setAttribute('role','group');
    o.forEach(function(v){var b=document.createElement('button');b.type='button';b.textContent=v==='EUR'?'€':v==='USD'?'US$':v==='BRL'?'R$':v;b.title=v;
      b.setAttribute('aria-pressed',sel.value===v?'true':'false');b.disabled=sel.disabled;
      b.onclick=function(e){e.preventDefault();if(sel.value===v)return;sel.value=v;
        [].forEach.call(g.children,function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
        sel.dispatchEvent(new Event('change',{bubbles:true}))};
      g.appendChild(b)});
    sel.parentNode.insertBefore(g,sel.nextSibling)})}
(function(){['#v-meios','#v-orc','#v-moeda'].forEach(function(id){var el=$(id);if(!el||!window.MutationObserver)return;new MutationObserver(function(){pillify(el)}).observe(el,{childList:true,subtree:true})})})();
/* máscara de dinheiro: digita só números e a vírgula já fica nas 2 últimas casas */
var MASK='.mcr-brl,.mcr-amt,#g-amt,#g-conv [data-ov],#g-debit,#t-out,#t-in,#a-real,#dl-unit,#b-unit,#n-init,[data-f=unit],[data-f=init],#mc-brl,#mc-amt,#cv-amt';
var MASK4='#c-usd,#c-brl,#x-rate,.xrow [data-f=brl]';
function maskVal(v){var d=String(v).replace(/\D/g,'').replace(/^0+/,'');if(!d)return '';while(d.length<3)d='0'+d;return d.slice(0,-2)+','+d.slice(-2)}
function maskVal4(v){var d=String(v).replace(/\D/g,'').replace(/^0+/,'');if(!d)return '';while(d.length<5)d='0'+d;return d.slice(0,-4)+','+d.slice(-4)}
document.addEventListener('input',function(e){var t=e.target;if(!t||!t.matches)return;var m;if(t.matches(MASK))m=maskVal(t.value);else if(t.matches(MASK4))m=String(t.value).replace(/[^\d.,]/g,'');else return;if(m!==t.value)t.value=m},true);
document.addEventListener('focusin',function(e){var t=e.target;if(t&&t.matches&&(t.matches(MASK)||t.matches(MASK4))&&t.value)setTimeout(function(){try{t.select()}catch(x){}},0)},true);
/* sugestão de local a partir dos check-ins do dia */
function ckSug(){var box=$('#g-ck');if(!box||!window.CK)return;var d=($('#g-date')&&$('#g-date').value)||todayStr();
  var l=CK.list().filter(function(c){return c.date===d}).slice(0,4);
  if(!l.length){box.hidden=true;box.innerHTML='';return}
  box.hidden=false;box.innerHTML='<span class="hint">📍 Check-ins do dia:</span>'+l.map(function(c,i){return '<button type="button" class="chip" data-ck="'+i+'">'+esc(c.name)+'</button>'}).join('');
  $$('[data-ck]',box).forEach(function(b){b.onclick=function(){var c=l[+b.dataset.ck],inp=$('#g-desc');inp.value=inp.value.trim()?inp.value.trim()+' · '+c.name:c.name;inp.dispatchEvent(new Event('input',{bubbles:true}))}})}
var _rL=rLancar;rLancar=function(){_rL.apply(this,arguments);ckSug();fuelUI()};
if(window.CK)CK.onChange(ckSug);
var NAV={v:null,i:0,t:0};
function navList(v){return $$('input:not([type=hidden]):not([disabled]),select:not([disabled]),button:not([disabled]),textarea',v).filter(function(x){return x.offsetParent!==null})}
function navMark(e,d){var t=e.target;if(!t||!t.closest)return;var v=t.closest('#v-orc,#v-meios,#v-moeda');if(!v)return;var i=navList(v).indexOf(t);if(i<0)return;NAV={v:v.id,i:i+d,t:Date.now()}}
document.addEventListener('keydown',function(e){if(e.key==='Tab'&&!e.ctrlKey&&!e.altKey)navMark(e,e.shiftKey?-1:1)},true);
document.addEventListener('pointerdown',function(e){var t=e.target;if(t&&t.matches&&t.matches('input[type=text],input[type=date]'))navMark(e,0)},true);
function navRestore(){if(!NAV.v||Date.now()-NAV.t>600){NAV.v=null;return}var n=NAV;NAV={v:null,i:0,t:0};
  setTimeout(function(){var v=$('#'+n.v);if(!v)return;var el=navList(v)[n.i];if(!el)return;el.focus();if(el.tagName==='INPUT'&&el.type==='text')try{el.select()}catch(x){}},0)}
function render(){
  $$('.gx-tabs button').forEach(function(b){b.setAttribute('aria-selected',String(b.dataset.tab===tab))});
  $$('.view').forEach(function(v){v.hidden=v.id!=='v-'+tab});
  if(tab==='lancar')rLancar();else if(tab==='resumo')rResumo();else if(tab==='extrato')rExtrato();else if(tab==='meios')rMeios();else if(tab==='orc')rOrc();else if(tab==='moeda')rMoeda();
  navRestore();
}

/* ---------- ligações do formulário ---------- */
$('#t-cancel').onclick=function(){endEditTA();F.mode='g';render();setTab('extrato')};
$('#a-cancel').onclick=function(){endEditTA();F.mode='g';render();setTab('extrato')};
$$('[data-mode]').forEach(function(b){b.onclick=function(){F.mode=b.dataset.mode;if(F.mode==='g')F.step=1;endEditTA();render();if(F.mode==='g'){$('#g-amt').focus()}else{window.scrollTo(0,0)}}});
$('#g-ecur').addEventListener('click',function(ev){var b=ev.target.closest('button');if(!b)return;F.ecur=b.dataset.c;F.curTouched=true;F.debTouched=false;ovClear();rLancar();$('#g-amt').focus()});
$('#g-amt').addEventListener('input',function(){F.debTouched=false;ovClear();rLancar()});
$('#g-debit').addEventListener('input',function(){var m=mById(F.meth);F.debTouched=true;
  if(m&&THREE.indexOf(m.cur)>-1&&m.cur!==F.ecur){var v=num(this.value);if(v>0){F.ov[m.cur]=v;F.ovSrc[m.cur]='digitada'}else{delete F.ov[m.cur];delete F.ovSrc[m.cur]}}
  rLancar()});
$('#g-debit').addEventListener('focusout',function(){rLancar()});
$('#g-conv').addEventListener('input',function(ev){var t=ev.target;if(!t.dataset||!t.dataset.ov)return;var c=t.dataset.ov,v=num(t.value);
  if(v>0){F.ov[c]=v;F.ovSrc[c]='digitada'}else{delete F.ov[c];delete F.ovSrc[c]}
  rLancar()});
$('#g-conv').addEventListener('focusout',function(ev){if(ev.target.dataset&&ev.target.dataset.ov)rLancar()});
$('#g-conv').addEventListener('click',function(ev){if(ev.target.closest('[data-ovreset]')){ovClear();F.debTouched=false;rLancar()}});
$('#g-date').addEventListener('change',function(){F.dateTouched=true;rLancar()});
$$('.stp-h').forEach(function(b){b.onclick=function(){F.step=stepGuard(+b.dataset.step);rLancar();if(F.step===3)$('#g-amt').focus()}});
$('#g-form').addEventListener('submit',function(e){e.preventDefault();submitG()});
$('#g-cancel').onclick=function(){resetForm();render()};
$('#t-form').addEventListener('submit',function(e){e.preventDefault();submitT()});
$('#a-form').addEventListener('submit',function(e){e.preventDefault();submitA()});
$('#t-from').onchange=$('#t-to').onchange=function(){F.tIn=false;tUpdate()};
$('#t-out').addEventListener('input',function(){F.tIn=!!F.editT;tUpdate()});
$('#t-in').addEventListener('input',function(){F.tIn=true});
$('#a-m').onchange=aUpdate;$('#a-real').addEventListener('input',aUpdate);
$('#g-date').value=dateDefault(null);
render();
if(tab==='lancar'&&F.mode==='g'){try{$('#g-amt').focus({preventScroll:true})}catch(e){}}
})();
