import fs from 'node:fs';
import path from 'node:path';

const files = [];
function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(file);
    else if (/\.(js|jsx)$/.test(file) && !file.endsWith('testDatabase.js')) files.push(file);
  }
}
walk('BE/src');
walk('FE/src');
let relativeImports = 0;
const missing = [];
for (const file of files) {
  for (const match of fs.readFileSync(file, 'utf8').matchAll(/(?:from\s*|import\s*)['"](\.[^'"]+)['"]/g)) {
    relativeImports += 1;
    if (!fs.existsSync(path.resolve(path.dirname(file), match[1]))) missing.push({ file, import: match[1] });
  }
}
console.log(JSON.stringify({ runtimeFiles: files.length, relativeImports, missing }, null, 2));
if (missing.length) process.exitCode = 1;
