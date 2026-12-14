import {tableStyles} from './components/data-table/styles.mjs';
import {tableScript} from './components/data-table/table.mjs';
import {properties} from '../properties.mjs';
import {styles} from './styles.mjs';
import {client} from './client.mjs';
export function page(nonce, sources) {
  return `<!doctype html><html lang="en"><meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1"><title>Apis AI · Analytics</title>
  <style>${styles}${tableStyles}</style><body>
  <aside><header><b class="mark">A</b> Apis AI <small>Analytics</small></header>
  <label>Property<select id="site">${properties.map(p=>`<option value="${p.id}" ${sources.includes(p)?'':'disabled'}>${p.name}${sources.includes(p)?'':' · Not connected'}</option>`).join('')}</select></label>
  <nav id="nav" aria-label="Analytics views"></nav>
  <a id="raw" href="/report/raw">Raw totals ↗</a></aside>
  <main><header><span id="status" role="status">Loading counts…</span><button id="refresh">Refresh</button>
  <select aria-label="Theme" id="theme"><option>System</option><option>Light</option><option>Dark</option><option>Glass</option></select></header>
  <section class="row"><h1 id="title">Overview</h1><div id="dates"><button value="1">Today</button><button value="7">7 days</button><button value="30">30 days</button></div></section>
  <p id="note"></p><div id="metrics"></div>
  <div class="split"><article><div class="row"><h2>Daily counts</h2><select id="measure" aria-label="Chart metric"></select></div>
  <div id="chart"></div><details><summary>Daily values</summary><div id="daily"></div></details></article>
  <article><h2 id="rankTitle">Top sections</h2><div id="ranking"></div></article></div>
  <article id="explorer"></article>
  <footer>UTC calendar days, including today. Counts are events, not unique visitors. Comparisons use the preceding period. Today is incomplete.</footer>
  </main><script nonce="${nonce}">${tableScript}${client}</script></body></html>`;
}
