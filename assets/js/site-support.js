(function () {
  window.$crisp = window.$crisp || [];
  const closeButton = document.querySelector('[data-support-close]');
  const launcher = document.querySelector('.support-float');
  const status = document.querySelector('.support-status');
  let loadingTimer;
  window.$crisp.push(['do', 'chat:hide']);
  if (closeButton) closeButton.addEventListener('click', function () { window.$crisp.push(['do', 'chat:close']); });
  document.querySelectorAll('.support-launcher').forEach(function (button) {
    button.addEventListener('click', function () {
      if (status) status.hidden = true;
      clearTimeout(loadingTimer);
      window.$crisp.push(['do', 'chat:show']);
      window.$crisp.push(['do', 'chat:open']);
      loadingTimer = setTimeout(function () { if (status && (!closeButton || closeButton.hidden)) status.hidden = false; }, 8000);
    });
  });
  window.$crisp.push(['on', 'chat:opened', function () {
    clearTimeout(loadingTimer);
    if (status) status.hidden = true;
    if (closeButton) closeButton.hidden = false;
    if (launcher) launcher.hidden = true;
    window.dispatchEvent(new Event('tgg:chat-opened'));
  }]);
  window.$crisp.push(['on', 'chat:closed', function () {
    if (closeButton) closeButton.hidden = true;
    if (launcher) launcher.hidden = false;
    if (status) status.hidden = true;
    window.$crisp.push(['do', 'chat:hide']);
    window.dispatchEvent(new Event('tgg:chat-closed'));
  }]);
})();
