// Restore sanitized archived harnesses into an external approved temp directory.
// node acceptance/browser/prepare-harnesses.mjs "D:/path/to/project" "C:/path/to/approved/temp"
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
const [projectArg,tempArg]=process.argv.slice(2);
if(!projectArg||!tempArg)throw Error('Supply project root and approved external temp directory');
const root=resolve(projectArg).replaceAll('\\','/'),temp=resolve(tempArg).replaceAll('\\','/');
if(temp===root||temp.startsWith(root+'/'))throw Error('Use an external temp directory');
await mkdir(temp,{recursive:true});
for(const name of ['browserrouter-extension.mjs','browserrouter-extension-supplement.mjs','browserrouter-extension-limit.mjs','browserrouter-post-cleanup-smoke.mjs']){
 const input=await readFile(new URL('./'+name,import.meta.url),'utf8');
 const source=input.replaceAll('REPLACE_WITH_PROJECT_ROOT',root).replaceAll('REPLACE_WITH_APPROVED_TEMP',temp);
 await writeFile(temp+'/'+name,source);
}
console.log('Prepared four harnesses in '+temp+'; run them sequentially, never concurrently with destructive BE tests.');
