(function(root){
 'use strict';
 const mean=values=>values.length?values.reduce((a,b)=>a+b,0)/values.length:null;
 function filter(records,selection={}){return records.filter(r=>(!selection.department||r.department===selection.department)&&(!selection.month||r.month===selection.month));}
 function summary(records){
  const attended=records.filter(r=>r.status==='Attended'),noShows=records.filter(r=>r.status==='No-show').length,cancelled=records.filter(r=>r.status==='Cancelled').length,nonCancelled=attended.length+noShows;
  const waits=attended.map(r=>r.wait).filter(Number.isFinite),feedback=attended.map(r=>r.satisfaction).filter(Number.isFinite),over30=waits.filter(w=>w>30).length;
  return{appointments:records.length,attended:attended.length,noShows,cancelled,nonCancelled,noShowRate:nonCancelled?noShows/nonCancelled:null,avgWait:mean(waits),waitCount:waits.length,over30,over30Rate:attended.length?over30/attended.length:null,avgScore:mean(feedback),responses:feedback.length};
 }
 function byDepartment(records){return [...new Set(records.map(r=>r.department))].sort().map(department=>({department,...summary(records.filter(r=>r.department===department))}));}
 const api={filter,summary,byDepartment};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.CareCore=api;
})(typeof window!=='undefined'?window:globalThis);
