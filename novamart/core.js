(function(root){
 'use strict';
 const questions=[
  [1,'Sales','Which products generate the highest revenue?','Supported'],
  [2,'Sales','Which regions contribute the highest sales?','Supported'],
  [3,'Sales','Which stores consistently underperform?','Limited'],
  [4,'Sales','Which months have the strongest sales?','Supported'],
  [5,'Profitability','Which products generate the highest profit?','Supported'],
  [6,'Profitability','Which products have high revenue but poor margins?','Supported'],
  [7,'Profitability','Which categories lose money?','Supported'],
  [8,'Profitability','Which discounts reduce profitability?','Limited'],
  [9,'Customers','Who are the highest-value customers?','Supported'],
  [10,'Customers','Which cities purchase most frequently?','Supported'],
  [11,'Customers','Which customer segment spends the most?','Limited'],
  [12,'Customers','Which payment methods are most common?','Limited'],
  [13,'Inventory','Which products are frequently out of stock?','Limited'],
  [14,'Inventory','Which items are overstocked?','Limited'],
  [15,'Inventory','Which categories require reordering?','Limited'],
  [16,'Inventory','Which warehouse has inventory inefficiencies?','Unavailable'],
  [17,'Sales team','Which sales representatives perform best?','Supported'],
  [18,'Sales team','Which sales representatives require coaching?','Unavailable'],
  [19,'Sales team','Which stores need more staff?','Unavailable']
 ].map(([id,category,text,status])=>({id,category,text,status}));
 const sum=(rows,key)=>rows.reduce((s,r)=>s+(Number(r[key])||0),0);
 const distinct=(rows,key)=>new Set(rows.map(r=>r[key])).size;
 function metrics(rows){const sales=sum(rows,'sales'),profit=sum(rows,'profit'),orders=distinct(rows,'id');return{sales,profit,orders,quantity:sum(rows,'quantity'),customers:distinct(rows,'customer'),products:distinct(rows,'product'),margin:sales?profit/sales:null,aov:orders?sales/orders:null};}
 function filterOrders(rows,filters){return rows.filter(r=>Object.entries(filters).every(([key,value])=>!value||r[key]===value));}
 function filterInventory(rows,filters){return rows.filter(r=>!filters.category||r.category===filters.category);}
 function group(rows,key,sort='sales'){const map=new Map();for(const row of rows){const k=row[key];if(!map.has(k))map.set(k,[]);map.get(k).push(row);}return [...map].map(([key,items])=>({key,items,...metrics(items),months:distinct(items,'month')})).sort((a,b)=>(b[sort]||0)-(a[sort]||0)||String(a.key).localeCompare(String(b.key),undefined,{numeric:true}));}
 function descriptive(values){
  const a=values.filter(Number.isFinite).slice().sort((x,y)=>x-y),n=a.length;
  if(!n)return{count:0,sum:0,mean:null,median:null,modes:[],min:null,max:null,range:null,variance:null,sd:null,se:null,skewness:null,kurtosis:null};
  const total=a.reduce((s,x)=>s+x,0),mean=total/n,median=n%2?a[(n-1)/2]:(a[n/2-1]+a[n/2])/2;
  const frequencies=new Map();a.forEach(x=>frequencies.set(x,(frequencies.get(x)||0)+1));const frequency=Math.max(...frequencies.values()),modes=frequency>1?[...frequencies].filter(([,f])=>f===frequency).map(([x])=>x):[];
  const variance=n>1?a.reduce((s,x)=>s+(x-mean)**2,0)/(n-1):null,sd=variance===null?null:Math.sqrt(variance),se=sd===null?null:sd/Math.sqrt(n);
  const skewness=n>2&&sd>0?n/((n-1)*(n-2))*a.reduce((s,x)=>s+((x-mean)/sd)**3,0):null;
  const kurtosis=n>3&&sd>0?n*(n+1)/((n-1)*(n-2)*(n-3))*a.reduce((s,x)=>s+((x-mean)/sd)**4,0)-3*(n-1)**2/((n-2)*(n-3)):null;
  return{count:n,sum:total,mean,median,modes,min:a[0],max:a[n-1],range:a[n-1]-a[0],variance,sd,se,skewness,kurtosis};
 }
 const api={questions,sum,distinct,metrics,filterOrders,filterInventory,group,descriptive};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.NovaCore=api;
})(typeof window!=='undefined'?window:globalThis);
