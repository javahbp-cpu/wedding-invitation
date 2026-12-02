'use strict';
const find = id => document.getElementById(id);
const labels = {groom:'男方 · 上京村',bride:'女方 · 陈家山村',both:'两边都参加'};
const dates = new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
let password='', receipts=[],requestNumber=0;
function logout(){
 requestNumber++;password='';receipts=[];find('rows').replaceChildren();find('book').hidden=true;find('login').hidden=false;find('password').value='';find('notice').textContent='';find('password').focus()
}
function visibleRows(){
 const side=find('filter').value;
 return receipts.filter(row=>side==='all'||row.side===side||(side!=='both'&&row.side==='both'))
}
function render(){
 const sums={bride:0,groom:0,total:0};
 for(const row of receipts){
  sums.total+=row.count;
  if(row.side!=='bride')sums.groom+=row.count;
  if(row.side!=='groom')sums.bride+=row.count;
 }
 for(const [key,value] of Object.entries(sums))find(key).textContent=value;
 const visible=visibleRows(),fragment=document.createDocumentFragment();
 for(const row of visible){
  const tr=document.createElement('tr');
  for(const value of [row.guest,labels[row.side],row.count,dates.format(new Date(row.updated))]){
   const td=document.createElement('td');td.textContent=value;tr.append(td)
  }
  fragment.append(tr)
 }
 find('rows').replaceChildren(fragment);find('empty').hidden=visible.length>0;
 find('result-count').textContent='当前名单共 '+visible.length+' 份回执，'+visible.reduce((sum,r)=>sum+r.count,0)+' 人。';
 find('export').disabled=!visible.length
}
async function refresh(){
 const version=++requestNumber;find('notice').textContent='正在读取回执…';
 try{
  const res=await fetch(weddingApiUrl('/api/admin/receipts'),{headers:{Authorization:'Bearer '+password},cache:'no-store'});
  if(version!==requestNumber)return;
  if(res.status===401){logout();find('notice').textContent='管理口令不正确。';return}
  if(!res.ok)throw Error();
  const result=await res.json();if(version!==requestNumber)return;
  receipts=result.rows;find('password').value='';find('book').hidden=false;find('login').hidden=true;find('notice').textContent='';render()
 }catch{if(version===requestNumber)find('notice').textContent='本次读取失败，请重试。'}
}
find('login').onsubmit=e=>{e.preventDefault();password=find('password').value.trim();refresh()};
find('logout').onclick=logout;find('refresh').onclick=refresh;find('filter').onchange=render;
find('export').onclick=()=>{
 const cell=value=>{let s=String(value);if(/^[\s\uFEFF]*[=+@\-]/u.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};
 const rows=[['姓名','宴席','人数','更新时间（北京时间）'],...visibleRows().map(r=>[r.guest,labels[r.side],r.count,dates.format(new Date(r.updated))])];
 const blob=new Blob(['\uFEFF'+rows.map(r=>r.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
 const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='婚宴回执-'+(labels[find('filter').value]||'全部')+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1500)
};
