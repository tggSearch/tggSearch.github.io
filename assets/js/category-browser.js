(function () {
  const root = document.querySelector('[data-category-browser]');
  if (!root) return;
  const rows = Array.from(root.querySelectorAll('[data-category-row]'));
  const query = root.querySelector('#category-query');
  const controls = root.querySelector('.category-pagination');
  const filters = Array.from(root.querySelectorAll('[data-filter]'));
  const empty = root.querySelector('.category-empty');
  const patterns = { start: /注册|入门|是什么|介绍|登录/, download: /下载|安装|网页版|桌面|配置|使用/, security: /安全|被盗|密码|注销|封|限制|验证/, trouble: /问题|为什么|收不到|无法|不能|失败|错误|异常|限制/ };
  const initialParams = new URLSearchParams(window.location.search);
  let page = Math.max(1, parseInt(initialParams.get('page'), 10) || 1), filter = Object.prototype.hasOwnProperty.call(patterns, initialParams.get('filter')) ? initialParams.get('filter') : 'all';
  query.value = initialParams.get('q') || '';
  filters.forEach(item => item.setAttribute('aria-pressed', String(item.dataset.filter === filter)));
  function pageUrl(target) {
    const url = new URL(window.location.href);
    url.searchParams.set('page', target);
    if (query.value.trim()) url.searchParams.set('q', query.value.trim()); else url.searchParams.delete('q');
    if (filter !== 'all') url.searchParams.set('filter', filter); else url.searchParams.delete('filter');
    url.hash = 'library-title'; return url.pathname + url.search + url.hash;
  }
  function render() {
    const terms = query.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
    const matches = rows.filter(function (row) {
      const text = row.dataset.search.toLocaleLowerCase();
      return terms.every(term => text.includes(term)) && (filter === 'all' || patterns[filter].test(text));
    });
    const pages = Math.max(1, Math.ceil(matches.length / 12));
    page = Math.min(page, pages);
    const visible = new Set(matches.slice((page - 1) * 12, page * 12));
    rows.forEach(row => { row.hidden = !visible.has(row); });
    root.querySelector('[data-category-count]').textContent = matches.length;
    root.querySelector('[data-category-status]').textContent = matches.length ? '显示 ' + ((page - 1) * 12 + 1) + '–' + Math.min(page * 12, matches.length) + ' 篇，共 ' + matches.length + ' 篇' : '';
    empty.hidden = matches.length > 0;
    controls.replaceChildren(); controls.hidden = pages <= 1;
    function button(label, target, disabled, current) {
      const link = document.createElement(disabled && !current ? 'span' : 'a');
      link.className = 'category-page-control'; link.textContent = label;
      if (disabled && !current) { link.classList.add('is-disabled'); link.setAttribute('aria-disabled', 'true'); }
      else {
        link.href = pageUrl(target);
        if (current) link.setAttribute('aria-current', 'page');
        link.setAttribute('aria-label', current ? '当前第 ' + target + ' 页' : label === '←' ? '上一页' : label === '→' ? '下一页' : '前往第 ' + target + ' 页');
        link.addEventListener('click', function (event) {
          event.preventDefault(); const url = link.getAttribute('href'); page = target;
          history.pushState(null, '', url); render();
          const heading = root.querySelector('#library-title'); heading.focus({preventScroll:true}); heading.scrollIntoView({block:'start'});
        });
      }
      controls.appendChild(link);
    }
    if (pages > 1) {
      button('←', page - 1, page === 1, false);
      let previous = 0;
      for (let n = 1; n <= pages; n++) {
        if (n !== 1 && n !== pages && Math.abs(n - page) > 1) continue;
        if (n - previous > 1) { const dots = document.createElement('span'); dots.textContent = '…'; controls.appendChild(dots); }
        button(String(n), n, n === page, n === page); previous = n;
      }
      button('→', page + 1, page === pages, false);
    }
  }
  query.addEventListener('input', function () { page = 1; render(); });
  root.querySelector('form').addEventListener('submit', function (event) { event.preventDefault(); page = 1; render(); });
  filters.forEach(button => button.addEventListener('click', function () { filter = button.dataset.filter; page = 1; filters.forEach(item => item.setAttribute('aria-pressed', String(item === button))); render(); }));
  root.querySelector('[data-reset]').addEventListener('click', function () { query.value = ''; filter = 'all'; page = 1; filters.forEach(item => item.setAttribute('aria-pressed', String(item.dataset.filter === 'all'))); render(); });
  window.addEventListener('popstate', function () {
    const params = new URLSearchParams(window.location.search);
    page = Math.max(1, parseInt(params.get('page'), 10) || 1); query.value = params.get('q') || '';
    filter = Object.prototype.hasOwnProperty.call(patterns, params.get('filter')) ? params.get('filter') : 'all';
    filters.forEach(item => item.setAttribute('aria-pressed', String(item.dataset.filter === filter))); render();
  });
  render();
})();
