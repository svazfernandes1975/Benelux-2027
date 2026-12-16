
/* cards do dia: rota/distância, fronteiras e pedágios, prazos das pendências */
(function(){
var DEST={"03/10": ["Brussels Airport, Belgium", "aeroporto de Bruxelas", 50.901, 4.4844], "04/10": ["Luxembourg Gare Centrale", "estação de Luxemburgo", 49.5997, 6.1342], "05/10": ["Place de la Constitution, Luxembourg", "Place de la Constitution", 49.6081, 6.1281], "06/10": ["Echternach, Luxembourg", "Echternach", 49.8115, 6.4203], "07/10": ["Brugge railway station, Belgium", "estação de Bruges", 51.1972, 3.217], "08/10": ["Markt, Bruges, Belgium", "Markt de Bruges", 51.2085, 3.2249], "09/10": ["Atomium, Brussels, Belgium", "Atomium", 50.8949, 4.3415], "10/10": ["Antwerpen-Centraal, Belgium", "Antuérpia", 51.2172, 4.4211], "11/10": ["Gent-Sint-Pieters, Belgium", "Gent-Sint-Pieters", 51.0357, 3.7106], "12/10": ["Brussels Airport, Belgium", "aeroporto de Bruxelas", 50.901, 4.4844]};
var FR={"03/10": ["Sem fronteira: a chegada é em Bruxelas, entrada no espaço Schengen na imigração do aeroporto. Leve o passaporte.", "Trem do aeroporto até Bruxelas-Central: cerca de 18 min, trens frequentes. Confirme preço e horário no app da SNCB."], "04/10": ["Bélgica → Luxemburgo: Schengen, sem controle fixo. Leve o passaporte mesmo assim.", "Trem Bruxelas → Luxemburgo, direto, cerca de 3h06 a 3h20. Bilhete internacional pago (SNCB ou CFL).", "Em Luxemburgo, trens, ônibus e bondes nacionais são gratuitos."], "05/10": ["Sem fronteira.", "Dia na capital: bonde, funicular e elevadores gratuitos. Se for a Vianden (opcional): trem até Ettelbruck e ônibus 570, tudo gratuito, de 1h a 1h30 por trecho."], "06/10": ["Sem fronteira.", "Ônibus 110 (ou 111) de Luxemburgo a Echternach, cerca de 1 h, a cada 30 min. Gratuito."], "07/10": ["Luxemburgo → Bélgica: Schengen, sem controle fixo.", "Trem direto Luxemburgo → Bruxelas e depois trem a Bruges (cerca de 1 h). Confirme a baldeação no app da SNCB."], "08/10": ["Sem deslocamento de longa distância hoje.", "Bruges se faz a pé."], "09/10": ["Sem fronteira.", "Bruges → Bruxelas de trem direto, cerca de 1 h (confirmar). Deixe as malas no hotel; o Atomium fica no Heysel, vá de metrô."], "10/10": ["Sem fronteira.", "Bruxelas → Antuérpia de trem direto, 35 a 47 min. Aos domingos a SNCB tinha 30% de desconto em 2026; confirme."], "11/10": ["Sem fronteira.", "Bruxelas → Gante de trem direto, 28 a 35 min, sem malas. De Gent-Sint-Pieters ao centro, bonde ou a pé."], "12/10": ["Sem fronteira; a saída do espaço Schengen é na imigração do aeroporto de Bruxelas.", "Trem Bruxelas-Central → aeroporto, cerca de 18 min. Chegue ao aeroporto por volta das 10h para o voo das 13h10.", "Se tiver compras com Tax Free, valide o formulário na alfândega do aeroporto antes de despachar a mala (veja Compras e Tax Free)."]};
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}
function km(a,b,c,d){var R=6371,r=Math.PI/180,x=(c-a)*r,y=(d-b)*r,h=Math.sin(x/2)*Math.sin(x/2)+Math.cos(a*r)*Math.cos(c*r)*Math.sin(y/2)*Math.sin(y/2);return 2*R*Math.asin(Math.sqrt(h))}
function route(x){var d=DEST[x.d];if(!d)return '';var q=encodeURIComponent(d[0]);
 return '<div class="hxc"><h2>📍 Rota de hoje</h2><p>Destino: <b>'+esc(d[1])+'</b>'+(x.km?' · ≈ '+x.km+' km'+(x.h?' · '+x.h:''):'')+'</p>'+
 '<div class="hxb"><a href="https://www.google.com/maps/dir/?api=1&destination='+q+'&travelmode=transit" target="_blank" rel="noopener">Abrir no Google Maps</a><button type="button" id="hc-here">📏 Estou aqui</button></div><p class="hxl" id="hc-out" role="status"></p></div>'}
function border(x){var f=FR[x.d];if(!f)return '<div class="hxc hxf"><h2>🚆 Trens e deslocamento</h2><p>Sem deslocamento de longa distância hoje. Para regras gerais, veja <a href="transporte.html">Transporte público</a>.</p></div>';
 return '<div class="hxc hxf"><h2>🚆 Trens e deslocamento</h2><ul>'+f.map(function(t){return '<li>'+t+'</li>'}).join('')+'</ul><p class="hxl">Mais em <a href="transporte.html">Transporte público</a> e <a href="sos.html">SOS</a>.</p></div>'}
/* pendências com prazo vencido ou no mês */
var pend=null;
function loadPend(){
 if(pend)return Promise.resolve(pend);
 var done={},cfg=null;try{done=JSON.parse(localStorage.getItem('benelux2027-todo')||'{}')||{}}catch(e){}
 try{cfg=JSON.parse(localStorage.getItem('benelux2027-todocfg')||'null')}catch(e){}
 if(cfg&&cfg.items)return Promise.resolve(pend={items:cfg.items,done:done});
 return fetch('pendencias.html').then(function(r){return r.text()}).then(function(t){var m=t.match(/var DEF=(\[.*?\]);\n/);if(!m)throw 0;return pend={items:JSON.parse(m[1]),done:done}}).catch(function(){return pend={items:[],done:done}})}
function nk(x){return String(x).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
function strip(t){return String(t).replace(/\[([^\]]+)\]\([^)]*\)/g,'$1')}
function pendCard(){
 return loadPend().then(function(p){var n=new Date(),cur=n.getFullYear()*12+n.getMonth(),out=[];
  p.items.forEach(function(i){if(p.done[i.id]||!i.m)return;var a=i.m.split('-'),t=+a[0]*12+(+a[1]-1);if(t<=cur+1)out.push({t:t,i:i})});
  if(!out.length)return '';out.sort(function(a,b){var x=a.i.d||(a.i.m+'-99'),y=b.i.d||(b.i.m+'-99');return x<y?-1:x>y?1:0});var td=n.getFullYear()+'-'+('0'+(n.getMonth()+1)).slice(-2)+'-'+('0'+n.getDate()).slice(-2),CT={hoteis:'Hotéis',ingressos:'Ingressos',carro:'Carro',voos:'Voos',docs:'Documentos',dinheiro:'Dinheiro',restaurantes:'Restaurantes',preparo:'Preparo'};
  var MN=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
  return '<div class="hxc hxw"><h2>⏰ Pendências com prazo</h2><ul>'+out.slice(0,5).map(function(o){var a=o.i.m.split('-'),late=o.i.d?o.i.d<td:o.t<cur,lbl=o.i.d?o.i.d.split('-').reverse().join('/'):MN[+a[1]-1]+'/'+a[0];var s=strip(o.i.t);if(s.length>130)s=s.slice(0,127)+'…';return '<li><span class="'+(late?'hxlate':'')+'">'+lbl+(late?' · atrasada':'')+'</span> · '+(CT[o.i.c]&&nk(s).indexOf(nk(CT[o.i.c]).slice(0,4))!==0?'<b>'+CT[o.i.c]+':</b> ':'')+esc(s)+'</li>'}).join('')+'</ul>'+(out.length>5?'<p class="hxl">+ '+(out.length-5)+' outras</p>':'')+'<p><a href="pendencias.html">Abrir as pendências</a></p></div>'}).catch(function(){return ''})}

