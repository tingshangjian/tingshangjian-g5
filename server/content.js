/* 讀取共用內容（案件、法庭程序規格、評分規準、名詞表）。
   搜尋順序：src/shared/content → 各組的 src/groups/groupN/data。
   各組新增自己的案件或程序規格時，放在自己組的 data/cases 或 data/court_specs。 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SHARED = path.join(ROOT, 'src', 'shared', 'content');
const GROUPS = path.join(ROOT, 'src', 'groups');

const SAFE_ID = /^[A-Za-z0-9_-]+$/;

function findFile(subdir, id) {
  if (!SAFE_ID.test(String(id))) throw httpError(400, 'BAD_ID', '編號格式不正確');
  const candidates = [path.join(SHARED, subdir, `${id}.json`)];
  if (fs.existsSync(GROUPS)) {
    for (const g of fs.readdirSync(GROUPS)) candidates.push(path.join(GROUPS, g, 'data', subdir, `${id}.json`));
  }
  const hit = candidates.find((p) => fs.existsSync(p));
  if (!hit) throw httpError(404, 'NOT_FOUND', `找不到 ${subdir}/${id}`);
  return JSON.parse(fs.readFileSync(hit, 'utf8'));
}

export function httpError(status, code, message) {
  const e = new Error(message);
  e.status = status;
  e.code = code;
  return e;
}

export const loadCase = (caseId) => findFile('cases', caseId);
export const loadCourtSpec = (specId) => findFile('court_specs', specId);
export const loadRubric = () => JSON.parse(fs.readFileSync(path.join(SHARED, 'rubric.json'), 'utf8'));
export const loadGlossary = () => JSON.parse(fs.readFileSync(path.join(SHARED, 'glossary.json'), 'utf8'));
