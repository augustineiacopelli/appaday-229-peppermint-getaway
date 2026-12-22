/* node app/test.js   runs the engine tests against the engine inlined in the built page */
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process');
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const core = html.split('<script>').map((s) => s.split('</script>')[0]).find((s) => s.includes('root.PGCore'));
if (!core) throw new Error('engine not found in index.html');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pg-'));
fs.writeFileSync(path.join(tmp, 'core-reference.js'), core + '\nmodule.exports = globalThis.PGCore;\n');
for (const f of ['core-reference.test.js', 'bot.js']) fs.copyFileSync(path.join(__dirname, f), path.join(tmp, f));
cp.execFileSync(process.execPath, [path.join(tmp, 'core-reference.test.js')], { stdio: 'inherit' });