function GXok(){return window.GX&&GX.S&&GX.S()}
function f2(v,c){return GXok()?GX.money(v,c):v.toFixed(2)}

function perto(){return '<div class="hxc" id="hx-near"><h2>📍 Check-in por perto</h2><p id="hx-near-o" class="hxl">Veja se você está perto de um lugar do roteiro ainda sem check-in.</p><div class="hxb"><button type="button" id="hx-near-b">Verificar onde estou</button></div></div>'}
function nearChk(auto){var o=document.getElementById('hx-near-o'),bx=document.querySelector('#hx-near .hxb');if(!o||!navigator.geolocation||!window.LUGARES)return;o.textContent='Localizando…';
 navigator.geolocation.getCurrentPosition(function(p){var la=p.coords.latitude,lo=p.coords.longitude,td=new Date(),ds=td.getFullYear()+'-'+('0'+(td.getMonth()+1)).slice(-2)+'-'+('0'+td.getDate()).slice(-2),
  done=window.CK?CK.list().filter(function(c){return c.date===ds}).map(function(c){return String(c.name).toLowerCase()}):[];
  var l=LUGARES.near(la,lo).filter(function(x){return done.indexOf(x.name.toLowerCase())<0});
  if(!l.length){o.textContent=auto?'Nenhum lugar do roteiro sem check-in por aqui.':'Nenhum lugar do roteiro por perto (ou já com check-in hoje).';return}
  var x=l[0];o.innerHTML='Você está perto de <b>'+esc(x.name)+'</b> (≈ '+x.d+' m). Fazer check-in?';
  bx.innerHTML='<a href="diario.html?novo=1&nome='+encodeURIComponent(x.name)+'&cidade='+encodeURIComponent(x.city)+'">Fazer check-in</a>'},
  function(e){o.textContent=e&&e.code===1?'Permissão de localização negada.':'Não consegui obter a localização.'},{enableHighAccuracy:false,timeout:9000,maximumAge:60000})}
