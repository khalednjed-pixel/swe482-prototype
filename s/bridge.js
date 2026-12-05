(function(){
const P=window.parent,send=m=>P.postMessage(m,'*');
const key=location.pathname.split('/').pop().replace('.html','');
const price={};let BASE=135;let counts={seat:0,baggage:0,meal:0,lounge:0};
// wire the minus buttons on the extras steppers
document.querySelectorAll('.stp').forEach(s=>{const sp=s.querySelectorAll('span');const plus=sp[2];if(!plus||!plus.dataset.hs)return;
 const name=plus.dataset.hs.split(':')[1];sp[0].dataset.hs='unextra:'+name;sp[1].dataset.cnt=name;
 const m=(s.closest('.ex').innerText.match(/SAR (\d+)/)||[])[1];price[name]=+m});
const seat=document.querySelector('[data-hs="extra:seat"]');if(seat)price.seat=+((seat.closest('.ex').innerText.match(/SAR (\d+)/)||[])[1]||0);
function sum(){return Object.keys(counts).reduce((a,k)=>a+(counts[k]||0)*(price[k]||0),0)}
function findSpan(txt){return [...document.querySelectorAll('span,div')].filter(e=>e.children.length===0&&e.textContent.trim()===txt)}
function paint(){
 document.querySelectorAll('[data-cnt]').forEach(e=>e.textContent=counts[e.dataset.cnt]||0);
 if(seat){seat.textContent=counts.seat?'Seat 7A ✓':'Choose'}
 if(document.querySelector('[data-hs="goal:payment"]')){const rows=[...document.querySelectorAll('div')].filter(d=>d.children.length===2&&d.children[0].textContent==='Extras');rows.forEach(r=>r.children[1].textContent='SAR '+sum())}
 if(!document.querySelector('[data-hs="goal:pay"],[data-hs="goal:payment"]'))return;
 const tot=BASE+sum();
 [...document.querySelectorAll('div')].filter(d=>d.children.length===2&&d.children[0].textContent==='Total').forEach(r=>r.children[1].textContent='SAR '+tot);
 const pay=document.querySelector('[data-hs="goal:pay"]');if(pay)pay.textContent='Pay SAR '+tot;
}
addEventListener('message',e=>{const d=e.data||{};if(d.t==='state'){if(d.base)BASE=d.base;if(d.cookie&&d.cookie!=='settings'){const c=document.querySelector('.cookie');if(c)c.style.display='none'}if(d.prot)document.querySelectorAll('[data-hs^="prot:"]').forEach(o=>o.classList.toggle('sel',o.dataset.hs==='prot:'+d.prot));counts=Object.assign(counts,d.counts||{});price.seat=price.seat||10;Object.assign(price,d.price||{});paint();size()}});
// agree checkbox on payment
[...document.querySelectorAll('div')].filter(d=>d.children.length<4&&/^☐ I agree/.test(d.textContent.trim())).forEach(d=>{d.style.cursor='pointer';d.dataset.local='agree'});
document.addEventListener('click',e=>{
 const loc=e.target.closest('[data-local]');
 if(loc){const n=loc.firstChild;if(n&&n.nodeType===3)n.textContent=n.textContent.replace(/[☐☑]/,m=>m==='☐'?'☑':'☐');return}
 const h=e.target.closest('[data-hs]');
 if(!h){send({t:'miss'});document.body.classList.add('flash');setTimeout(()=>document.body.classList.remove('flash'),450);return}
 const a=h.dataset.hs,k=a.slice(0,a.indexOf(':')),v=a.slice(a.indexOf(':')+1);
 if(k==='cookie'&&v!=='settings'){const c=document.querySelector('.cookie');if(c)c.style.display='none'}
 if(k==='prot'){document.querySelectorAll('[data-hs^="prot:"]').forEach(o=>o.classList.toggle('sel',o===h))}
 if(k==='extra'){counts[v]=v==='seat'?(counts.seat?0:1):(counts[v]||0)+1;paint();send({t:'extras',counts,price,sum:sum()})}
 if(k==='unextra'){counts[v]=Math.max(0,(counts[v]||0)-1);paint();send({t:'extras',counts,price,sum:sum()});return}
 send({t:'hs',a:k==='extra'&&v==='seat'&&!counts.seat?'unextra:seat':a});
});
function size(){send({t:'h',h:document.documentElement.scrollHeight})}
addEventListener('load',()=>{size();send({t:'ready'})});new ResizeObserver(size).observe(document.body);
})();
