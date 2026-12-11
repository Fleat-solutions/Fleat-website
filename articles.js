// Page d'un article : bouton « Copier le lien » et sommaire qui suit la lecture.
(function () {
  'use strict';

  var copier = document.querySelector('.a-copy');
  if (copier && navigator.clipboard) {
    copier.addEventListener('click', function () {
      navigator.clipboard.writeText(copier.getAttribute('data-url')).then(function () {
        copier.textContent = 'Lien copié';
        setTimeout(function () { copier.textContent = 'Copier le lien'; }, 2000);
      });
    });
  }

  // Sommaire : la partie en cours de lecture est mise en évidence.
  var liens = Array.prototype.slice.call(document.querySelectorAll('.a-toc a'));
  var parties = liens.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  if (!liens.length) return;
  // La partie en cours est la dernière dont le titre a passé les 40 % de l'écran.
  var enAttente = false;
  function suivre() {
    enAttente = false;
    var courante = -1;
    parties.forEach(function (p, i) { if (p && p.getBoundingClientRect().top < window.innerHeight * 0.4) courante = i; });
    liens.forEach(function (a, i) { a.classList.toggle('on', i === courante); });
  }
  window.addEventListener('scroll', function () {
    if (enAttente) return;
    enAttente = true;
    requestAnimationFrame(suivre);
  }, { passive: true });
  suivre();
})();