function conv(){return '<div class="hxc"><h2>💱 Conversor e contas</h2><div class="hxr"><input id="cv-a" inputmode="decimal" placeholder="Valor" aria-label="Valor"><select id="cv-c" aria-label="Moeda"><option>EUR</option><option>BRL</option><option>USD</option></select></div><p id="cv-o" class="hxl"></p>'+
 '<details class="hxd"><summary>Dividir a conta com gorjeta</summary><div class="hxr"><input id="sp-t" inputmode="decimal" placeholder="Total"><input id="sp-p" inputmode="numeric" placeholder="Pessoas" value="2"><input id="sp-g" inputmode="decimal" placeholder="Gorjeta %" value="10"></div><p id="sp-o" class="hxl"></p></details>'+
 '<details class="hxd"><summary>Calcular o troco</summary><div class="hxr"><input id="tr-p" inputmode="decimal" placeholder="Preço"><input id="tr-d" inputmode="decimal" placeholder="Você deu"></div><p id="tr-o" class="hxl"></p></details></div>'}
function nn(id){var v=parseFloat(String((document.getElementById(id)||{}).value||'').replace(',','.'));return isFinite(v)?v:NaN}
function wireConv(){var S=GXok();if(!S)return;var r=S.rates||{eurBrl:6,usdBrl:5.3};
 function inEur(a,c){return c==='EUR'?a:c==='BRL'?a/r.eurBrl:a*r.usdBrl/r.eurBrl}
 function upd(){var a=nn('cv-a'),c=document.getElementById('cv-c').value,o=document.getElementById('cv-o');if(isNaN(a)){o.textContent='Cotação usada: 1 € = R$ '+r.eurBrl+' · 1 US$ = R$ '+r.usdBrl+' (a mesma dos Gastos).';return}
  var e=inEur(a,c),parts=[];if(c!=='EUR')parts.push(f2(e,'EUR'));if(c!=='BRL')parts.push(f2(e*r.eurBrl,'BRL'));if(c!=='USD')parts.push(f2(e*r.eurBrl/r.usdBrl,'USD'));o.textContent='= '+parts.join(' · ')}
 function sp(){var t=nn('sp-t'),p=Math.max(1,Math.round(nn('sp-p'))||1),g=nn('sp-g')||0,o=document.getElementById('sp-o');if(isNaN(t)){o.textContent='';return}
  var tot=t*(1+g/100);o.textContent='Total com gorjeta: '+tot.toFixed(2).replace('.',',')+' · por pessoa: '+(tot/p).toFixed(2).replace('.',',')}
 function tr(){var p=nn('tr-p'),d=nn('tr-d'),o=document.getElementById('tr-o');if(isNaN(p)||isNaN(d)){o.textContent='';return}o.textContent=d>=p?'Troco: '+(d-p).toFixed(2).replace('.',','):'Faltam '+(p-d).toFixed(2).replace('.',',')}
 ['cv-a','cv-c'].forEach(function(i){document.getElementById(i).oninput=upd;document.getElementById(i).onchange=upd});
 ['sp-t','sp-p','sp-g'].forEach(function(i){document.getElementById(i).oninput=sp});['tr-p','tr-d'].forEach(function(i){document.getElementById(i).oninput=tr});upd()}
