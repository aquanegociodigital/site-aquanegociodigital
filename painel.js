/* Painel de aprovação dos clientes no endereço do site (www.aquanegociodigital.com/_functions/painel?...).
   O painel roda no Wix (código Velo). Como o domínio agora aponta para este site estático, a página 404
   carrega este arquivo: ele busca a página no endereço do Wix, mostra aqui mesmo e envia as respostas
   para o Wix. O Wix precisa liberar este site (cabeçalho Access-Control-Allow-Origin). */
(function () {
  var P = location.pathname;
  if (P.indexOf('/_functions/') !== 0) return;
  var WIX = 'https://aquanegociodigital.wixsite.com/my-site-1';
  var css = null;
  document.documentElement.style.visibility = 'hidden';

  function aqui(u) { var i = u.indexOf('/_functions/'); return i < 0 ? location.href : u.slice(i); }
  function falha() {
    document.open();
    document.write('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Painel fora do ar</title>' +
      '<body style="font-family:system-ui,sans-serif;padding:40px;max-width:560px;margin:auto;color:#16303F"><h1 style="font-weight:500">Painel fora do ar</h1>' +
      '<p>Não foi possível abrir o painel agora. Tente de novo em instantes. Se continuar, fale com a agência.</p></body>');
    document.close();
  }
  function mostrar(h) {
    h = h.replace(/<link[^>]*painel_css[^>]*>/, '<style>' + (css || '') + '</style>');
    document.open(); document.write(h); document.close();
    document.addEventListener('submit', enviar, true);
    if (location.hash) { var a = document.getElementById(location.hash.slice(1)); if (a) a.scrollIntoView(); }
  }
  function enviar(e) {
    var f = e.target; e.preventDefault();
    var dados = e.submitter ? new FormData(f, e.submitter) : new FormData(f);
    var acao = f.getAttribute('action') || '';
    fetch(WIX + '/_functions/' + acao.replace(/^.*\/_functions\//, ''), { method: 'POST', body: new URLSearchParams(dados) })
      .then(function (r) { return r.text().then(function (t) { return { r: r, t: t }; }); })
      .then(function (x) {
        if (x.r.redirected) history.pushState(null, '', aqui(x.r.url) + '#resposta');
        mostrar(x.t);
        if (x.r.redirected) { var a = document.getElementById('resposta'); if (a) a.scrollIntoView(); }
      })
      .catch(falha);
  }
  window.addEventListener('popstate', function () { location.reload(); });
  Promise.all([
    fetch(WIX + '/_functions/painel_css?v=1').then(function (r) { return r.text(); }).catch(function () { return ''; }),
    fetch(WIX + P + location.search).then(function (r) { return r.text(); })
  ]).then(function (x) { css = x[0]; mostrar(x[1]); }).catch(falha);
})();
