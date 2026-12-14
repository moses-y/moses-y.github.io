import subjects from './subjects.json' with {type:'json'};
import {report} from './report.mjs';
const origin = 'https://moses-y.github.io';
const common = ['load','engaged','github','navigate'];
const article = ['halfway','end','play','finished'];
const actions = new Map(Object.entries({
  home:['resume','contact'], projects:['search','filter'], report:['section'],
  graph:['render','repository','module','tour-start','tour-complete','search'],
  blog:article, insights:article, 'case-studies':article
}));
function valid(section, action, subject) {
  const allowed = actions.get(section);
  if (!allowed || ![...common,...allowed].includes(action)) return false;
  if (section === 'graph' && ['repository','module','tour-start','tour-complete'].includes(action)) {
    return subjects.blog.includes(subject);
  }
  if (subjects[section]) return !subject || subjects[section].includes(subject);
  return !subject;
}
export default {async fetch(req, env) {
  const path = new URL(req.url).pathname;
  if (req.method === 'GET' && ['/report','/report/raw','/report/data'].includes(path)) return report(req,env);
  const agent = path === '/agent';
  if (req.method !== 'POST' || (!agent && path !== '/event')) return new Response(null,{status:404});
  if (!agent && req.headers.get('Origin') !== origin) return new Response(null,{status:403});
  const size = Number(req.headers.get('Content-Length'));
  if (!size || size > 256) return new Response(null,{status:413});
  const body = await req.text();
  const [section,action,subject,...extra] = body.split('|');
  if (agent ? body !== 'agent|data-read|' : extra.length || subject === undefined || !valid(section,action,subject)) {
    return new Response(null,{status:400});
  }
  // Transient rate-limit key only, never written to D1.
  const limit = await env.LIMIT.limit({key:req.headers.get('CF-Connecting-IP') || 'local'});
  if (!limit.success) return new Response(null,{status:429});
  await env.DB.prepare(`INSERT INTO counts(day,section,action,subject) VALUES(date('now'),?,?,?)
    ON CONFLICT(day,section,action,subject) DO UPDATE SET hits=hits+1`).bind(section,action,subject).run();
  return new Response(null,{status:204,headers:{'Access-Control-Allow-Origin':origin}});
}};
