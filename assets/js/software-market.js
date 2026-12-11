(function(){
 const root=document.querySelector('[data-software-market]');if(!root)return;
 const input=root.querySelector('#software-query'),cards=Array.from(root.querySelectorAll('[data-software]')),buttons=Array.from(root.querySelectorAll('[data-platform]'));let platform='all';
 function render(){let count=0;const terms=input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);cards.forEach(card=>{const match=(platform==='all'||card.dataset.platforms.split(' ').includes(platform))&&terms.every(term=>card.dataset.search.toLowerCase().includes(term));card.hidden=!match;if(match)count++;});buttons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.platform===platform)));root.querySelector('[data-market-status]').textContent=count+' 个入口';root.querySelector('[data-market-empty]').hidden=count>0;}
 buttons.forEach(button=>button.addEventListener('click',()=>{platform=button.dataset.platform;render();}));input.addEventListener('input',render);render();
})();
