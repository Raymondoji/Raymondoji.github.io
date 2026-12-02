'use strict';
const menuButton=document.querySelector('.menu-toggle');
const mainNav=document.getElementById('primary-nav');
if(menuButton&&mainNav){
 menuButton.addEventListener('click',()=>{const open=menuButton.getAttribute('aria-expanded')!=='true';menuButton.setAttribute('aria-expanded',String(open));mainNav.classList.toggle('is-open',open);});
 mainNav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{mainNav.classList.remove('is-open');menuButton.setAttribute('aria-expanded','false');}));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mainNav.classList.contains('is-open')){mainNav.classList.remove('is-open');menuButton.setAttribute('aria-expanded','false');menuButton.focus();}});
}
const previews={
 nova:{kicker:'RETAIL SALES & INVENTORY',headline:'₦423,375',detail:'recorded sales<br>30 orders · 2025 sample',chart:'Revenue by region',unit:'NGN',rows:[['North Central',160125,'160,125'],['South West',96750,'96,750'],['South East',95000,'95,000'],['South South',67500,'67,500'],['North West',4000,'4,000']]},
 care:{kicker:'HOSPITAL OUTPATIENT OPERATIONS',headline:'120',detail:'appointment records<br>July–September 2026',chart:'Average wait by department',unit:'MINUTES',rows:[['General Medicine',50.806451612903224,'50.81'],['Paediatrics',27.77777777777778,'27.78'],['Eye Clinic',24.181818181818183,'24.18'],['Dental',18.4,'18.40']]}
};
const previewButtons=[...document.querySelectorAll('[data-preview]')];
function choosePreview(button){
 const p=previews[button.dataset.preview],max=Math.max(...p.rows.map(r=>r[1]));
 previewButtons.forEach(b=>{const on=b===button;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;});
 const panel=document.getElementById('preview-panel');panel.setAttribute('aria-labelledby',button.id);
 panel.innerHTML='<p class="preview-kicker">'+p.kicker+'</p><div class="preview-headline"><span>'+p.headline+'</span><small>'+p.detail+'</small></div><div class="preview-divider"></div><div class="preview-chart-title"><h2>'+p.chart+'</h2><span>'+p.unit+'</span></div><div class="preview-bars">'+p.rows.map(([label,value,text])=>'<div><span>'+label+'</span><i style="--w:'+(value/max*100)+'%"></i><b>'+text+'</b></div>').join('')+'</div><p class="preview-caption">Actual case-study values · synthetic portfolio dataset</p>';
}
previewButtons.forEach((b,i)=>{b.addEventListener('click',()=>choosePreview(b));b.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();const target=previewButtons[e.key==='Home'?0:e.key==='End'?previewButtons.length-1:(i+1)%previewButtons.length];target.focus();choosePreview(target);}});});