function daySum(x){if(!GXok()||!window.CK)return '';var dd=x.d.split('/'),date='2027-'+dd[1]+'-'+dd[0];
 var cks=CK.list().filter(function(c){return c.date===date}),i=GX.dayInfo(date);if(!cks.length&&!i.n)return '';
 var rs=cks.filter(function(c){return c.rating>0}),avg=rs.length?rs.reduce(function(a,c){return a+c.rating},0)/rs.length:0;
 var pct=i.plan>0?Math.round(i.spent/i.plan*100):0;
 return '<div class="hxc hxf"><h2>🌙 Resumo do dia</h2><ul><li><b>'+cks.length+'</b> '+(cks.length===1?'lugar visitado':'lugares visitados')+(cks.length?': '+cks.map(function(c){return esc(c.name)}).join(', '):'')+'</li>'+(avg?'<li>Nota média: <b>'+avg.toFixed(1).replace('.',',')+'</b> de 5</li>':'')+
 '<li>Gasto do dia: <b>'+f2(i.spent)+'</b>'+(i.plan>0?' de '+f2(i.plan)+' previstos ('+pct+'%)':'')+(i.plan>0&&i.spent>i.plan?' <span class="hxlate">acima do previsto</span>':'')+'</li></ul></div>'}
window.hjCards=function(x,idx){
 var box=document.getElementById('hj-cards');if(!box)return;var mine=idx;
 box.innerHTML=daySum(x)+(window.LUGARES?perto():'')+route(x)+border(x)+conv();try{wireConv()}catch(e){}
 var nb=document.getElementById('hx-near-b');if(nb){nb.onclick=function(){nearChk(false)};try{navigator.permissions&&navigator.permissions.query({name:'geolocation'}).then(function(r){if(r.state==='granted')nearChk(true)})}catch(e){}}
 var b=document.getElementById('hc-here');
 if(b)b.onclick=function(){var out=document.getElementById('hc-out'),d=DEST[x.d];
  if(!navigator.geolocation){out.textContent='Este aparelho não fornece localização.';return}
  out.textContent='Localizando…';
  navigator.geolocation.getCurrentPosition(function(p){var la=p.coords.latitude,lo=p.coords.longitude,k=km(la,lo,d[2],d[3]);
   out.textContent='Você está em '+la.toFixed(5)+', '+lo.toFixed(5)+' · ≈ '+(k<1?Math.round(k*1000)+' m':(k<10?k.toFixed(1):Math.round(k))+' km')+' em linha reta até '+d[1]+'.'},
   function(e){out.textContent=e&&e.code===1?'Permissão de localização negada.':'Não consegui obter a localização.'},{enableHighAccuracy:false,timeout:9000,maximumAge:60000})};
 pendCard().then(function(h){if(h&&mine===idx)box.insertAdjacentHTML('afterbegin',h)})};
})();


