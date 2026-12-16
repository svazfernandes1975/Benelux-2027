

(function(){
var K='benelux2027-dossie';
var F={};try{F=JSON.parse(localStorage.getItem(K)||'{}')}catch(e){}
var LANG='en';try{LANG=localStorage.getItem(K+'-lang')||'en'}catch(e){}
/* sincronização com a conta (Firestore data/dossie): cada campo tem a hora da última edição; vale o mais recente. Passaporte não existe mais aqui. */
var T={};try{T=JSON.parse(localStorage.getItem(K+'-t')||'{}')}catch(e){}
var DROP=['pp1','pp2','exp1','exp2'],unsub=null,pend={},tmr=null;
DROP.forEach(function(k){delete F[k];delete T[k]});
Object.keys(F).forEach(function(k){if(!T[k])T[k]=1});
var DEF={n1:'Sérgio Vaz Fernandes',nat1:'Portugal (EU citizen)',n2:'Andréa Balieiro Dias',nat2:'Brazil'};
var P1=[['n','Nome completo',''],['nat','Nacionalidade / passaporte',''],['dob','Data de nascimento','dd/mm/aaaa'],['job','Profissão','ex.: gerente de projetos'],['ph','Telefone','+55 11 ...'],['em','E-mail','']];
var SH=[['rel','Relação entre os viajantes','ex.: marido e mulher / companheiros'],['addr','Endereço residencial (Brasil)','rua, nº, cidade, CEP'],['emn','Contato de emergência (nome e parentesco)',''],['emp','Telefone do contato de emergência','+55 ...'],
['ins','Seguradora','nome da seguradora'],['pol','Nº da apólice','apólice'],['insp','Telefone de assistência 24 h','+55 ... / +...'],['cov','Cobertura médica','ex.: EUR 60.000 por pessoa'],
['funds','Recursos disponíveis / meios de pagamento','ex.: cartões de crédito + EUR em espécie'],['rlatam','Código de reserva LATAM (6 letras)','só aqui, fora do site público']];
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function val(k){return (F[k]!=null&&F[k]!=='')?F[k]:(DEF[k]||'')}
function save(){try{localStorage.setItem(K,JSON.stringify(F));localStorage.setItem(K+'-t',JSON.stringify(T))}catch(e){}}
function push(map){
 var ks=Object.keys(map);if(!ks.length||!(window.FB&&FB.user))return;
 var f={},t={};ks.forEach(function(k){f[k]=map[k];t[k]=T[k]||Date.now()});
 FB.set('data/dossie',{f:f,t:t},true)}
function queue(k,v){pend[k]=v;clearTimeout(tmr);tmr=setTimeout(function(){var m=pend;pend={};push(m)},700)}
function setInput(k){var el=document.querySelector('[data-k="'+k+'"]');if(el&&document.activeElement!==el)el.value=val(k)}
function onRemote(d){
 var rf=(d&&d.f)||{},rt=(d&&d.t)||{},changed=false,up={};
 Object.keys(rf).forEach(function(k){if(DROP.indexOf(k)>=0)return;if((rt[k]||0)>(T[k]||0)){F[k]=rf[k];T[k]=rt[k];changed=true;setInput(k)}});
 Object.keys(F).forEach(function(k){if(F[k]!==''&&F[k]!=null&&(T[k]||0)>(rt[k]||0))up[k]=F[k]});
 if(changed){save();paint()}
 push(up)}
function startFB(){
 var el=document.getElementById('gx-sync');if(el)FB.strip(el);
 FB.onAuth(function(u){if(unsub){try{unsub()}catch(e){}unsub=null}if(u)unsub=FB.watchDoc('dossie','data/dossie',onRemote)})}
/* ---- formulário */
function field(k,lab,ph){return '<label class="f"><span>'+esc(lab)+'</span><input type="text" data-k="'+k+'" value="'+esc(val(k))+'" placeholder="'+esc(ph||'')+'" autocomplete="off"></label>'}
function drawForm(){
 var h='';
 [1,2].forEach(function(t){h+='<fieldset class="card"><legend>Viajante '+t+'</legend>'+P1.map(function(x){return field(x[0]+t,x[1],x[2])}).join('')+'</fieldset>'});
 h+='<fieldset class="card wide"><legend>Dados da viagem</legend><div class="g2">'+SH.map(function(x){return field(x[0],x[1],x[2])}).join('')+'</div></fieldset>';
 document.getElementById('form').innerHTML=h;
}
/* ---- documento */
var CSS='.dossier{font:11pt/1.4 Arial,Helvetica,sans-serif;color:#000;background:#fff}.dossier h1{font-size:20pt;margin:0 0 2pt}.dossier h2{font-size:12.5pt;margin:16pt 0 4pt;padding-bottom:2pt;border-bottom:1.5pt solid #000}.dossier p{margin:3pt 0}.dossier .sub{color:#444;font-size:10.5pt}.dossier table{border-collapse:collapse;width:100%;margin:3pt 0}.dossier th,.dossier td{border:1px solid #777;padding:3pt 5pt;text-align:left;vertical-align:top;font-size:10pt}.dossier th{background:#eee}.dossier .sig{display:inline-block;width:46%;margin-top:26pt;border-top:1px solid #000;padding-top:2pt;font-size:10pt}.dossier ul{margin:3pt 0 3pt 14pt;padding:0}.dossier li{margin:1pt 0}.dossier .note{font-size:9.5pt;color:#444}.dossier .box{border:1px solid #000;padding:5pt 8pt;margin:6pt 0}';
function build(lang){
 var pt=lang==='pt';
 var SOS={};try{SOS=JSON.parse(localStorage.getItem('benelux2027-sos-v1')||'{}')||{}}catch(e){}
 function nl(s){return esc(s).replace(/\n/g,'<br>')}
 var segTxt=String(SOS['m-seg']||'').trim(),ctrTxt=String(SOS['m-ctr']||'').trim();
 function L(en,p){return pt?p:en}
 function v(k){var x=val(k);return x?esc(x):'________________'}
 function row(a,b){return '<tr><th style="width:34%">'+a+'</th><td>'+b+'</td></tr>'}
 var o='';
 o+='<h1>'+L('Travel dossier','Dossiê de viagem')+'</h1>';
 o+='<p class="sub">'+L('Trip to Belgium and Luxembourg · 2 – 12 October 2027','Viagem à Bélgica e a Luxemburgo · 02 a 12/10/2027')+'</p>';
 o+='<p class="note">'+L('Prepared to present at immigration control. Original documents are carried with us.','Preparado para apresentar no controle de imigração. Os documentos originais estão conosco.')+'</p>';
 /* 1 */
 o+='<h2>1. '+L('Travellers','Viajantes')+'</h2><table border="1" cellspacing="0" cellpadding="4"><tr><th></th><th>'+L('Traveller 1','Viajante 1')+'</th><th>'+L('Traveller 2','Viajante 2')+'</th></tr>';
 [['n',L('Full name','Nome completo')],['nat',L('Nationality / passport','Nacionalidade / passaporte')],['dob',L('Date of birth','Data de nascimento')],['job',L('Occupation','Profissão')],['ph',L('Phone','Telefone')],['em','E-mail']].forEach(function(r){o+='<tr><th>'+r[1]+'</th><td>'+v(r[0]+'1')+'</td><td>'+v(r[0]+'2')+'</td></tr>'});
 o+='</table><p>'+L('Relationship between travellers: ','Relação entre os viajantes: ')+v('rel')+'</p><p>'+L('Home address: ','Endereço residencial: ')+v('addr')+'</p>';
 /* 2 */
 o+='<h2>2. '+L('Purpose and length of stay','Motivo e duração da estadia')+'</h2><table border="1" cellspacing="0" cellpadding="4">';
 o+=row(L('Purpose','Motivo'),L('Tourism (leisure trip by public transport). No work, study or paid activity.','Turismo (viagem a lazer, de transporte público). Sem trabalho, estudo ou atividade remunerada.'));
 o+=row(L('Arrival in the Schengen area','Chegada ao espaço Schengen'),L('Sun 3 October 2027, Brussels (BRU), Belgium, 10:50 · first Schengen entry','Dom 03/10/2027, Bruxelas (BRU), Bélgica, 10:50 · primeira entrada no Schengen'));
 o+=row(L('Departure from the Schengen area','Saída do espaço Schengen'),L('Tue 12 October 2027, Brussels (BRU), direct flight to São Paulo at 13:10','Ter 12/10/2027, Bruxelas (BRU), voo direto para São Paulo às 13:10'));
 o+=row(L('Length of stay','Duração'),L('10 days in Europe (3 – 12 October 2027), well within 90 days in any 180-day period','10 dias na Europa (03/10 a 12/10/2027), dentro do limite de 90 dias em 180'));
 o+=row(L('Countries','Países'),L('Belgium and Luxembourg','Bélgica e Luxemburgo'));
 o+='</table>';
 /* 3 */
 o+='<h2>3. '+L('Flights (return tickets)','Voos (passagens de ida e volta)')+'</h2><table border="1" cellspacing="0" cellpadding="4"><tr><th>'+L('Flight','Voo')+'</th><th>'+L('Route','Trecho')+'</th><th>'+L('Departure','Saída')+'</th><th>'+L('Arrival','Chegada')+'</th></tr>';
 [['LA 8088','São Paulo (GRU) → Brussels (BRU)',L('Sat 2 Oct 2027, 18:10','Sáb 02/10/2027, 18:10'),L('Sun 3 Oct, 10:50','Dom 03/10, 10:50')],
  ['LA 8089','Brussels (BRU) → '+L('São Paulo','São Paulo')+' (GRU)',L('Tue 12 Oct 2027, 13:10','Ter 12/10/2027, 13:10'),L('Tue 12 Oct, evening','Ter 12/10, à noite')]].forEach(function(r){o+='<tr><td>'+r[0]+'</td><td>'+r[1]+'</td><td>'+r[2]+'</td><td>'+r[3]+'</td></tr>'});
 o+='</table><p>'+L('Booking reference: LATAM <b>'+v('rlatam')+'</b>. Times follow the current schedule and must be confirmed once the tickets are issued.','Código de reserva LATAM: <b>'+v('rlatam')+'</b>. Horários pela grade atual; confirmar quando as passagens forem emitidas.')+'</p>';
 o+='<p class="note">'+L('Brussels is both the point of entry and the point of departure from the Schengen area; both flights are direct.','Bruxelas é o ponto de entrada e de saída do espaço Schengen; os dois voos são diretos.')+'</p>';
 /* 4 */
 o+='<h2>4. '+L('Accommodation (to be booked, free cancellation)','Hospedagem (a reservar, com cancelamento grátis)')+'</h2><table border="1" cellspacing="0" cellpadding="4"><tr><th>'+L('Dates','Datas')+'</th><th>'+L('City','Cidade')+'</th><th>'+L('Hotel and address','Hotel e endereço')+'</th></tr>';
 [['3–4 Oct','03–04/10','Brussels','Motel One Brussels, Rue Royale 120, 1000 Brussels'],['4–7 Oct','04–07/10','Luxembourg City','Maison Melu Gare, 51 Avenue de la Gare, 1611 Luxembourg'],['7–9 Oct','07–09/10','Bruges'],['9–12 Oct','09–12/10','Brussels','OPO Hotel, 2 Rue de la Vierge Noire, 1000 Brussels']].forEach(function(r){o+='<tr><td>'+L(r[0],r[1])+'</td><td>'+esc(r[2])+'</td><td>'+(r[3]?esc(r[3]):'________________')+'</td></tr>'});
 o+='</table>';
 /* 5 */
 o+='<h2>5. '+L('Route','Roteiro')+'</h2><ul>';
 o+='<li>'+L('3 Oct: Brussels. 4 Oct: train Brussels → Luxembourg City (inside Schengen); a city day in Luxembourg (5 Oct; optional day trip to Vianden) and a day trip to Echternach (6 Oct)','03/10: Bruxelas. 04/10: trem Bruxelas → Luxemburgo (dentro do Schengen); um dia de cidade em Luxemburgo (05/10; bate-volta opcional a Vianden) e bate-volta a Echternach (06/10)')+'</li>';
 o+='<li>'+L('7 Oct: train Luxembourg → Brussels → Bruges; 9 Oct: direct train to Brussels; 11 Oct: day trip to Ghent','07/10: trem Luxemburgo → Bruxelas → Bruges; 09/10: trem direto a Bruxelas; 11/10: bate-volta a Gante')+'</li>';
 o+='<li>'+L('10 Oct: day trip to Antwerp. 12 Oct: train to Brussels Airport and flight home','10/10: bate-volta a Antuérpia. 12/10: trem ao aeroporto de Bruxelas e voo de volta')+'</li></ul>';
 /* 6 */
 o+='<h2>6. '+L('Transport','Transporte')+'</h2><table border="1" cellspacing="0" cellpadding="4">';
 o+=row(L('Mode','Meio'),L('Trains and buses only (SNCB in Belgium; free national transport in Luxembourg). No car.','Só trens e ônibus (SNCB na Bélgica; transporte nacional gratuito em Luxemburgo). Sem carro.'));
 o+='</table>';
 /* 7 */
 o+='<h2>7. '+L('Means of subsistence','Meios de subsistência')+'</h2><table border="1" cellspacing="0" cellpadding="4">';
 o+=row(L('Estimated trip budget','Orçamento estimado da viagem'),L('about EUR 2,600 to 4,000 for the two travellers (10 days), excluding flights','cerca de EUR 2.600 a 4.000 para os dois viajantes (10 dias), sem as passagens'));
 o+=row(L('Funds available / payment methods','Recursos disponíveis / meios de pagamento'),v('funds'));
 o+=row(L('Accommodation and flights','Hospedagem e voos'),L('Flights paid with miles plus taxes. Hotels with free cancellation.','Voos pagos com milhas mais taxas. Hotéis com cancelamento grátis.'));
 o+='</table><p class="note">'+L('Bank statements and card statements are available on request.','Extratos bancários e de cartão disponíveis se solicitados.')+'</p>';
 /* 8 */
 o+='<h2>8. '+L('Travel medical insurance','Seguro viagem')+'</h2><table border="1" cellspacing="0" cellpadding="4">';
 if(!val('ins')&&!val('pol')&&!val('insp')&&segTxt)o+=row(L('Insurance details (insurer, policy no., 24-hour phone)','Dados do seguro (seguradora, apólice, telefone 24 h)'),nl(segTxt))+row(L('Medical coverage','Cobertura médica'),v('cov'));
 else o+=row(L('Insurer','Seguradora'),v('ins'))+row(L('Policy no.','Nº da apólice'),v('pol'))+row(L('24-hour assistance phone','Telefone de assistência 24 h'),v('insp'))+row(L('Medical coverage','Cobertura médica'),v('cov'));
 o+='</table>';
 /* 9 */
 o+='<h2>9. '+L('Emergency contact','Contato de emergência')+'</h2><p>'+L('Contact in Brazil: ','Contato no Brasil: ')+v('emn')+' · '+L('Phone: ','Telefone: ')+v('emp')+'</p><p class="note">'+L('Emergency number in Belgium and Luxembourg: 112.','Emergência na Bélgica e em Luxemburgo: 112.')+'</p>';
 /* 10 */
 o+='<h2>10. '+L('Documents we carry','Documentos que levamos')+'</h2><ul>';
 [L('Passports valid for at least 3 months after our departure from the Schengen area, with free pages','Passaportes válidos por pelo menos 3 meses após a saída do Schengen, com páginas livres'),
  L('Return and onward flight tickets (e-tickets) listed in section 3','Passagens de ida e volta (e-tickets) listadas na seção 3'),
  L('Hotel reservation confirmations listed in section 4','Confirmações de reserva dos hotéis da seção 4'),
  L('Travel insurance policy','Apólice do seguro viagem'),
  L('Proof of funds (cards and bank statements)','Comprovação de recursos (cartões e extratos)'),
  L('ETIAS travel authorisation, if it is required at the time of travel','Autorização ETIAS, se estiver em vigor na data da viagem')].forEach(function(x){o+='<li>☐ '+x+'</li>'});
 o+='</ul>';
 /* declaração */
 o+='<h2>'+L('Declaration','Declaração')+'</h2><p>'+L('We declare that the information above is correct. We are travelling as tourists, we hold return tickets, and we will leave the Schengen area on 5 June 2027.','Declaramos que as informações acima estão corretas. Viajamos como turistas, temos passagens de volta e deixaremos o espaço Schengen em 05/06/2027.')+'</p>';
 o+='<p><span class="sig">'+esc(val('n1'))+'</span> &nbsp; <span class="sig">'+esc(val('n2'))+'</span></p>';
 return o;
}
function fullDoc(lang){
 return '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>Travel dossier</title><style>@page{size:A4;margin:14mm}body{margin:0}'+CSS+'</style></head><body><div class="dossier">'+build(lang)+'</div></body></html>';
}
var prev=document.getElementById('prev');
function paint(){prev.innerHTML='<div class="dossier">'+build(LANG)+'</div>';
 [].forEach.call(document.querySelectorAll('[data-lg]'),function(b){b.setAttribute('aria-pressed',b.dataset.lg===LANG?'true':'false')})}
document.getElementById('dst').textContent=CSS;
document.getElementById('form').addEventListener('input',function(e){var k=e.target.getAttribute('data-k');if(!k)return;F[k]=e.target.value;T[k]=Date.now();save();queue(k,F[k]);paint()});
[].forEach.call(document.querySelectorAll('[data-lg]'),function(b){b.addEventListener('click',function(){LANG=b.dataset.lg;try{localStorage.setItem(K+'-lang',LANG)}catch(e){}paint()})});
document.getElementById('b-doc').addEventListener('click',function(){
 var blob=new Blob(['﻿'+fullDoc(LANG)],{type:'application/msword;charset=utf-8'});
 var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='dossie-balcas-2027-'+LANG+'.doc';document.body.appendChild(a);a.click();
 setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1500)});
document.getElementById('b-pdf').addEventListener('click',function(){
 var w=window.open('','_blank');
 if(!w){alert('O navegador bloqueou a janela. Permita pop-ups para este site e tente de novo.');return}
 w.document.open();w.document.write(fullDoc(LANG));w.document.close();
 setTimeout(function(){try{w.focus();w.print()}catch(e){}},400)});
document.getElementById('b-clr').addEventListener('click',function(){
 if(!confirm('Apagar os dados que você preencheu (apólice, telefones etc.)? Se a sincronização estiver ligada, eles também somem da conta e dos outros aparelhos.'))return;
 var ks=Object.keys(F),m={};F={};ks.forEach(function(k){T[k]=Date.now();m[k]=''});save();push(m);drawForm();paint()});
drawForm();paint();save();
if(window.FB)startFB();else document.addEventListener('fb-ready',startFB);
})();

