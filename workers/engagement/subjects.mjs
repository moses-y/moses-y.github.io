// Only published slugs may become counter keys. Never store arbitrary event text.
import {readdirSync, writeFileSync} from 'node:fs';
const subjects = {};
for (const section of ['blog','insights','case-studies']) {
  subjects[section] = readdirSync(new URL(`../../${section}/`, import.meta.url))
    .filter(name => name.endsWith('.html') && name !== 'index.html').map(name => name.slice(0,-5));
}
writeFileSync(new URL('subjects.json', import.meta.url), JSON.stringify(subjects));