(function(){
var D=window.DIAS;if(!D)return;var L=D.list,BY=D.by,idx=0,mode='prev',today=-1;
var q=(location.search.match(/[?&]dia=(\d\d)[\/-](\d\d)/)||[]);
function pick(){if(q.length&&BY[q[1]+'/'+q[2]]){idx=BY[q[1]+'/'+q[2]].n-1;mode='ask';return}
 var n=new Date(),c=new Date(n.getFullYear(),n.getMonth(),n.getDate()).getTime(),t=new Date(2027,9,3).getTime(),e=new Date(2027,9,12).getTime();
 if(c>=t&&c<=e){idx=Math.round((c-t)/864e5);mode='today';today=idx}else if(c>e){idx=L.length-1;mode='past'}else{idx=0;mode='prev'}}
pick();
var cache={};
function load(cid){if(cache[cid])return cache[cid];return cache[cid]=fetch(cid+'.html',{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(t){return new DOMParser().parseFromString(t,'text/html')})}
function sec(doc,id){var e=doc.getElementById(id);return e}
function inner(e){var c=e.cloneNode(true);var h=c.querySelector('.day-h');if(h)h.remove();return c.innerHTML}
function fold(root){[].forEach.call(root.querySelectorAll('dl.x'),function(dl){var d=document.createElement('details');d.className='hj-x';d.innerHTML='<summary>Detalhes</summary>';dl.parentNode.insertBefore(d,dl);d.appendChild(dl)})}
function draw(){var x=L[idx];
 document.getElementById('hj-sub').textContent=idx===today?'Hoje na viagem':(mode==='prev'?'Prévia · o primeiro dia':mode==='past'?'Último dia da viagem':'Dia '+x.n+' de '+L.length);
 document.getElementById('hj-t').textContent=x.w+' '+x.d+' · '+x.loc;
 document.getElementById('hj-c').href=x.cid+'.html#d-'+x.d.replace('/','-');
 document.getElementById('hj-p').disabled=idx===0;document.getElementById('hj-n').disabled=idx===L.length-1;
 var note='';if(mode==='prev')note='A viagem começa em 03/10. Esta é a prévia do primeiro dia; no dia certo a página abre sozinha no dia corrente.';else if(mode==='past')note='A viagem terminou. Mostrando o último dia.';else if(mode==='ask'&&idx!==today)note='Você está vendo outro dia. <a href="hoje.html">Voltar para hoje</a>';
 document.getElementById('hj-note').innerHTML=note?'<div class="hj-note">'+note+'</div>':'';
 document.getElementById('hj-panel').innerHTML=D.panel(x,{big:true});if(window.hjCards)hjCards(x,idx);
 var body=document.getElementById('hj-body'),ex=document.getElementById('hj-extra');body.innerHTML='<p class="prose">Carregando o roteiro do dia…</p>';ex.innerHTML='';
 var mine=idx;
 var pages=x.d==='07/10'?['luxemburgo','bruges']:x.d==='09/10'?['bruges','bruxelas']:x.d==='11/10'?['gante','bruxelas']:[x.cid];Promise.all(pages.map(load)).then(function(docs){if(mine!==idx)return;var doc=docs[docs.length-1];
  var html='',found=false;
  docs.forEach(function(dc,di){[].forEach.call(dc.querySelectorAll('section.day'),function(s){var sp=s.querySelector(':scope > .day-h .date');if(sp&&sp.textContent.indexOf(x.d)>-1){found=true;var c=s.cloneNode(true);[].forEach.call(c.querySelectorAll(':scope > .dia'),function(e){e.remove()});html+='<section class="day">'+c.innerHTML+'</section>'}})});
  if(!found)throw 0;
  body.innerHTML=html;fold(body);
  var more='';
  [['seguranca','Dicas: cuidados e segurança']].forEach(function(p){var e=sec(doc,p[0]);if(e)more+='<details class="hj-d"><summary>'+p[1]+'</summary><div>'+inner(e)+'</div></details>'});
  if(more)ex.innerHTML='<div class="hj-sec"><h2>Mais para hoje</h2>'+more+'</div>';
 }).catch(function(){body.innerHTML='<p class="prose">Não consegui carregar o roteiro agora (sem internet?). Abra a <a href="'+x.cid+'.html#d-'+x.d.replace('/','-')+'">página da cidade</a>.</p>'})}
document.getElementById('hj-p').onclick=function(){if(idx>0){idx--;mode='ask';draw()}};
document.getElementById('hj-n').onclick=function(){if(idx<L.length-1){idx++;mode='ask';draw()}};
draw();
})();
