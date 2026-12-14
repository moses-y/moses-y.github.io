export const model = String.raw`
function localRows(rows, columns, state) {
  const term=state.term.trim().toLowerCase();
  const matches=rows.filter(r=>columns.some(c=>String(r[c.key]).toLowerCase().includes(term)) &&
    Object.entries(state.filters).every(([k,v])=>!v || r[k]===v));
  matches.sort((a,b)=>{
    for(const [key,direction] of state.sort){
      const order=typeof a[key]==='number'?a[key]-b[key]:String(a[key]).localeCompare(String(b[key]));
      if(order) return direction*order;
    }
    return 0;
  });
  const pages=Math.max(1,Math.ceil(matches.length/state.size));
  const page=Math.max(0,Math.min(state.page,pages-1));
  const offset=page*state.size;
  return {matches,pages,page,offset,visible:matches.slice(offset,offset+state.size)};
}
function downloadRows(rows,keys,type,name){
  function csv(value){
    const text=String(value??'');
    return '"'+(/^\s*[=+@-]/.test(text)?"'":'')+text.replaceAll('"','""')+'"';
  }
  const text=type==='json'?JSON.stringify(rows.map(r=>Object.fromEntries(keys.map(k=>[k,r[k]]))),null,2):
    [keys.join(','),...rows.map(r=>keys.map(k=>csv(r[k])).join(','))].join('\r\n');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([text],{type:type==='json'?'application/json':'text/csv;charset=utf-8'}));
  a.download=name+'.'+type;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
`;
