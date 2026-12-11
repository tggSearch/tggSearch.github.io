(function () {
  const body = document.querySelector('[data-reading-body]');
  if (!body) return;
  const headings = Array.from(body.querySelectorAll('h2,h3')).filter(h => h.textContent.trim());
  document.querySelectorAll('[data-article-toc]').forEach(function (list) {
    headings.forEach(function (heading, index) {
      if (!heading.id) heading.id = 'reading-section-' + (index + 1);
      const item = document.createElement('li');
      if (heading.tagName === 'H3') item.className = 'is-subheading';
      const link = document.createElement('a'); link.href = '#' + heading.id; link.textContent = heading.textContent.trim();
      item.appendChild(link); list.appendChild(item);
    });
  });
  if (!headings.length) document.querySelectorAll('.reading-toc,.article-mobile-toc').forEach(e=>{ e.hidden = true; });
  document.querySelectorAll('.article-mobile-toc').forEach(function (toc) {
    toc.open = false;
    toc.addEventListener('click', function (event) { if (event.target.closest('a')) toc.open = false; });
  });
  const minutes = Math.max(1, Math.ceil(body.textContent.replace(/\s/g, '').length / 450));
  document.querySelectorAll('[data-reading-time]').forEach(e=>{e.textContent = '约 ' + minutes + ' 分钟阅读';});
})();
