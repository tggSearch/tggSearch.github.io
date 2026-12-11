(function () {
 const root=document.querySelector('[data-software-market]'); if(!root)return;
 const input=root.querySelector('#software-query'),cards=Array.from(root.querySelectorAll('[data-software]')),platformButtons=Array.from(root.querySelectorAll('[data-platform]')),categoryButtons=Array.from(root.querySelectorAll('[data-category]'));
 let platform='all',category='all';
 function render(){
  let count=0; const terms=input.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  cards.forEach(card=>{const match=(platform==='all'||card.dataset.platforms.split(' ').includes(platform))&&(category==='all'||card.dataset.categoryId===category)&&terms.every(term=>card.dataset.search.toLocaleLowerCase().includes(term));card.hidden=!match;if(match)count++;});
  platformButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.platform===platform)));categoryButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.category===category)));
  root.querySelector('#market-list-title').textContent=category==='all'?'全部软件':categoryButtons.find(b=>b.dataset.category===category).querySelector('strong').textContent;
  root.querySelector('[data-market-status]').textContent=count+' 个入口';root.querySelector('[data-market-empty]').hidden=count>0;
 }
 platformButtons.forEach(b=>b.addEventListener('click',()=>{platform=b.dataset.platform;render();}));categoryButtons.forEach(b=>b.addEventListener('click',()=>{category=b.dataset.category;render();}));
 root.querySelectorAll('[data-select-category]').forEach(link=>link.addEventListener('click',()=>{category=link.dataset.selectCategory;platform='all';input.value='';render();}));
 root.querySelector('[data-market-reset]').addEventListener('click',()=>{platform=category='all';input.value='';render();});
 root.querySelector('.market-search').addEventListener('submit',event=>{event.preventDefault();render();root.querySelector('#market-list-title').scrollIntoView({block:'start'});});input.addEventListener('input',render);render();
})();
