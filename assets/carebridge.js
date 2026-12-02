'use strict';
const id=s=>document.getElementById(s);
const decimal=n=>n==null?'—':n.toFixed(2);
const rate=n=>n==null?'—':(n*100).toFixed(2)+'%';
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let careData=[];
function renderCare(){
 const records=CareCore.filter(careData,{department:id('care-department').value,month:id('care-month').value});const s=CareCore.summary(records);
 const cards=[['Appointments',s.appointments,'Recorded bookings'],['Attended visits',s.attended,'Completed appointments'],['No-show rate',rate(s.noShowRate),s.noShows+' / '+s.nonCancelled+' non-cancelled bookings'],['Average wait',decimal(s.avgWait)+' min',s.waitCount+' attended visits with wait data'],['Attended wait >30 min',rate(s.over30Rate),s.over30+' / '+s.attended+' attended visits'],['Average satisfaction',decimal(s.avgScore)+' / 5',s.responses+' feedback responses']];
 id('care-metrics').innerHTML=cards.map(([label,value,note])=>'<div><span>'+label+'</span><strong>'+value+'</strong><span>'+note+'</span></div>').join('');
 id('care-scope').textContent=s.appointments+' of 120 synthetic appointment records · '+(id('care-department').value||'all departments')+' · '+(id('care-month').value||'July–September 2026');
 const groups=CareCore.byDepartment(records);
 id('care-department-results').innerHTML=groups.length?'<div class="data-table-wrap"><table><thead><tr><th scope="col">Department</th><th scope="col">Attended</th><th scope="col">Avg wait (min)</th><th scope="col">No-show rate</th><th scope="col">Avg score / 5</th><th scope="col">Responses</th></tr></thead><tbody>'+groups.map(g=>'<tr><td>'+escape(g.department)+'</td><td>'+g.attended+'</td><td>'+decimal(g.avgWait)+'</td><td>'+rate(g.noShowRate)+'</td><td>'+decimal(g.avgScore)+'</td><td>'+g.responses+'</td></tr>').join('')+'</tbody></table></div>':'<p class="empty-state">No appointment records match this selection.</p>';
 id('care-denominators').textContent='This selection includes '+s.cancelled+' cancelled booking'+(s.cancelled===1?'':'s')+', excluded from the no-show denominator. Waiting times use attended visits. Satisfaction averages exclude missing responses; '+(s.attended-s.responses)+' attended visit'+(s.attended-s.responses===1?' has':'s have')+' no feedback score.';
}
async function startCare(){const response=await fetch('../assets/carebridge-data.json');if(!response.ok)throw new Error('Data unavailable');careData=(await response.json()).records;for(const department of [...new Set(careData.map(r=>r.department))].sort()){const option=document.createElement('option');option.value=department;option.textContent=department;id('care-department').append(option);}for(const control of ['care-department','care-month'])id(control).addEventListener('change',renderCare);id('care-reset').addEventListener('click',()=>{id('care-department').value='';id('care-month').value='';renderCare();});renderCare();}
startCare().catch(()=>{id('care-metrics').innerHTML='<p class="empty-state">The project records could not be loaded. Refresh to try again.</p>';});
