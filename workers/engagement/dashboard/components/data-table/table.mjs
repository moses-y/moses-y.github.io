import {model} from './model.mjs';
export const tableScript = model + String.raw`
function dataTable(root,{title,columns,sort,filename,source=localRows}) {
  const sizes=[10,25,50,100,250];
  const pref='table:v1:'+root.id;
  const keys=columns.map(c=>c.key);
  let saved={};
  try {saved=JSON.parse(localStorage.getItem(pref))||{};} catch {}
  const state={page:0,size:sizes.includes(saved.size)?saved.size:25,filters:{},term:'',sort,
    hidden:keys.filter(k=>saved.hidden?.includes(k)),density:saved.density||'Comfortable'};
  if(state.hidden.length===keys.length) state.hidden=[];
  try {Object.assign(state,JSON.parse(sessionStorage.getItem(pref))||{});} catch {}
  let rows=[],result;
  const find=q=>root.querySelector(q);
  const options=items=>items.map(v=>'<option>'+esc(v)+'</option>').join('');
  root.classList.add('dt');
  root.innerHTML='<div class="row"><h2>'+esc(title)+'</h2><button class="expand">Expand</button>'+
    '<select aria-label="Export scope" class="scope"><option>All matches</option><option>Current page</option></select><button data-format="csv">CSV</button><button data-format="json">JSON</button></div>'+
    '<div class="row controls"><input type="search" placeholder="Search records" aria-label="Search records">'+
    columns.filter(c=>c.filter).map(c=>'<select data-key="'+c.key+'" aria-label="Filter by '+esc(c.label)+'"></select>').join('')+
    '<select aria-label="Row density" class="density">'+options(['Compact','Comfortable','Spacious'])+'</select><button class="clear">Clear filters</button></div>'+
    '<details><summary>Columns</summary><div class="row">'+columns.map(c=>'<label><input type="checkbox" value="'+c.key+'"> '+esc(c.label)+'</label>').join('')+'</div></details>'+
    '<div class="scroll"><table><thead></thead><tbody></tbody></table></div>'+
    '<div class="row"><label>Rows per page <select class="size">'+options(sizes)+'</select></label><small class="range" role="status"></small>'+
    '<div class="row pager"></div><form><label>Go to <input type="number" min="1" required></label></form></div>';
  const search=find('[type=search]'), jump=find('[type=number]'), size=find('.size');
  search.value=state.term; size.value=state.size;find('.density').value=state.density;
  function render(reset=false){
    if(reset) state.page=0;
    result=source(rows,columns,state);
    const {page,pages,visible,matches,offset}=result;
    state.page=page;
    const {term,filters,sort,hidden,density,size}=state;
    try {
      localStorage.setItem(pref,JSON.stringify({size,hidden,density}));
      sessionStorage.setItem(pref,JSON.stringify({term,filters,sort}));
    } catch {}
    root.dataset.density=density;
    const shown=columns.filter(c=>!hidden.includes(c.key));
    root.querySelectorAll('[type=checkbox]').forEach(box=>{
      box.checked=!hidden.includes(box.value);box.disabled=box.checked&&shown.length===1;
    });
    find('thead').innerHTML='<tr>'+shown.map(c=>{
      const i=sort.findIndex(s=>s[0]===c.key);
      const arrow=i<0?'':(sort[i][1]>0?' ↑':' ↓')+(sort.length>1?i+1:'');
      return '<th scope="col"><button title="Shift-click to sort by multiple columns" value="'+c.key+'">'+esc(c.label)+arrow+'</button></th>';
    }).join('')+'</tr>';
    find('tbody').innerHTML=visible.map(r=>'<tr>'+shown.map(c=>{
      const label=esc(r[c.key]??'')||'All';const href=c.link?.(r);
      return '<td>'+(href?'<a target="_blank" rel="noopener noreferrer" href="'+esc(href)+'">'+label+'</a>':label)+'</td>';
    }).join('')+'</tr>').join('')||'<tr><td colspan="'+shown.length+'">No matching records</td></tr>';
    find('.range').textContent=matches.length?(offset+1)+'–'+(offset+visible.length)+' of '+matches.length:'0 records';
    const button=(p,text,label,disabled=false)=>'<button value="'+p+'" aria-label="'+label+'" '+(disabled?'disabled':'')+(p===page&&label.startsWith('Page ')?' aria-current="page"':'')+'>'+text+'</button>';
    let html=button(0,'«','First',!page)+button(page-1,'‹','Previous',!page);
    let last=-1;
    for(const p of [...new Set([0,page-1,page,page+1,pages-1])].filter(p=>p>=0&&p<pages).sort((a,b)=>a-b)){
      if(p-last>1) html+='…';
      html+=button(p,p+1,'Page '+(p+1),p===page);last=p;
    }
    find('.pager').innerHTML=html+button(page+1,'›','Next',page===pages-1)+button(pages-1,'»','Last',page===pages-1);
    jump.max=pages;jump.value=page+1;jump.disabled=pages===1;
    root.querySelectorAll('[data-format]').forEach(b=>b.disabled=!matches.length);
    if(reset) find('.scroll').scrollTop=0;
  }
  function go(p){state.page=p;render();find('.scroll').scrollTop=0;}
  find('.pager').onclick=e=>{if(e.target.matches('button'))go(+e.target.value);};
  find('form').onsubmit=e=>{e.preventDefault();go(+jump.value-1);};
  size.onchange=()=>{const first=state.page*state.size;state.size=+size.value;go(Math.floor(first/state.size));};
  search.oninput=()=>{state.term=search.value;render(true);};
  find('thead').onclick=e=>{
    const key=e.target.value;if(!key)return;
    const old=state.sort.find(s=>s[0]===key);
    if(e.shiftKey&&old)old[1]*=-1;
    else state.sort=[...(e.shiftKey?state.sort:[]),[key,old?-old[1]:1]];
    render(true);
  };
  find('.density').onchange=e=>{state.density=e.target.value;render();};
  find('details').onchange=()=>{state.hidden=[...root.querySelectorAll('input[type=checkbox]:not(:checked)')].map(b=>b.value);render();};
  find('.clear').onclick=()=>{state.term=search.value='';state.filters={};update(rows);render(true);};
  find('.expand').onclick=e=>{e.target.textContent=root.classList.toggle('expanded')?'Collapse':'Expand';};
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('expanded'))find('.expand').click();});
  root.querySelectorAll('[data-format]').forEach(b=>b.onclick=()=>downloadRows(find('.scope').selectedIndex?result.visible:result.matches,
    keys.filter(k=>!state.hidden.includes(k)),b.dataset.format,filename()));
  function update(next){
    rows=next;
    root.querySelectorAll('[data-key]').forEach(select=>{
      const key=select.dataset.key;
      const values=[...new Set(rows.map(r=>r[key]))].sort();
      if(state.filters[key]&&!values.includes(state.filters[key]))values.push(state.filters[key]);
      select.innerHTML='<option value="">All '+esc(columns.find(c=>c.key===key).label.toLowerCase())+'s</option>'+options(values);
      select.value=state.filters[key]||'';
      select.onchange=()=>{state.filters[key]=select.value;render(true);};
    });
    render();
  }
  return {update,first:()=>state.page=0,reset:()=>{state.page=0;state.filters={};state.term=search.value='';}};
}
`;
