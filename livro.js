
(function(){
var T0='2027-10-02',T1='2027-10-12',WK='benelux2027-wiki-v1';
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function eur(v){return new Intl.NumberFormat('pt-BR',{style:'currency',currency:'EUR'}).format(v||0)}
function brl(v){return new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(v||0)}
function n1(v){return (Math.round(v*10)/10).toLocaleString('pt-BR')}
function dl(d){var p=d.split('-'),x=new Date(Date.UTC(+p[0],+p[1]-1,+p[2]));return new Intl.DateTimeFormat('pt-BR',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(x)}
function wd(d){var p=d.split('-'),x=new Date(Date.UTC(+p[0],+p[1]-1,+p[2]));return new Intl.DateTimeFormat('pt-BR',{weekday:'long',timeZone:'UTC'}).format(x)}
function stars(n){var s='',f=Math.floor(n||0);for(var i=0;i<f;i++)s+='★';if((n||0)-f>=.5)s+='½';return s}
function hm(ts){return String(ts).slice(11,16).replace(':','h')}
function where(c){var a=c.city,b=c.country;if(!a&&!b&&c.addr){var p=c.addr.split(',').map(function(x){return x.trim()}).filter(Boolean);if(p.length>=2){b=p[p.length-1];a=p[p.length-2]}}return {city:a||'',country:b||'',txt:[a,b].filter(Boolean).join(', ')}}
function hav(a,b,c,d){var R=6371,r=Math.PI/180,x=(c-a)*r,y=(d-b)*r,h=Math.sin(x/2)*Math.sin(x/2)+Math.cos(a*r)*Math.cos(c*r)*Math.sin(y/2)*Math.sin(y/2);return 2*R*Math.asin(Math.sqrt(h))}
function dist(k){return k<1?Math.round(k*1000)+' m':n1(k)+' km'}
function ms(ts){var t=new Date(String(ts).replace(' ','T')+(String(ts).length<=16?':00':'')).getTime();return isNaN(t)?0:t}
function dur(min){if(min<1)return 'menos de 1 min';var h=Math.floor(min/60),m=Math.round(min%60);return h?h+'h'+(m?(m<10?'0':'')+m:''):m+' min'}
function label(r){return r>=4.5?'imperdível':r>=3.5?'muito bom':r>=2.5?'bom':r>=1.5?'regular':'fraco'}
function ord(n){return n+'º'}
function gastos(){var S=null;try{S=JSON.parse(localStorage.getItem('benelux2027-gastos-v1')||'null')}catch(e){}return S&&S.entries?S:{entries:[],cats:[]}}

/* curiosidades da Wikipédia (por proximidade), guardadas no aparelho para o livro abrir offline */
var wiki={};try{wiki=JSON.parse(localStorage.getItem(WK)||'{}')||{}}catch(e){}
function saveWiki(){try{localStorage.setItem(WK,JSON.stringify(wiki))}catch(e){}}
function jget(u){return fetch(u).then(function(r){if(!r.ok)throw new Error('http');return r.json()})}
function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim()}
function similar(a,b){a=norm(a);b=norm(b);if(!a||!b)return false;if(a.indexOf(b)>-1||b.indexOf(a)>-1)return true;var A=a.split(' ').filter(function(w){return w.length>3}),B=b.split(' ');return A.some(function(w){return B.indexOf(w)>-1})}
function cut(t,n){t=String(t||'').replace(/\s+/g,' ').trim();if(t.length<=n)return t;var s=t.slice(0,n),i=Math.max(s.lastIndexOf('. '),s.lastIndexOf('! '));return i>120?s.slice(0,i+1):s.replace(/\s+\S*$/,'')+'…'}
function fetchWiki(c,lang){
 var base='https://'+lang+'.wikipedia.org/w/api.php?format=json&origin=*&';
 return jget(base+'action=query&list=geosearch&gscoord='+c.lat+'%7C'+c.lon+'&gsradius=300&gslimit=8').then(function(j){
  var l=(j.query&&j.query.geosearch)||[];if(!l.length)return null;
  var pick=l.filter(function(x){return similar(x.title,c.name)})[0]||l[0];if(!similar(pick.title,c.name)&&(pick.dist||0)>120)return null;
  return jget(base+'action=query&prop=extracts%7Cinfo&exintro=1&explaintext=1&exsentences=4&inprop=url&pageids='+pick.pageid).then(function(e){
   var pg=e.query&&e.query.pages&&e.query.pages[pick.pageid];if(!pg||!pg.extract)return null;
   return {t:pg.title,x:cut(pg.extract,520),u:pg.fullurl||'',l:lang,d:Math.round(pick.dist||0),m:similar(pick.title,c.name)?1:0}})})}
var queue=[],busy=false;
function pump(){if(busy||!queue.length)return;busy=true;var c=queue.shift();
 fetchWiki(c,'pt').then(function(r){return r||fetchWiki(c,'en')}).then(function(r){wiki[c.id]=r||{none:1,ts:Date.now()};saveWiki();paintWiki(c.id)},function(){/* sem internet: tenta de novo na próxima vez */}).then(function(){busy=false;pump()})}
function wikiHtml(id){var w=wiki[id];if(!w||w.none)return '';
 return '<div class="wk"><b>Você sabia?</b> '+esc(w.x)+'<div class="src">Perto dali, na Wikipédia'+(w.l==='en'?' (em inglês)':'')+': <a href="'+esc(w.u)+'" target="_blank" rel="noopener">'+esc(w.t)+'</a>'+(w.m?'':' · artigo mais próximo, pode não ser o mesmo lugar')+' · texto sob CC BY-SA</div></div>'}
function paintWiki(id){var el=document.querySelector('[data-wk="'+id+'"]');if(el)el.innerHTML=wikiHtml(id)}

/* mapa da capa: a rota real dos check-ins, desenhada sozinha */
function routeSvg(cks){var P=cks.filter(function(c){return c.lat!=null&&c.lon!=null});
 var W=800,H=380,pad=54;if(!P.length)return '';
 var _la=P.map(function(c){return c.lat}),_lo=P.map(function(c){return c.lon}),_k=Math.cos((Math.min.apply(null,_la)+Math.max.apply(null,_la))/2*Math.PI/180),_sw=Math.max((Math.max.apply(null,_lo)-Math.min.apply(null,_lo))*_k,.02),_sh=Math.max(Math.max.apply(null,_la)-Math.min.apply(null,_la),.02);H=Math.round(Math.min(620,Math.max(300,(W-2*pad)*_sh/_sw+2*pad)));if(P.length===1)H=300;
 var la=P.map(function(c){return c.lat}),lo=P.map(function(c){return c.lon}),mid=(Math.min.apply(null,la)+Math.max.apply(null,la))/2,k=Math.cos(mid*Math.PI/180);
 var x0=Math.min.apply(null,lo)*k,x1=Math.max.apply(null,lo)*k,y0=Math.min.apply(null,la),y1=Math.max.apply(null,la);
 var sw=Math.max(x1-x0,.02),sh=Math.max(y1-y0,.02),sc=Math.min((W-2*pad)/sw,(H-2*pad)/sh),ox=(W-sw*sc)/2,oy=(H-sh*sc)/2;
 var xy=P.map(function(c){return [ox+(c.lon*k-x0)*sc,H-(oy+(c.lat-y0)*sc)]});
 if(P.length===1)xy=[[W/2,H/2]];
 var g='';for(var i=1;i<8;i++)g+='<path class="grat" d="M'+(W/8*i)+' 0V'+H+'"/>';for(var j=1;j<4;j++)g+='<path class="grat" d="M0 '+(H/4*j)+'H'+W+'"/>';
 var d='',d0='';
 if(xy.length>1){d='M'+xy[0][0].toFixed(1)+' '+xy[0][1].toFixed(1);
  for(var n=0;n<xy.length-1;n++){var p0=xy[Math.max(0,n-1)],p1=xy[n],p2=xy[n+1],p3=xy[Math.min(xy.length-1,n+2)];
   d+='C'+(p1[0]+(p2[0]-p0[0])/6).toFixed(1)+' '+(p1[1]+(p2[1]-p0[1])/6).toFixed(1)+' '+(p2[0]-(p3[0]-p1[0])/6).toFixed(1)+' '+(p2[1]-(p3[1]-p1[1])/6).toFixed(1)+' '+p2[0].toFixed(1)+' '+p2[1].toFixed(1)}}
 var dots='',labs='',seen=[],cities={},LB=[];
 P.forEach(function(c,i){var q=xy[i],last=i===P.length-1;
  dots+='<circle class="pt'+(last?' last':'')+'" cx="'+q[0].toFixed(1)+'" cy="'+q[1].toFixed(1)+'" r="'+(last?11:8)+'" style="animation-delay:'+(.4+3.4*(i/Math.max(1,P.length-1))).toFixed(2)+'s"/>';
  var w=where(c).city;if(w&&!cities[w]){var near=seen.some(function(s){return Math.abs(s[0]-q[0])<150&&Math.abs(s[1]-q[1])<34});
   if(!near){cities[w]=1;seen.push(q);var right=q[0]<W-200;LB.push({x:q[0]+(right?12:-12),y:q[1]-10,t:w,a:right?'left':'right'});labs+='<text x="'+(q[0]+(right?12:-12)).toFixed(1)+'" y="'+(q[1]-10).toFixed(1)+'" text-anchor="'+(right?'start':'end')+'">'+esc(w)+'</text>'}}});
 if(P.length===1)dots+='<circle class="pulse" cx="'+xy[0][0].toFixed(1)+'" cy="'+xy[0][1].toFixed(1)+'" r="14"/>';
window.__rt={W:W,H:H,d:d,pts:xy,labs:LB};
 return '<svg class="cv-map" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Mapa da rota percorrida">'+g+(d?'<path class="rt0" d="'+d+'"/><path class="rt" pathLength="1" d="'+d+'"/>':'')+dots+labs+'</svg>'}
var PAL=['#2FB5C4','#E2552F','#E9B44C','#7C8CF0','#5BC48A','#C96FB5','#9AA9B3','#F08C79'];
function render(){
 var el=document.getElementById('lv'),S=gastos(),cn={};(S.cats||[]).forEach(function(c){cn[c.id]=c.name});
 var cks=(window.CK?CK.list():[]).slice().sort(function(a,b){return String(a.ts)<String(b.ts)?-1:1});
 var gs=S.entries.filter(function(e){return e.t==='g'&&e.date>=T0&&e.date<=T1});
 var days={};
 cks.forEach(function(c){(days[c.date]=days[c.date]||{ck:[],g:[]}).ck.push(c)});
 gs.forEach(function(e){(days[e.date]=days[e.date]||{ck:[],g:[]}).g.push(e)});
 var ks=Object.keys(days).sort();
 var cover0='<header class="cv"><p class="cv-who">Sérgio e Andréa</p><h1>Bélgica e Luxemburgo<em>2027</em></h1><p class="cv-dt">2 a 12 de outubro de 2027 · uma viagem de trem pela Bélgica e por Luxemburgo</p>';
 if(!ks.length){el.innerHTML='<div class="lvx">'+cover0+'<div style="height:40px"></div></header><div class="bdy"><div class="empty"><b>Ainda não há nada para mostrar.</b><p>Faça check-ins e lance gastos durante a viagem. O livro se monta sozinho com o que estiver neste aparelho: a rota no mapa, um capítulo para cada dia, o texto de cada lugar, a sua nota, curiosidades e os números da viagem.</p></div></div></div>';return}
 /* ---- estatísticas gerais ---- */
 var rated=cks.filter(function(c){return c.rating>0}),avg=rated.length?rated.reduce(function(a,c){return a+c.rating},0)/rated.length:0;
 var order={};cks.forEach(function(c,i){order[c.id]=i});
 var rank=rated.slice().sort(function(a,b){return b.rating-a.rating||(ms(a.ts)-ms(b.ts))}),rk={};rank.forEach(function(c,i){rk[c.id]=i+1});
 var cities={},countries={},kinds={},totalKm=0,legs=[];
 cks.forEach(function(c,i){var w=where(c);if(w.city)cities[w.city]=(cities[w.city]||0)+1;if(w.country)countries[w.country]=(countries[w.country]||0)+1;if(c.kind)kinds[c.kind]=(kinds[c.kind]||0)+1;
  if(i>0&&c.lat!=null&&cks[i-1].lat!=null){var k=hav(cks[i-1].lat,cks[i-1].lon,c.lat,c.lon);if(k<1500){totalKm+=k;legs.push(k)}}});
 function phs(c){return (c.photos&&c.photos.length)?c.photos:(c.photo?[c.photo]:[])}
 var photos=cks.reduce(function(a,c){return a+phs(c).length},0),tE=0,tB=0;gs.forEach(function(e){tE+=e.eur||0;tB+=(e.brl!=null?e.brl:0)});
 var tk=[[ks.length,ks.length>1?'dias registrados':'dia registrado']];
 if(cks.length)tk.push([cks.length,cks.length>1?'lugares':'lugar']);
 if(Object.keys(cities).length)tk.push([Object.keys(cities).length,Object.keys(cities).length>1?'cidades':'cidade']);
 if(Object.keys(countries).length)tk.push([Object.keys(countries).length,Object.keys(countries).length>1?'países':'país']);
 if(totalKm>=1)tk.push([Math.round(totalKm)+' km','entre os lugares']);
 if(photos)tk.push([photos,photos>1?'fotos':'foto']);
 if(gs.length)tk.push([eur(tE),'gastos na viagem']);
 var h='<div class="lvx">'+cover0+routeSvg(cks)+'<div style="height:44px"></div></header><div class="tk" style="grid-template-columns:repeat('+(tk.length<=4?tk.length:3)+',1fr)">'+tk.map(function(x,i){var cols=tk.length<=4?tk.length:3,last=i===tk.length-1&&tk.length%cols!==0;return '<div'+(last?' style="grid-column:span '+(cols-(tk.length%cols)+1)+'"':'')+'><b>'+esc(x[0])+'</b><span>'+esc(x[1])+'</span></div>'}).join('')+'</div><div class="bdy">';
 /* ---- prólogo ---- */
 if(cks.length){var ctr=Object.keys(countries);
  h+='<section class="pro"><h2>Prólogo</h2><p>Esta é a história de uma viagem de trem pela Bélgica e por Luxemburgo, de 2 a 12 de outubro de 2027. '+
   'Foram <b>'+cks.length+' lugar'+(cks.length>1?'es':'')+'</b> registrado'+(cks.length>1?'s':'')+' em <b>'+ks.length+' dia'+(ks.length>1?'s':'')+'</b>'+(ctr.length?', passando por '+ctr.length+' país'+(ctr.length>1?'es':'')+' ('+ctr.map(esc).join(', ')+')':'')+'.'+
   (rated.length?' A nota média dos lugares foi <b>'+n1(avg)+'</b> de 5.':'')+
   (rank.length?' O favorito foi <b>'+esc(rank[0].name)+'</b>'+(rank[0].rating?' <span class="star">'+stars(rank[0].rating)+'</span>':'')+'.':'')+'</p></section>'}
 ks.forEach(function(d,di){var o=days[d],pl=window.DIAS&&DIAS.by?DIAS.by[d.slice(8)+'/'+d.slice(5,7)]:null;
  var dk=0,dr=o.ck.filter(function(c){return c.rating>0});for(var i=1;i<o.ck.length;i++){var a=o.ck[i-1],b=o.ck[i];if(a.lat!=null&&b.lat!=null){var k=hav(a.lat,a.lon,b.lat,b.lon);if(k<1500)dk+=k}}
  var dav=dr.length?dr.reduce(function(x,c){return x+c.rating},0)/dr.length:0;
  var dc={};o.ck.forEach(function(c){var w=where(c);if(w.city)dc[w.city]=1});var dcs=Object.keys(dc).join(' · ');
  var dp=d.split('-'),mon=new Intl.DateTimeFormat('pt-BR',{month:'long',timeZone:'UTC'}).format(new Date(Date.UTC(+dp[0],+dp[1]-1,+dp[2])));
  h+='<section class="ch"><div class="ch-h"><div class="ch-n" aria-hidden="true">'+(+dp[2])+'</div><div class="ch-t"><b>'+esc(wd(d))+'</b><span>'+esc(mon)+' de '+dp[0]+(dcs?' · '+esc(dcs):'')+'</span><span>Capítulo '+(di+1)+(pl?' · dia '+pl.n+' de '+DIAS.list.length+' da viagem':'')+'</span></div></div>'+(pl?'<p class="ch-plan">No roteiro: '+esc(pl.loc)+'</p>':'');
  if(o.ck.length){h+='<p class="ch-in">'+(o.ck.length===1?'Um lugar registrado':'<b>'+o.ck.length+' lugares</b> registrados')+(dk>=0.5?', com cerca de '+dist(dk)+' entre eles':'')+(dav?'. Nota média do dia: <b>'+n1(dav)+'</b>':'')+(o.ck.length>1&&o.ck[0].ts&&o.ck[o.ck.length-1].ts?'. Do primeiro ao último check-in, '+dur((ms(o.ck[o.ck.length-1].ts)-ms(o.ck[0].ts))/60000):'')+'.</p><div class="tl">'}
  o.ck.forEach(function(c,ci){var w=where(c),i=order[c.id],pp=phs(c);
   var p=[];p.push('Às <b>'+hm(c.ts)+'</b> de '+esc(wd(d))+', '+(w.txt?'em '+esc(w.txt)+', ':'')+'o check-in foi em <b>'+esc(c.name)+'</b>, o '+ord(i+1)+' lugar da viagem'+(c.kind?' ('+esc(String(c.kind).toLowerCase())+')':'')+'.');
   if(c.rating>0){var q='Sua nota foi <b>'+stars(c.rating)+'</b> ('+n1(c.rating)+'): '+label(c.rating);
    if(rated.length>2){var df=c.rating-avg;q+=', '+(Math.abs(df)<.3?'na média das suas notas ('+n1(avg)+')':df>0?'acima da média das suas notas ('+n1(avg)+')':'abaixo da média das suas notas ('+n1(avg)+')');
     q+='; é o '+ord(rk[c.id])+' mais bem avaliado de '+rated.length}
    p.push(q+'.')}
   var leg='';
   if(i>0){var pv=cks[i-1],t=(ms(c.ts)-ms(pv.ts))/60000,same=pv.date===c.date;
    if(c.lat!=null&&pv.lat!=null){var k=hav(pv.lat,pv.lon,c.lat,c.lon);if(k<1500&&t>0&&t<1440){if(same)leg='<div class="leg">'+dist(k)+' desde '+esc(pv.name)+' · '+dur(t)+' depois</div>';else p.push('Desde o lugar anterior ('+esc(pv.name)+'): '+dist(k)+' e '+dur(t)+' depois.')}}
    else if(t>0&&t<1440)p.push('Foram '+dur(t)+' desde o check-in anterior.')}
   if(ci>0&&leg)h+=leg;
   var meta=[c.kind,w.txt].filter(Boolean).map(esc).join(' · ');
   h+='<article class="st-c"><div class="st-t">'+esc(hm(c.ts))+'</div><div class="card">'+
    (pp.length?'<div class="ph"><img src="'+pp[0]+'" alt="'+esc(c.name)+'" loading="lazy">'+(c.rating?'<span class="star">'+stars(c.rating)+'</span>':'')+'<div class="ov"><h3>'+esc(c.name)+'</h3>'+(meta?'<span>'+meta+'</span>':'')+'</div></div><div class="cb">':'<div class="cb np"><h3>'+esc(c.name)+(c.rating?' <span class="star">'+stars(c.rating)+'</span>':'')+'</h3>'+(meta?'<p class="mt">'+meta+'</p>':''))+
    '<p class="tx">'+p.join(' ')+'</p>'+(c.note?'<blockquote class="q" style="margin-inline:0">'+esc(c.note)+'</blockquote>':'')+
    (pp.length>1?'<div class="strip">'+pp.slice(1).map(function(u){return '<img src="'+u+'" alt="'+esc(c.name)+'" loading="lazy">'}).join('')+'</div>':'')+
    (c.lat!=null?'<div data-wk="'+esc(c.id)+'">'+wikiHtml(c.id)+'</div><div class="co">'+c.lat.toFixed(5)+', '+c.lon.toFixed(5)+'</div>':'')+'</div></div></article>';
   if(c.lat!=null&&!wiki[c.id])queue.push(c)});
  if(o.ck.length)h+='</div>';
  if(o.g.length){var e1=0,by={};o.g.forEach(function(e){e1+=e.eur||0;var n=cn[e.cat]||'Outros';by[n]=(by[n]||0)+(e.eur||0)});
   h+='<p class="gt"><b>'+eur(e1)+'</b><span>gastos do dia · '+Object.keys(by).map(function(k){return esc(k)+' '+eur(by[k])}).join(' · ')+'</span></p>'}
  h+='</section>'});
 /* ---- a viagem em números ---- */
 if(cks.length){
  var top=rank.slice(0,3),dayCount={};cks.forEach(function(c){dayCount[c.date]=(dayCount[c.date]||0)+1});
  var bd=Object.keys(dayCount).sort(function(a,b){return dayCount[b]-dayCount[a]})[0];
  var dist5=[5,4,3,2,1].map(function(s){return {s:s,n:rated.filter(function(c){return Math.round(c.rating)===s}).length}});var mx=Math.max.apply(null,dist5.map(function(x){return x.n}).concat([1]));
  var kk=Object.keys(kinds).sort(function(a,b){return kinds[b]-kinds[a]}).slice(0,5);
  var cc=Object.keys(cities).sort(function(a,b){return cities[b]-cities[a]}).slice(0,5);
  var fx=[];
  if(bd)fx.push([dayCount[bd]+' lugares',esc(wd(bd))+', '+bd.slice(8)+'/'+bd.slice(5,7)+': o dia mais cheio']);
  if(totalKm>=1)fx.push([Math.round(totalKm)+' km','entre um check-in e o seguinte']);
  if(legs.length)fx.push([dist(Math.max.apply(null,legs)),'o maior salto entre dois lugares']);
  if(rated.length)fx.push([n1(avg)+' de 5','nota média dos lugares']);
  if(cc.length)fx.push([esc(cc[0]),'cidade com mais check-ins ('+cities[cc[0]]+')']);
  if(kk.length)fx.push([esc(kk[0]),'tipo de lugar mais visitado ('+kinds[kk[0]]+')']);
  h+='<section class="nm"><h2>A viagem em números</h2><div class="fx">'+fx.map(function(x){return '<div><b>'+x[0]+'</b><span>'+x[1]+'</span></div>'}).join('')+'</div>'+
   (top.length?'<h3>Os favoritos</h3><ol class="pod">'+top.map(function(c,i){return '<li><i>'+(i+1)+'</i><div><b>'+esc(c.name)+'</b> <span class="star">'+stars(c.rating)+'</span><br><small>'+esc(where(c).txt)+'</small></div></li>'}).join('')+'</ol>':'')+
   (rated.length?'<h3>Como você avaliou</h3><div class="bars">'+dist5.map(function(x){return '<div><span>'+x.s+' ★</span><i style="width:'+Math.max(2,Math.round(x.n/mx*100))+'%"></i><b>'+x.n+'</b></div>'}).join('')+'</div>':'')+'</section>'}
 if(gs.length){var byc={};gs.forEach(function(e){var n=cn[e.cat]||'Outros';byc[n]=(byc[n]||0)+(e.eur||0)});
  var kc=Object.keys(byc).sort(function(a,b){return byc[b]-byc[a]});
  h+='<section class="nm"><h2>Para onde foi o dinheiro</h2><div class="big">'+eur(tE)+'</div>'+(tB?'<p style="margin:4px 0 0;color:var(--mut)">'+brl(tB)+' no total</p>':'')+
   '<div class="stk">'+kc.map(function(k,i){return '<i style="width:'+(byc[k]/tE*100).toFixed(2)+'%;background:'+PAL[i%PAL.length]+'"></i>'}).join('')+'</div><div class="lg">'+kc.map(function(k,i){return '<div><i style="background:'+PAL[i%PAL.length]+'"></i>'+esc(k)+'<span>'+eur(byc[k])+'</span></div>'}).join('')+'</div></section>'}
 h+='<p class="ft">Fim do livro. Até a próxima viagem.</p></div></div>';
 el.innerHTML=h;pump()}
/* PDF: gera no próprio aparelho (funciona no iPhone, onde "imprimir" não existe no app instalado) */
function loadJs(u){return new Promise(function(ok,no){if(document.querySelector('script[data-l="'+u+'"]'))return ok();var e=document.createElement('script');e.src=u+'?v='+(window.SITE_VERSION||'0');e.dataset.l=u;e.onload=ok;e.onerror=function(){no(new Error('js'))};document.head.appendChild(e)})}
function pdfMsg(t,err){var m=document.getElementById('lv-msg');if(m){m.textContent=t;m.style.color=err?'#B3341F':''}}
function routeCanvas(){var R=window.__rt;if(!R)return null;var k=2,c=document.createElement('canvas');c.width=R.W*k;c.height=R.H*k;c.style.cssText='display:block;width:100%;height:auto';var x=c.getContext('2d');x.scale(k,k);
 x.strokeStyle='rgba(150,210,225,.14)';x.lineWidth=1;for(var i=1;i<8;i++){x.beginPath();x.moveTo(R.W/8*i,0);x.lineTo(R.W/8*i,R.H);x.stroke()}for(var j=1;j<4;j++){x.beginPath();x.moveTo(0,R.H/4*j);x.lineTo(R.W,R.H/4*j);x.stroke()}
 if(R.d&&window.Path2D){var p=new Path2D(R.d);x.lineCap='round';x.lineJoin='round';x.strokeStyle='rgba(255,255,255,.18)';x.lineWidth=1.5;x.setLineDash([3,6]);x.stroke(p);x.setLineDash([]);x.save();x.shadowColor='rgba(47,181,196,.8)';x.shadowBlur=12;x.strokeStyle='#2FB5C4';x.lineWidth=5;x.stroke(p);x.restore()}
 R.pts.forEach(function(q,i){var last=i===R.pts.length-1;x.beginPath();x.arc(q[0],q[1],last?11:8,0,7);x.fillStyle=last?'#E9B44C':'#E2552F';x.fill();x.lineWidth=2;x.strokeStyle='#fff';x.stroke()});
 x.font='italic 500 27px Fraunces,Georgia,serif';x.lineJoin='round';R.labs.forEach(function(l){x.textAlign=l.a;x.lineWidth=6;x.strokeStyle='rgba(7,24,42,.75)';x.strokeText(l.t,l.x,l.y);x.fillStyle='#EAF4F6';x.fillText(l.t,l.x,l.y)});return c}
function makePdf(){var btn=document.getElementById('lv-pdf');btn.disabled=true;pdfMsg('Preparando…');
 var root=document.querySelector('.lvx');if(!root||!root.querySelector('.cv')){pdfMsg('Ainda não há nada no livro para salvar.',1);btn.disabled=false;return}
 var cs=getComputedStyle(root),W=Math.min(root.offsetWidth,720);
 var parts=[];var cv=root.querySelector('.cv'),tk=root.querySelector('.tk');parts.push([cv,tk]);
 [].forEach.call(root.querySelectorAll('.bdy > section, .bdy > p.ft'),function(x){parts.push([x])});
 var paper=getComputedStyle(root.querySelector('.bdy')||root).backgroundColor;
 Promise.all([loadJs('h2c.min.js'),loadJs('jspdf.min.js')]).then(function(){
  var J=window.jspdf.jsPDF,doc=null,pw=210,i=0;
  function next(){if(i>=parts.length)return finish();pdfMsg('Gerando o PDF… '+(i+1)+' de '+parts.length);
   var wrap=document.createElement('div');wrap.className='lvx pdfmode';wrap.style.cssText='position:fixed;left:-99999px;top:0;width:'+W+'px;margin:0;border-radius:0;background:'+paper;
   var inner=document.createElement('div');if(i>0){inner.className='bdy';inner.style.cssText='padding:24px 18px 8px;margin:0'}
   parts[i].forEach(function(n){inner.appendChild(n.cloneNode(true))});wrap.appendChild(inner);
   if(i===0){inner.style.paddingBottom='24px';var sv=wrap.querySelector('svg.cv-map'),rc=routeCanvas();if(sv&&rc)sv.parentNode.replaceChild(rc,sv);else if(sv)sv.remove()}
   document.body.appendChild(wrap);
   return html2canvas(wrap,{scale:Math.min(2,Math.max(1.2,1400/W)),backgroundColor:null,useCORS:true,logging:false}).then(function(c){
    document.body.removeChild(wrap);var ph=pw*c.height/c.width,MAXH=420;
    var slices=Math.max(1,Math.ceil(ph/MAXH)),sh=c.height/slices;
    for(var s=0;s<slices;s++){var cc=document.createElement('canvas');cc.width=c.width;cc.height=Math.ceil(sh);cc.getContext('2d').drawImage(c,0,s*sh,c.width,sh,0,0,c.width,sh);
     var hh=pw*cc.height/cc.width;if(!doc)doc=new J({unit:'mm',format:[pw,hh],compress:true});else doc.addPage([pw,hh]);
     doc.addImage(cc.toDataURL('image/jpeg',.86),'JPEG',0,0,pw,hh,undefined,'FAST')}
    i++;return new Promise(function(r){setTimeout(r,30)}).then(next)})}
  function finish(){var blob=doc.output('blob'),f=new File([blob],'Belgica-Luxemburgo-2027-livro.pdf',{type:'application/pdf'});
   pdfMsg('Pronto.');btn.disabled=false;
   if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:'Livro da viagem · Bélgica e Luxemburgo 2027'}).catch(function(){pdfMsg('Toque em "Baixar PDF" para tentar de novo.')});return}
   var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Belgica-Luxemburgo-2027-livro.pdf';document.body.appendChild(a);a.click();setTimeout(function(){a.remove()},3000)}
  return next()}).catch(function(e){btn.disabled=false;pdfMsg('Não consegui gerar o PDF: '+(e&&e.message||e)+'. Sem internet na primeira vez? Tente de novo com sinal.',1)})}
document.getElementById('lv-pdf').onclick=makePdf;
document.getElementById('lv-print').onclick=function(){window.print()};
if(window.CK)CK.onChange(render);render();
})();
