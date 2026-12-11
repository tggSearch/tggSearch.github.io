(function () {
  const root = document.querySelector('[data-ai-center]'); if (!root) return;
  const resources = Array.from(root.querySelectorAll('[data-ai-resource]'));
  const query = root.querySelector('#ai-resource-query');
  const filters = Array.from(root.querySelectorAll('[data-ai-filter]'));
  const params = new URLSearchParams(location.search);
  let topic = filters.some(b=>b.dataset.aiFilter===params.get('topic')) ? params.get('topic') : 'all';
  query.value = params.get('q') || '';
  function render() {
    let count = 0; const terms = query.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
    resources.forEach(function (card) { const match = (topic === 'all' || card.dataset.topics.split(' ').includes(topic)) && terms.every(t=>card.dataset.search.toLocaleLowerCase().includes(t)); card.hidden = !match; if (match) count++; });
    filters.forEach(b=>b.setAttribute('aria-pressed', String(b.dataset.aiFilter===topic)));
    root.querySelector('[data-ai-status]').textContent = count + ' 个官方资源'; root.querySelector('[data-ai-empty]').hidden = count > 0;
  }
  filters.forEach(b=>b.addEventListener('click',()=>{topic=b.dataset.aiFilter; render();}));
  root.querySelectorAll('[data-ai-jump]').forEach(a=>a.addEventListener('click',()=>{topic=a.dataset.aiJump; query.value=''; render();}));
  query.addEventListener('input',render);render();
  const result = root.querySelector('#prompt-result'), copy = root.querySelector('#prompt-copy'), status = root.querySelector('#prompt-copy-status');
  root.querySelector('#prompt-form').addEventListener('submit',function(event){
    event.preventDefault(); const goal=root.querySelector('#prompt-goal').value.trim();if(!goal)return;
    const audience=root.querySelector('#prompt-audience').value.trim(), constraints=root.querySelector('#prompt-constraints').value.trim(), format=root.querySelector('#prompt-format').value;
    result.value=['任务目标：',goal,'','使用背景：',audience||'开始前请先确认必要的环境和基础。','','已知材料与限制：',constraints||'缺少必要材料时先提出具体问题，不自行假设。','','输出要求：','以“'+format+'”呈现。先给出可执行的结论，再说明步骤、适用条件与验证方法。','区分已确认事实、假设和待核实内容。涉及软件版本、接口或价格时，优先核对官方来源并注明核验日期；不能核实时明确标记待核实。','不编造链接、测试结果或成功率。排查问题时先给出影响较小的检查，再说明后续操作及失败时的判断方法。',format==='结构化 JSON'?'返回合法 JSON，不包裹 Markdown 代码围栏。':'使用清晰的小标题和必要的列表。'].join(String.fromCharCode(10));copy.disabled=false;status.textContent='提示词已生成，可以编辑任务条件后再次生成。';
  });
  copy.addEventListener('click',async function(){try{await navigator.clipboard.writeText(result.value);status.textContent='已复制提示词。';}catch(_){result.focus();result.select();status.textContent='请选中结果手动复制。';}});
})();
