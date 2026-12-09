/* Bélgica & Luxemburgo 2027 — tema, contagem regressiva, checklist, mapa e controle de gastos (localStorage). */
(function () {
  var LS = null;
  try { LS = window.localStorage; } catch (e) {}
  function get(k, d) { try { var v = LS.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function put(k, v) { try { LS.setItem(k, JSON.stringify(v)); } catch (e) {} }

  /* tema: auto -> claro -> escuro */
  var root = document.documentElement;
  var tema = get('bx-tema', 'auto');
  function aplicaTema() {
    if (tema === 'auto') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', tema);
    var b = document.getElementById('tbtn');
    if (b) b.textContent = tema === 'auto' ? 'Tema: auto' : (tema === 'light' ? 'Tema: claro' : 'Tema: escuro');
  }
  aplicaTema();
  var tb = document.getElementById('tbtn');
  if (tb) tb.addEventListener('click', function () {
    tema = tema === 'auto' ? 'light' : (tema === 'light' ? 'dark' : 'auto');
    put('bx-tema', tema); aplicaTema();
  });

  /* contagem regressiva até a saída de Guarulhos (sáb 2/10/2027, 18h10, UTC-3) */
  var cd = document.getElementById('cd');
  if (cd) {
    var alvo = Date.parse('2027-10-02T18:10:00-03:00');
    var tick = function () {
      var d = alvo - Date.now();
      if (d <= 0) { cd.innerHTML = '<div class="cd-n"><b>Boa viagem!</b></div>'; return; }
      var dias = Math.floor(d / 86400000), h = Math.floor(d % 86400000 / 3600000), m = Math.floor(d % 3600000 / 60000);
      cd.innerHTML = '<div class="cd-n"><div><b>' + dias + '</b><span>dias</span></div><div><b>' + h + '</b><span>horas</span></div><div><b>' + m + '</b><span>minutos</span></div></div>';
    };
    tick(); setInterval(tick, 30000);
  }

  /* checklist persistente */
  var cks = document.querySelectorAll('input[data-ck]');
  var est = get('bx-ck', {});
  cks.forEach(function (c) {
    var id = c.getAttribute('data-ck');
    c.checked = !!est[id];
    if (c.parentNode) c.parentNode.classList.toggle('done', c.checked);
    c.addEventListener('change', function () {
      est[id] = c.checked; put('bx-ck', est);
      c.parentNode.classList.toggle('done', c.checked);
      resumo();
    });
  });
  function resumo() {
    var el = document.getElementById('ckres');
    if (!el) return;
    var t = cks.length, f = 0;
    cks.forEach(function (c) { if (c.checked) f++; });
    el.textContent = f + ' de ' + t + ' feitas';
  }
  resumo();

  /* mapa (Leaflet, só marcadores simples para não depender de imagens) */
  var mp = document.getElementById('map');
  if (mp && window.L && window.BX_PONTOS) {
    var map = L.map('map', { scrollWheelZoom: false });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '© OpenStreetMap' }).addTo(map);
    var pts = [], rota = [];
    window.BX_PONTOS.forEach(function (p) {
      var ll = [p.lat, p.lng]; pts.push(ll);
      if (p.rota) rota.push(ll);
      var ic = L.divIcon({ className: '', html: '<div style="background:' + p.cor + ';color:#fff;border-radius:6px;padding:2px 7px;font:600 12px/1.4 sans-serif;white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,.4)">' + p.rotulo + '</div>', iconSize: [0, 0], iconAnchor: [0, 0] });
      L.marker(ll, { icon: ic }).addTo(map).bindPopup('<b>' + p.nome + '</b><br>' + p.info);
    });
    if (rota.length > 1) L.polyline(rota, { color: '#9A3A1E', weight: 3, dashArray: '6 6' }).addTo(map);
    map.fitBounds(pts, { padding: [36, 36] });
  }

  /* controle de gastos */
  var f = document.getElementById('fgasto');
  if (f) {
    var dados = get('bx-gastos', []);
    var taxa = get('bx-taxa', 6.0);
    var el = function (id) { return document.getElementById(id); };
    el('taxa').value = taxa;
    el('data').value = new Date().toISOString().slice(0, 10);
    function eur(x) { return x.toLocaleString('pt-BR', { style: 'currency', currency: 'EUR' }); }
    function brl(x) { return x.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); }
    function emEur(g) { return g.moeda === 'EUR' ? g.valor : g.valor / taxa; }
    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function desenha() {
      var tb = el('lista'), totEur = 0, porForma = {}, porCat = {};
      tb.innerHTML = '';
      dados.slice().sort(function (a, b) { return b.data.localeCompare(a.data); }).forEach(function (g) {
        var i = dados.indexOf(g), e = emEur(g);
        totEur += e;
        porForma[g.forma] = (porForma[g.forma] || 0) + e;
        porCat[g.cat] = (porCat[g.cat] || 0) + e;
        var tr = document.createElement('tr');
        tr.innerHTML = '<td>' + esc(g.data.split('-').reverse().slice(0, 2).join('/')) + '</td><td>' + esc(g.desc) + '</td><td>' + esc(g.cat) + '</td><td>' + esc(g.forma) + '</td><td class="num">' + (g.moeda === 'EUR' ? eur(g.valor) : brl(g.valor)) + '</td><td class="num">' + eur(e) + '</td><td><button class="btn sm" data-del="' + i + '">Apagar</button></td>';
        tb.appendChild(tr);
      });
      if (!dados.length) tb.innerHTML = '<tr><td colspan="7" class="small">Nenhum gasto lançado ainda.</td></tr>';
      var t = '<div><b>' + eur(totEur) + '</b><span>total em euros</span></div><div><b>' + brl(totEur * taxa) + '</b><span>equivalente em reais (câmbio ' + String(taxa).replace('.', ',') + ')</span></div>';
      Object.keys(porForma).forEach(function (k) { t += '<div><b>' + eur(porForma[k]) + '</b><span>' + esc(k) + '</span></div>'; });
      el('totais').innerHTML = t;
      var c = '';
      Object.keys(porCat).sort().forEach(function (k) { c += '<tr><td>' + esc(k) + '</td><td class="num">' + eur(porCat[k]) + '</td></tr>'; });
      el('porcat').innerHTML = c || '<tr><td class="small" colspan="2">—</td></tr>';
    }
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var v = parseFloat(String(el('valor').value).replace(',', '.'));
      if (!(v > 0)) { el('valor').focus(); return; }
      dados.push({ data: el('data').value, desc: el('desc').value || '(sem descrição)', cat: el('cat').value, forma: el('forma').value, moeda: el('moeda').value, valor: v });
      put('bx-gastos', dados); el('valor').value = ''; el('desc').value = ''; desenha();
    });
    el('taxa').addEventListener('change', function () {
      var t = parseFloat(String(el('taxa').value).replace(',', '.'));
      if (t > 0) { taxa = t; put('bx-taxa', taxa); desenha(); }
    });
    el('lista').addEventListener('click', function (ev) {
      var i = ev.target.getAttribute && ev.target.getAttribute('data-del');
      if (i === null || i === undefined) return;
      dados.splice(parseInt(i, 10), 1); put('bx-gastos', dados); desenha();
    });
    el('csv').addEventListener('click', function () {
      var linhas = ['data;descricao;categoria;forma;moeda;valor'];
      dados.forEach(function (g) { linhas.push([g.data, '"' + g.desc.replace(/"/g, '""') + '"', g.cat, g.forma, g.moeda, String(g.valor).replace('.', ',')].join(';')); });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(['﻿' + linhas.join('\n')], { type: 'text/csv;charset=utf-8' }));
      a.download = 'gastos-belgica-luxemburgo-2027.csv'; a.click();
    });
    desenha();
  }
})();

/* offline: só no GitHub Pages (o sw.js é gerado por pwa/mk-sw.py) */
try{if('serviceWorker' in navigator&&/github\.io$/.test(location.hostname))navigator.serviceWorker.register('sw.js')}catch(e){}

/* versão do site: ✓ quando o portal já está guardado para abrir sem internet; chip "↻ vN disponível" quando há versão nova */
(function(){
  var v=document.querySelector('.ver');if(!v||!('serviceWorker' in navigator)||!/github\.io$/.test(location.hostname))return;
  var VER=v.textContent.trim();
  var mark=function(){Promise.all([caches.open('benelux-'+VER).then(function(c){return c.keys()}),caches.open('benelux-sdk').then(function(c){return c.keys()})]).then(function(a){
    if(v.dataset.upd)return;
    if(a[0].length>20&&(a[1].length>=3||!document.querySelector('script[src*="fb.js"]'))){v.textContent=VER+' ✓';v.title='Versão do site · pronto para abrir sem internet'}}).catch(function(){})};
  addEventListener('load',function(){setTimeout(mark,2500);setTimeout(mark,9000)});
  var upd=function(){var c=new AbortController(),t=setTimeout(function(){c.abort()},10000);
    fetch('sw.js?x='+Date.now(),{cache:'no-store',signal:c.signal}).then(function(r){clearTimeout(t);return r.text()}).then(function(x){
      var m=x.match(/const V='v(\d+)'/),cur=+VER.slice(1);if(!m||+m[1]<=cur)return;
      v.dataset.upd='1';v.textContent='↻ v'+m[1]+' disponível';v.style.cursor='pointer';v.style.fontWeight='700';v.title='Toque para atualizar';
      v.onclick=function(){v.textContent='Atualizando…';var p=[];
        if(window.caches)p.push(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k.indexOf('benelux-v')===0}).map(function(k){return caches.delete(k)}))}));
        p.push(navigator.serviceWorker.getRegistrations().then(function(rs){return Promise.all(rs.map(function(r){return r.unregister()}))}));
        Promise.all(p).catch(function(){}).then(function(){location.reload()})}}).catch(function(){clearTimeout(t)})};
  addEventListener('load',function(){setTimeout(upd,1500)});
})();
