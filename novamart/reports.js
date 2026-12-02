(function(root){
 'use strict';
 const core=NovaCore;
 const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const format=(value,decimals=2)=>value==null?'—':new Intl.NumberFormat('en-NG',{minimumFractionDigits:decimals,maximumFractionDigits:decimals}).format(value);
 const currency=value=>value==null?'—':'₦'+format(value);
 const percent=value=>value==null?'—':format(value*100)+'%';
 const el=id=>document.getElementById(id);
 let source,data,tab='descriptive',rows=[],filters={},measure='sales',qualityStatus='',qualitySearch='';
 const titles={descriptive:'Descriptive Statistics & Business Summary',limitations:'Analysis Limitations & Business Recommendations',insights:'Key Insights',quality:'Data Quality Log',statistical:'Statistical Summary',business:'Key Business Summary'};
 const measures={sales:'Sales amount',profit:'Profit',quantity:'Quantity ordered'};
 function dataTable(headers,values,className=''){
  return '<div class="report-table-wrap '+className+'"><table><thead><tr>'+headers.map(h=>'<th scope="col">'+escape(h)+'</th>').join('')+'</tr></thead><tbody>'+values.map(r=>'<tr>'+r.map((v,i)=>'<'+(i?'td':'th scope="row"')+'>'+escape(v)+'</'+(i?'td':'th')+'>').join('')+'</tr>').join('')+'</tbody></table></div>';
 }
 function header(full=false){
  const active=Object.values(filters).filter(Boolean);
  return '<div class="report-panel-heading"><div><div class="eyebrow">PROJECT REPORT / '+(Object.keys(titles).indexOf(tab)+1)+' OF 6</div><h2>'+titles[tab]+'</h2></div><span class="badge '+(full?'limited':'supported')+'">'+(full?'Full workbook':'Selected sales')+'</span></div><p class="report-scope">'+(full?'Workbook-wide findings · sales filters do not change this section.':rows.length+' recorded order'+(rows.length===1?'':'s')+' · '+(active.length?escape(active.join(' / ')):'full sales sample')+' · sales filters apply.')+'</p>';
 }
 function summary(){
  const m=core.metrics(rows),s=core.descriptive(rows.map(r=>r.sales));
  if(!rows.length)return '<p class="report-narrative">No recorded orders match your selected sales filters. Reset one or more filters to view the business summary.</p>';
  return '<p class="report-narrative">This selection generated <strong>'+currency(m.sales)+'</strong> in sales and <strong>'+currency(m.profit)+'</strong> in profit across <strong>'+m.orders+' orders</strong>, at a <strong>'+percent(m.margin)+'</strong> weighted profit margin. Average order value is <strong>'+currency(m.aov)+'</strong>; the median is <strong>'+currency(s.median)+'</strong>.</p>';
 }
 function descriptive(){
  const stats=Object.fromEntries(Object.keys(measures).map(k=>[k,core.descriptive(rows.map(r=>r[k]))]));
  const definitions=[['Mean','mean'],['Standard error','se'],['Median','median'],['Mode','modes'],['Standard deviation (sample)','sd'],['Sample variance (₦² / units²)','variance'],['Excess kurtosis','kurtosis'],['Skewness','skewness'],['Range','range'],['Minimum','min'],['Maximum','max'],['Sum','sum'],['Count','count']];
  const values=definitions.map(([label,key])=>[label,...Object.keys(measures).map(k=>{
   const value=stats[k][key];if(key==='modes')return value.length?value.map(v=>k==='quantity'?format(v,0):currency(v)).join(', '):'No repeated value';
   if(key==='count')return format(value,0);
   if(['variance','skewness','kurtosis'].includes(key))return format(value);
   return k==='quantity'?format(value,key==='sum'||key==='min'||key==='max'||key==='range'?0:2):currency(value);
  })]);
  return header()+summary()+dataTable(['Statistic','Sales amount (₦)','Profit (₦)','Quantity (units)'],values,'descriptive-table')+'<div class="report-method"><b>Reading the table</b><p>Standard deviation and variance use the sample formula (n − 1). Skewness is adjusted sample skewness; kurtosis is sample excess kurtosis, matching Excel’s SKEW and KURT conventions. Standard error = sample standard deviation ÷ √n. Variance uses squared units.</p><p>“—” means unavailable: dispersion needs at least 2 orders, skewness 3, and kurtosis 4; shape measures also require nonzero variation. All tied modes are shown. These are descriptive results, not proof that the sample represents the whole business.</p></div>';
 }
 function limitations(){
  return header(true)+'<p class="report-intro">Each limitation is paired with the evidence needed for a sound business decision.</p><div class="limitation-cards">'+source.limitations.map((r,i)=>'<article class="limitation-card"><div class="limitation-card-title"><span>'+String(i+1).padStart(2,'0')+'</span><h3>'+escape(r.area)+'</h3><span class="badge limited">Evidence limited</span></div><div class="limitation-columns"><div><h4>Analysis limitation</h4><p>'+escape(r.limitation)+'</p></div><div><h4>Business recommendation</h4><p>'+escape(r.recommendation)+'</p></div></div></article>').join('')+'</div><div class="report-method"><b>Before acting on inventory</b><p>Reconcile negative balances before ordering. A stockout flag is not verified availability, and a stock surplus above the reorder level is not proof of overstocking.</p></div>';
 }
 function insights(){
  return header(true)+'<p class="report-intro">Established findings from the workbook’s Statistics & Business Summary sheet.</p><div class="insight-grid">'+source.insights.map((r,i)=>'<article class="insight-card"><span class="insight-index">INSIGHT '+String(i+1).padStart(2,'0')+'</span><h3>'+escape(r.title)+'</h3><p>'+escape(r.text)+'</p></article>').join('')+'</div><div class="recommendation-box"><h3>Business actions from these insights</h3><ul>'+source.recommendations.map(t=>'<li>'+escape(t)+'</li>').join('')+'</ul><p class="chart-note">Discount findings describe an association; they do not isolate a causal effect. Use the 19-question explorer for detailed filtered comparisons.</p></div>';
 }
 function quality(){
  const unresolved=source.qualityLog.filter(r=>r.status!=='Passed').length;
  return header(true)+'<div class="quality-summary"><span><strong>'+source.qualityLog.length+'</strong> log entries</span><span><strong>'+unresolved+'</strong> unresolved / monitored</span><span><strong>'+(source.qualityLog.length-unresolved)+'</strong> passed check</span></div><p class="report-intro">Source statuses and affected-record descriptions are retained as logged. Counts refer to their source tables, not the filtered sales selection.</p><div class="quality-controls"><label>Search the log<input id="quality-search" type="search" placeholder="Table, field, issue or resolution" value="'+escape(qualitySearch)+'"></label><label>Status<select id="quality-status"><option value="">All statuses</option>'+[...new Set(source.qualityLog.map(r=>r.status))].map(s=>'<option'+(s===qualityStatus?' selected':'')+'>'+escape(s)+'</option>').join('')+'</select></label></div><p id="quality-count" class="quality-count" aria-live="polite"></p><div id="quality-results"></div><p class="chart-note">“30 unique IDs” describes a passed duplicate check, not 30 defects. Record counts across issues overlap and should not be added together. Unknown payment methods are discussed in the evidence notes but are not added as a new entry to the source log.</p>';
 }
 function qualityRows(){
  const selected=source.qualityLog.filter(r=>(!qualityStatus||r.status===qualityStatus)&&(!qualitySearch||Object.values(r).join(' ').toLowerCase().includes(qualitySearch.toLowerCase())));
  el('quality-count').textContent=selected.length+' of '+source.qualityLog.length+' source log entries';
  el('quality-results').innerHTML=selected.length?dataTable(['Source table / field','Issue / check result','Affected records','Resolution / follow-up','Status'],selected.map(r=>[r.table+' / '+r.column,r.issue+' · '+r.check,r.affected,r.resolution,r.status]),'quality-table'):'<p class="empty">No log entries match. Change the search or status filter.</p>';
 }
 function statistical(){
  return header()+'<div class="statistical-selector"><label>Measure<select id="statistical-measure">'+Object.entries(measures).map(([k,v])=>'<option value="'+k+'"'+(measure===k?' selected':'')+'>'+v+'</option>').join('')+'</select></label><p>Interpret the centre, spread and shape of the selected order records.</p></div><div id="statistical-body"></div>';
 }
 function statisticalBody(){
  const s=core.descriptive(rows.map(r=>r[measure])),unit=measure==='quantity'?v=>format(v):currency;
  if(!s.count){el('statistical-body').innerHTML='<p class="empty">No recorded orders match these filters. Summary measures are unavailable.</p>';return;}
  const centre=s.mean>s.median?'The mean exceeds the median, consistent with larger values lifting the average.':s.mean<s.median?'The mean is below the median, consistent with smaller values pulling the average down.':'The mean and median are equal in this selection.';
  const skew=s.skewness==null?'Skewness is unavailable for this selection.':s.skewness>0?'Positive skewness indicates a longer tail towards higher values in this sample.':s.skewness<0?'Negative skewness indicates a longer tail towards lower values in this sample.':'Calculated skewness is zero in this sample.';
  const notes=[['Centre','Mean '+unit(s.mean)+' · median '+unit(s.median),centre],['Spread','Range '+unit(s.min)+' to '+unit(s.max),s.sd==null?'Sample standard deviation needs at least two records.':'Sample standard deviation is '+unit(s.sd)+'. This measures the spread of recorded values around their mean.'],['Skewness',format(s.skewness),skew],['Tail shape','Excess kurtosis '+format(s.kurtosis),s.kurtosis==null?'Excess kurtosis requires at least four records with nonzero variation.':'Excess kurtosis uses a normal-distribution reference of zero. This measure alone does not establish normality.']];
  el('statistical-body').innerHTML='<div class="insight-grid statistical-cards">'+notes.map(([title,value,text])=>'<article class="insight-card"><span class="insight-index">'+escape(title.toUpperCase())+'</span><h3>'+escape(value)+'</h3><p>'+escape(text)+'</p></article>').join('')+'</div><div class="report-method"><b>'+s.count+' recorded order'+(s.count===1?'':'s')+' · '+escape(measures[measure])+'</b><p>Sum: '+unit(s.sum)+'. Standard error: '+unit(s.se)+'. The sample may be incomplete, and filter selections can be very small. These statistics describe the available observations and do not establish future performance or statistical significance.</p></div>';
 }
 function business(){
  const m=core.metrics(rows),n=m.orders;
  const values=[['Total sales',currency(m.sales),'Sum of validated transaction revenue'],['Total profit',currency(m.profit),'Sum of validated revenue less recorded cost'],['Profit margin',percent(m.margin),'Total profit ÷ total sales'],['Total orders',format(n,0),'Distinct order IDs'],['Purchasing customers',format(m.customers,0),'Distinct customer IDs with selected orders'],['Products sold',format(m.products,0),'Distinct product IDs with selected orders'],['Quantity ordered',format(m.quantity,0),'Sum of ordered units'],['Average sales per order',currency(m.aov),'Sales ÷ distinct orders'],['Average profit per order',currency(n?m.profit/n:null),'Profit ÷ distinct orders'],['Average quantity per order',n?format(m.quantity/n):'—','Quantity ÷ distinct orders']];
  return header()+summary()+dataTable(['Business metric','Selected value','Definition'],values,'business-table')+'<div class="report-method"><b>Business interpretation</b><p>Use revenue, profit and margin together when reviewing the selection. A higher sales total does not by itself mean a better margin. Counts of purchasing customers and products sold differ from the size of the master tables.</p><p>For workbook-wide management findings, open Key Insights. For evidence gaps and the information to collect next, open Analysis Limitations & Business Recommendations.</p></div>';
 }
 function render(newRows,newFilters){
  rows=newRows;filters=newFilters;if(!source)return;
  const panel=el('report-panel');panel.setAttribute('aria-labelledby','tab-'+tab);
  panel.innerHTML=({descriptive,limitations,insights,quality,statistical,business}[tab])();
  if(tab==='quality'){
   qualityRows();el('quality-search').addEventListener('input',e=>{qualitySearch=e.target.value;qualityRows();});el('quality-status').addEventListener('change',e=>{qualityStatus=e.target.value;qualityRows();});
  }
  if(tab==='statistical'){
   statisticalBody();el('statistical-measure').addEventListener('change',e=>{measure=e.target.value;statisticalBody();});
  }
 }
 function activate(button){
  tab=button.dataset.reportTab;document.querySelectorAll('[data-report-tab]').forEach(b=>{const on=b===button;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;});render(rows,filters);
 }
 function init(report,records){
  source=report;data=records;rows=data.orders;
  const tabs=[...document.querySelectorAll('[data-report-tab]')];tabs.forEach((b,i)=>{b.addEventListener('click',()=>activate(b));b.addEventListener('keydown',e=>{let index;if(e.key==='ArrowRight')index=(i+1)%tabs.length;if(e.key==='ArrowLeft')index=(i-1+tabs.length)%tabs.length;if(e.key==='Home')index=0;if(e.key==='End')index=tabs.length-1;if(index!==undefined){e.preventDefault();tabs[index].focus();activate(tabs[index]);}});});
 }
 root.NovaReport={init,render};
})(window);
