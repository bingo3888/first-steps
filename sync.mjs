import { writeFileSync, mkdirSync } from 'fs';
import { execSync } from 'child_process';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const API_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIwZWQ2MzFkNS1iYWQwLTRjODEtYWIzYS04MzgxOGQxNzEyZjgiLCJpc3MiOiJuOG4iLCJhdWQiOiJwdWJsaWMtYXBpIiwianRpIjoiNDkwYjE2YzYtNDJkOS00Yjk2LWFhZmMtMzFlNjkxNDQ1NzhjIiwiaWF0IjoxNzgxNTA5NDA5LCJleHAiOjE3ODQwNjI4MDB9.eHRfzusAtnfe9EjQmI9_WIU4gR_Y6ew5Ucwvpn-CeIM';
const BASE_URL = 'https://kitgroup8888.app.n8n.cloud/api/v1';
const DIR = dirname(fileURLToPath(import.meta.url));
const WORKFLOWS_DIR = join(DIR, 'workflows');

async function apiFetch(path) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'X-N8N-API-KEY': API_KEY }
  });
  return res.json();
}

mkdirSync(WORKFLOWS_DIR, { recursive: true });

const { data: workflows } = await apiFetch('/workflows');
console.log(`Найдено воркфлоу: ${workflows.length}`);

for (const wf of workflows) {
  const detail = await apiFetch(`/workflows/${wf.id}`);
  const safeName = wf.name.replace(/[\\/:*?"<>|]/g, '_');
  const filePath = join(WORKFLOWS_DIR, `${safeName}.json`);
  writeFileSync(filePath, JSON.stringify(detail, null, 2));
  console.log(`✓ ${wf.name}`);
}

const git = (cmd) => execSync(`git ${cmd}`, { cwd: DIR, stdio: 'inherit' });

try { git('status'); } catch { git('init'); }

git('add .');
git(`commit -m "sync n8n workflows ${new Date().toISOString().slice(0,10)}"`);

try {
  git('push');
} catch {
  console.log('Push не удался — возможно репозиторий ещё не создан на GitHub');
}

console.log('\nГотово!');
