(function(){var K='benelux2027-sos-v1',ids=['m-loc','m-ctr','m-seg'],D={},t;
try{D=JSON.parse(localStorage.getItem(K)||'{}')||{}}catch(e){}
function fit(el){el.style.height='auto';el.style.height=(el.scrollHeight+2)+'px'}
ids.forEach(function(i){var el=document.getElementById(i);if(!el)return;if(D[i])el.value=D[i];fit(el);el.addEventListener('input',function(){fit(el);D[i]=el.value;clearTimeout(t);t=setTimeout(function(){try{localStorage.setItem(K,JSON.stringify(D));document.getElementById('m-ok').textContent='✓ salvo neste aparelho'}catch(e){document.getElementById('m-ok').textContent='Não foi possível salvar neste navegador'}},400)})});
})();