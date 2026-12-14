// A single nonce-authorized script. No remote assets or analytics on this page.
export const client = String.raw`
'use strict';
const $ = id => document.getElementById(id);
const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const fmt = n => n.toLocaleString('en-US');
const views = {
  Overview: [null,['load','engaged','repository','github'],'Browser activity only. Engaged pages recorded inputs at least 15 seconds apart.'],
  'Code Graph': [['graph'],['load','render','repository','module'],'Repository focus includes deep links. Module counts are per repository per page.'],
  Tours: [['graph'],['tour-start','tour-complete'],'Completion requires viewing every stop in a repository.'],
  Content: [['blog','insights','case-studies'],['load','halfway','end','engaged'],'Scroll depth measures page position, not reading comprehension.'],
  Narration: [['blog','insights'],['play','finished'],'Playback milestones, not time listened.'],
  'Contact & links': [null,['contact','resume','github','navigate'],'Clicks only. Bookings and form submissions are not measured.'],
  'AI agents': [['agent'],['data-read'],'Voluntary reports only. Static file reads are not observed. These identities are not verified.']
};
const labels = {load:'Page loads',engaged:'Engaged pages',repository:'Repository opens',github:'GitHub clicks',
  render:'Graph renders',module:'Module exploration','tour-start':'Tours started','tour-complete':'Tours completed',
  halfway:'Halfway reached',end:'End reached',play:'Audio started',finished:'Audio ended',contact:'Email clicks',
  resume:'Résumé clicks',navigate:'Internal links','data-read':'Reported reads'};
const params = new URLSearchParams(location.search);
$('site').value = params.get('site') || 'portfolio';
let span = [1,7,30].includes(+params.get('days')) ? +params.get('days') : 7;
let view = 'Overview', data, days, current, request=0;
const explorer=dataTable($('explorer'),{
  title:'Event explorer',sort:[['hits',-1]],filename:()=>$('site').value+'-'+view+'-'+days.at(-1),
  columns:[{key:'day',label:'Date',filter:true},{key:'section',label:'Section',filter:true},
    {key:'action',label:'Event',filter:true},{key:'subject',label:'Content',link:r=>{
      if(!r.subject||$('site').value!=='portfolio')return;
      const folder=r.section==='graph'?'blog':r.section;
      if(['blog','case-studies','insights'].includes(folder))return 'https://moses-y.github.io/'+folder+'/'+encodeURIComponent(r.subject)+'.html';
    }},{key:'hits',label:'Count'}]
});
const sum = rows => rows.reduce((s,r)=>s+r.hits,0);
const dateLabel = day => new Date(day).toLocaleDateString('en-GB',{month:'short',day:'numeric',timeZone:'UTC'});
function draw() {
  if (!data) return;
  const [sections,actions,note] = views[view];
  const selected = data.results.filter(r => (sections ? sections.includes(r.section) : r.section !== 'agent') &&
    (['Overview','Code Graph','Content'].includes(view) || actions.includes(r.action)));
  current = selected.filter(r=>r.day>=days[0]);
  $('title').textContent=view;
  $('note').textContent=note;
  $('nav').innerHTML=Object.keys(views).map(v=>'<button aria-pressed="'+(v===view)+'">'+esc(v)+'</button>').join('');
  $('metrics').style.gridTemplateColumns='repeat(auto-fit,minmax(min(100%,145px),1fr))';
  $('metrics').innerHTML=actions.map(a=>{
    const n=sum(current.filter(r=>r.action===a));
    const prev=sum(selected.filter(r=>r.action===a && r.day<days[0]));
    const diff=prev ? ((n>prev?'+':'')+Math.round((n-prev)*100/prev)+'% · was '+fmt(prev)) : 'No prior events';
    return '<article>'+labels[a]+'<strong>'+fmt(n)+'</strong><small>'+diff+'</small></article>';
  }).join('');
  const metric=$('measure').value;
  $('measure').innerHTML=actions.map(a=>'<option value="'+a+'">'+labels[a]+'</option>').join('');
  if (actions.includes(metric)) $('measure').value=metric;
  chart(); rank(); explorer.update(current);
}
function chart(){
  const rows=current.filter(r=>r.action===$('measure').value);
  const values=days.map(d=>sum(rows.filter(r=>r.day===d)));
  const max=Math.max(...values);
  $('chart').innerHTML=max ? '<div class="plot"><span class="tick">'+Intl.NumberFormat('en',{notation:'compact'}).format(max)+'</span>'+
    values.map((n,i)=>'<button class="point" aria-label="'+days[i]+' · '+fmt(n)+'"><i style="height:'+100*n/max+'%"></i></button>').join('')+
    '</div><div class="axis"><span>0 · '+dateLabel(days[0])+'</span><span>'+ (span>1?dateLabel(days.at(-1)):'Today')+'</span></div>' : '<p>No events for this metric yet.</p>';
  $('daily').innerHTML='<table><tr><th>UTC day</th><th>Count</th></tr>'+days.map((d,i)=>'<tr><td>'+d+'</td><td>'+fmt(values[i])+'</td></tr>').join('')+'</table>';
}
function rank(){
  const by = view==='Overview'?'section': ['Contact & links','AI agents'].includes(view)?'action':'subject';
  const counts=new Map();
  for(const r of current) if(r[by]) counts.set(r[by],(counts.get(r[by])||0)+r.hits);
  const top=[...counts].sort((a,b)=>b[1]-a[1]).slice(0,5);
  $('rankTitle').textContent=({section:'Sections',subject:'Content',action:'Actions'})[by]+' by events';
  $('ranking').innerHTML=top.map(([name,n])=>'<div class="rank"><span>'+esc(name)+'</span><b>'+fmt(n)+'</b></div><div class="bar" style="width:'+100*n/top[0][1]+'%"></div>').join('') || '<p>No matching activity yet.</p>';
}
async function load(){
  const id=++request;
  const query='?site='+$('site').value+'&days='+span;
  $('raw').href='/report/raw'+query;
  $('status').textContent='Updating…';
  try {
    const res=await fetch('/report/data'+query,{cache:'no-store'});
    if(!res.ok) throw Error();
    const payload=await res.json();
    if(id!==request) return;
    data=payload;
    days=Array.from({length:span},(_,i)=>new Date(Date.parse(data.today)-(span-1-i)*86400000).toISOString().slice(0,10));
    draw();
    for(const b of $('dates').children) b.setAttribute('aria-pressed',+b.value===span);
    history.replaceState(null,'','/report'+query);
    $('status').textContent='Updated '+new Date().toISOString().slice(11,19)+' UTC · Auto refresh 5 min';
  } catch { if(id===request) $('status').textContent='Update failed. Refresh to retry.'; }
}
$('nav').onclick=e=>{if(e.target.tagName==='BUTTON'){view=e.target.textContent;explorer.reset();$('measure').value='';draw();}};
$('dates').onclick=e=>{if(e.target.value){span=+e.target.value;explorer.first();load();}};
$('site').onchange=()=>location.assign('/report?site='+$('site').value+'&days='+span);
$('measure').onchange=chart;
$('theme').onchange=()=>{
  const t=$('theme').value;
  document.body.className=t==='Glass'?'dark glass':t==='Dark'||(t==='System'&&matchMedia('(prefers-color-scheme:dark)').matches)?'dark':'';
};
$('theme').onchange(); $('refresh').onclick=load;
setInterval(()=>{if(!document.hidden)load();},300000);load();`;
