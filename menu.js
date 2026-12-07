/* Menu lateral (hambúrguer): lugar único dos links de planejamento, como no portal Balcãs */
(function(){
var ITEMS=[
 ['','＋ Lançar gasto','gastos.html#top','act'],
 ['','📍 Check-in','diario.html?novo=1','act'],
 ['','🔎 Buscar no site','busca.html'],
 ['','Hoje','hoje.html'],['','Diário de check-ins','diario.html'],['','Início','index.html'],
 ['Etapas','1 · Bruxelas','bruxelas.html'],['','2 · Luxemburgo','luxemburgo.html'],['','3 · Bruges','bruges.html'],['','↳ Gante','gante.html'],['','↳ Antuérpia','antuerpia.html'],
 ['Planejamento','Voos','voos.html'],['','Hospedagem','hospedagem.html'],['','Orçamento','orcamento.html'],['','Imperdíveis','imperdiveis.html'],['','Passeios pagos','passeios.html'],['','Compras e Tax Free','compras.html'],['','Clima','clima.html'],['','Controle de Gastos','gastos.html'],['','Costumes e Dicas','costumes.html'],['','Onde jantar','jantar.html'],['','Segurança e Documentos','seguranca.html'],['','Transporte público','transporte.html'],['','Pendências','pendencias.html'],['','Dossiê de imigração','dossie.html'],['','📖 Livro da viagem','livro.html'],['','Checklist de mala','mala.html'],
 ['Emergência','🆘 SOS','sos.html']
];
var here=location.pathname.split('/').pop()||'index.html';
var h='<div class="sm-h"><b>Bélgica e Luxemburgo</b><button type="button" class="sm-x" aria-label="Fechar menu">✕</button></div><div class="sm-b">';
ITEMS.forEach(function(it){
  if(it[0])h+='<div class="sm-g">'+it[0]+'</div>';
  var f=it[2].split('#')[0];
  var cur=(f===here&&it[3]!=='act'&&it[2].indexOf('?')<0)?' aria-current="page"':'';
  h+='<a href="'+it[2]+'"'+cur+(it[3]?' class="'+it[3]+'"':'')+'>'+it[1]+'</a>';
});
h+='</div>';
var m=document.createElement('aside');m.className='sdm';m.id='sidemenu';m.setAttribute('aria-label','Menu do site');m.innerHTML=h;
var ov=document.createElement('div');ov.className='sm-ov';
document.body.appendChild(ov);document.body.appendChild(m);
var btn=document.getElementById('hbg');
function open(o){m.classList.toggle('open',o);ov.classList.toggle('open',o);document.body.classList.toggle('sm-lock',o);if(btn)btn.setAttribute('aria-expanded',o?'true':'false')}
if(btn)btn.addEventListener('click',function(){open(!m.classList.contains('open'))});
ov.addEventListener('click',function(){open(false)});
m.querySelector('.sm-x').addEventListener('click',function(){open(false)});
m.addEventListener('click',function(e){if(e.target.closest('a'))open(false)});
document.addEventListener('keydown',function(e){if(e.key==='Escape')open(false)});
})();
