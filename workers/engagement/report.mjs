import {page} from './dashboard/page.mjs';
import {properties} from './properties.mjs';
export async function report(request, env) {
  const auth = request.headers.get('Authorization') || '';
  const encode = value => new TextEncoder().encode(value);
  const digest = value => crypto.subtle.digest('SHA-256', encode(value));
  if (!env.REPORT_PASSWORD || !crypto.subtle.timingSafeEqual(
    await digest(auth), await digest('Basic ' + btoa('owner:' + env.REPORT_PASSWORD)))) {
    return new Response(null, {status:401, headers:{'WWW-Authenticate':'Basic realm="Engagement"','Cache-Control':'no-store'}});
  }
  const url = new URL(request.url);
  const headers = {'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff',
    'Referrer-Policy':'no-referrer','Content-Type':'text/html; charset=utf-8'};
  const nonce = crypto.randomUUID();
  headers['Content-Security-Policy'] = `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'`;
  const sources = properties.filter(p => env[p.binding]);
  const active = sources.find(p => p.id === (url.searchParams.get('site') || 'portfolio'));
  if (!active) return new Response('Unknown property',{status:404,headers});
  if (url.pathname === '/report') return new Response(page(nonce,sources),{headers});
  const days = Number(url.searchParams.get('days'));
  const span = [1,7,30].includes(days) ? days : 7;
  const db = env[active.binding];
  if (url.pathname === '/report/data') {
    const today = new Date().toISOString().slice(0,10);
    const {results} = await db.prepare(`SELECT day,section,action,subject,hits FROM counts
      WHERE day BETWEEN date(?,?) AND ? ORDER BY day DESC, hits DESC`)
      .bind(today,`-${2*span-1} days`,today).all();
    return Response.json({today,span,results},{headers:{...headers,'Content-Type':'application/json'}});
  }
  const {results} = await db.prepare(`SELECT section,action,subject,SUM(hits) AS total FROM counts
    WHERE day >= date('now', ?) GROUP BY section,action,subject ORDER BY total DESC,section,action,subject`)
    .bind(`-${span-1} days`).all();
  const escape = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;');
  function table(agent) {
    const rows = results.filter(r => (r.section === 'agent') === agent);
    if (!rows.length) return '<p>No reports in this period.</p>';
    return `<table><thead><tr><th>Section<th>Action<th>Content<th>Count</tr></thead><tbody>${rows.map(r =>
      `<tr>${[r.section,r.action,r.subject || 'All',r.total].map(v => `<td>${escape(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }
  return new Response(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Estate engagement</title><style>body{color-scheme:light dark;background:Canvas;color:CanvasText;font:16px/1.5 system-ui;max-width:60rem;margin:auto;padding:4vw}table{width:100%;border-collapse:collapse;text-align:left;overflow-wrap:anywhere}td,th{padding:1%;border-bottom:1px solid GrayText}tr>:last-child{text-align:right;font-variant-numeric:tabular-nums}</style>
    <a href="/report?site=${active.id}&days=${span}">Dashboard</a><h1>${active.name} · Raw totals</h1><nav><a href="?site=${active.id}&days=1">Today</a> / <a href="?site=${active.id}&days=7">7 days</a> / <a href="?site=${active.id}&days=30">30 days</a></nav>
    <p>${span} UTC calendar day(s), including today. Counts are events, not people or verified identities.</p>
    <h2>Browser activity</h2>${table(false)}<h2>Voluntary agent reports</h2>${table(true)}`,
    {headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store',
      'Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'"}});
}
