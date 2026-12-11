(function () {
  const promo = document.querySelector('[data-reward-float]');
  if (!promo) return;
  promo.hidden = false;
  document.addEventListener('focusin', function (event) { if (event.target.matches('input,textarea,select')) promo.classList.add('is-interacting'); });
  document.addEventListener('focusout', function (event) { if (event.target.matches('input,textarea,select')) promo.classList.remove('is-interacting'); });
  promo.querySelector('.reward-float__close').addEventListener('click', function () { promo.hidden = true; });
  window.addEventListener('tgg:chat-opened', function () { promo.classList.add('is-chat-open'); });
  window.addEventListener('tgg:chat-closed', function () { promo.classList.remove('is-chat-open'); });
})();
