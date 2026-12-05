// Rebuild using a local trusted SDK build. No network, app accounts, or API keys.
import { mkdtempSync, readdirSync, copyFileSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
if (process.argv.length !== 3) throw Error('Usage: node scripts/build-guide-sample.mjs /path/to/page-assistant/packages/cli/dist/index.js');
const cli=resolve(process.argv[2]);
const base=fileURLToPath(new URL('../',import.meta.url));
const root=mkdtempSync(join(tmpdir(),'pa-guide-sample-'));
const env={PATH:process.env.PATH,HOME:root,GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:'/dev/null',GIT_AUTHOR_NAME:'Example',GIT_COMMITTER_NAME:'Example',GIT_AUTHOR_EMAIL:'example@example.invalid',GIT_COMMITTER_EMAIL:'example@example.invalid',GIT_AUTHOR_DATE:'2026-01-01T00:00:00Z',GIT_COMMITTER_DATE:'2026-01-01T00:00:00Z',LC_ALL:'C'};
const git=(...args)=>execFileSync('git',['-C',root,...args],{env,stdio:['ignore','pipe','pipe']}).toString().trim();
try {
  mkdirSync(join(root,'guides'));
  for(const name of readdirSync(join(base,'examples/harbour'))) if(name.endsWith('.md')) copyFileSync(join(base,'examples/harbour',name), join(root,'guides',name));
  git('init','-q','--object-format=sha1');git('add','--','guides');git('commit','-qm','Synthetic booking help');
  const id='harbour-demo', commit=git('rev-parse','HEAD');
  const config=join(root,'attachments.json');
  writeFileSync(config,JSON.stringify([{id,root,commit,include:['guides']}]));
  const raw=execFileSync(process.execPath,[cli,'repo-search',config,'booking calendar'],{cwd:root,env,stdio:['ignore','pipe','pipe']}).toString();
  const result=JSON.parse(raw);
  if(result.sources?.length!==3 || result.repos?.length!==1 || result.repos[0].commit!==commit)throw Error('SDK CLI returned unexpected sample material');
  writeFileSync(join(base,'assistant/sample.json'),raw);
} finally {rmSync(root,{recursive:true,force:true})}
