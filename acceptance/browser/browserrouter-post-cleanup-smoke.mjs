// Run the external real-browser suite against the current checkout after cleanup.
// No FE/test or BE/test helper dependency; own randomized fixtures and ID-only cleanup.
import {spawn} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const script=fileURLToPath(new URL('./browserrouter-extension.mjs',import.meta.url));
const child=spawn(process.execPath,['--max-old-space-size=384','--no-opt',script],{stdio:'inherit',env:{...process.env,GOMAXPROCS:'2'}});
await new Promise((resolve,reject)=>{child.once('error',reject);child.once('exit',code=>code===0?resolve():reject(Error('browser suite exit '+code)));});
const latest=JSON.parse(await readFile(new URL('./browserrouter-extension-latest.json',import.meta.url),'utf8'));
if(latest.failed!==0)throw Error(`Post-cleanup browser failures: ${latest.failed}; evidence: ${latest.dir}`);
console.log(JSON.stringify({postCleanup:true,...latest}));
