/* 共用頁面：首頁、學習路徑、展示入口、求助導引、各組首頁、佔位頁。
   由組長／設計負責人維護，各組不要改。 */
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { AppShell, Button, ButtonLink, Card, List, ListItem, Placeholder, StatusTag, Tag } from '../shared/components';
import { ContentTemplate, ListTemplate } from '../shared/templates';
import { clearEvents, isFeatureCompleted } from '../shared/lib/learningEvents';
import { GROUPS, groupOf, moduleTagOf } from './groups';
import type { FeatureId, GroupId } from '../shared/types';

const MODULES: { key: string; name: string; sub: string; features: FeatureId[] }[] = [
  { key: 'A', name: '法庭素養學習', sub: '認識法庭、建立觀念', features: ['F01', 'F02', 'F03', 'F04', 'F05'] },
  { key: 'B', name: '故事案件調查', sub: '開庭前準備', features: ['F06', 'F07', 'F08', 'F09'] },
  { key: 'C', name: 'AI 模擬法庭', sub: '依真實程序開庭', features: ['F11', 'F12', 'F15', 'F16'] },
  { key: 'D', name: '回饋與復習', sub: '報告、題庫、學習歷程', features: ['F17', 'F18', 'F19'] },
];

function featurePath(id: FeatureId): string {
  for (const g of GROUPS) for (const f of g.features) if (f.id === id && f.path) return f.path;
  return '/';
}

function moduleStatus(features: FeatureId[]): 'done' | 'doing' | 'todo' {
  const done = features.filter(isFeatureCompleted).length;
  if (done === features.length) return 'done';
  return done > 0 ? 'doing' : 'todo';
}

export function HomePage() {
  return (
    <AppShell variant="home">
      <div>
        <p className="t-small t-muted">歡迎回來</p>
        <h1 className="t-h1">今天想學什麼？</h1>
      </div>
      <Card>
        <div className="row between">
          <Tag>B 案件調查</Tag>
          <span className="t-caption t-muted">推薦從這裡開始</span>
        </div>
        <div>
          <h2 className="t-h3">租屋押金糾紛</h2>
          <p className="t-small t-muted">跟著步驟找證據、整理時間線，再到模擬法庭開庭。</p>
        </div>
        <ButtonLink to="/g3/case" block>開始</ButtonLink>
      </Card>
      <section className="stack gap-3">
        <h2 className="t-h2">老師建議新增的學習功能</h2>
        <Card><h2 className="t-h3">F18 法律知識王</h2><p className="t-small">每日挑戰、連對加成、XP、徽章與錯題複習。</p><ButtonLink to="/g2/quiz" block>開始闖關</ButtonLink></Card>
        <Card><h2 className="t-h3">F15 國民法官體驗</h2><p className="t-small">透過四階段互動情境，理解無罪推定與證據判斷。</p><ButtonLink to="/g6/lay-judge" block>開始體驗</ButtonLink></Card>
        <Card><h2 className="t-h3">司法時事、法庭參訪與體驗營</h2><p className="t-small">查看官方時事、司法活動與參訪申請入口。</p><ButtonLink to="/resources" block>查看司法資源</ButtonLink></Card>
      </section>
      <section className="stack gap-3">
        <h2 className="t-h2">學習路徑</h2>
        <List>
          {MODULES.map((m) => {
            const st = moduleStatus(m.features);
            return (
              <ListItem key={m.key} lead={m.key} leadActive={st === 'doing'} title={m.name} subtitle={m.sub}
                trailing={<StatusTag status={st} />} to={`/path#module-${m.key}`} />
            );
          })}
        </List>
      </section>
    </AppShell>
  );
}

export function PathPage() {
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [hash]);
  return (
    <AppShell variant="home">
      <h1 className="t-h1">學習路徑</h1>
      <p className="t-small t-muted">認識法庭 → 建立觀念 → 案件調查 → 模擬開庭 → 回饋與復習</p>
      {MODULES.map((m) => (
        <section key={m.key} id={`module-${m.key}`} className="stack gap-3">
          <h2 className="t-h2">{m.key} {m.name}</h2>
          <List>
            {m.features.map((f) => (
              <ListItem key={f} lead={f.slice(1)} title={featureName(f)} subtitle={moduleTagOf(f)}
                trailing={<StatusTag status={isFeatureCompleted(f) ? 'done' : 'todo'} />} to={featurePath(f)} />
            ))}
          </List>
        </section>
      ))}
    </AppShell>
  );
}

function featureName(id: FeatureId): string {
  for (const g of GROUPS) for (const f of g.features) if (f.id === id) return f.name;
  return id;
}

/** 展示入口：demo 時從這裡直接跳到各組流程 */
export function DemoPage() {
  return (
    <ListTemplate title="展示入口" moduleTag="Demo" backTo="/" intro="點選組別，直接進入該組的完整流程。展示前可以先清除學習紀錄。">
      <List>
        {GROUPS.map((g) => (
          <ListItem key={g.id} lead={g.no} title={`第 ${g.no} 組　${g.name}`} subtitle={g.flow} to={g.base} />
        ))}
      </List>
      <h2 className="t-h2">開發參考</h2>
      <List>
        <ListItem lead="例" title="引導式情境對話範例" subtitle="問 NPC、找證據、三層提示的標準做法（AGENTS.md 第 12 節）" to="/examples/npc" />
      </List>
      <Button variant="secondary" block onClick={() => { clearEvents(); alert('已清除學習紀錄'); }}>
        清除學習紀錄（展示前重置）
      </Button>
    </ListTemplate>
  );
}

export function HelpPage() {
  const items = [
    { name: '法律扶助基金會', desc: '經濟上需要協助的民眾，可以申請免費或部分負擔的律師諮詢與訴訟協助。', url: 'https://www.laf.org.tw/' },
    { name: '各地方法院訴訟輔導', desc: '各地方法院設有訴訟輔導科（服務中心），可以詢問訴訟程序與書狀格式。', url: '' },
    { name: '鄉鎮市區公所調解委員會', desc: '民事糾紛可以先申請調解，不一定要打官司，原則上不收費。', url: '' },
    { name: '司法院網站', desc: '裁判書查詢、書狀範例與訴訟須知。', url: 'https://www.judicial.gov.tw/' },
  ];
  return (
    <ListTemplate title="真的遇到了怎麼辦" moduleTag="求助導引" intro="本平台為教育用途，不能取代律師或提供個案法律意見。真的遇到糾紛時，可以找以下管道：">
      {items.map((it) => (
        <Card key={it.name}>
          <h2 className="t-h3">{it.name}</h2>
          <p className="t-small">{it.desc}</p>
          {it.url && <a className="t-small t-bold" href={it.url} target="_blank" rel="noreferrer">前往網站</a>}
        </Card>
      ))}
    </ListTemplate>
  );
}

/** 各組首頁：列出這組的功能 */
export function GroupHome({ groupId }: { groupId: GroupId }) {
  const g = groupOf(groupId);
  return (
    <ListTemplate title={`第 ${g.no} 組　${g.name}`} moduleTag={`第 ${g.no} 組`} backTo="/demo" intro={g.flow}>
      <List>
        {g.features.map((f) =>
          f.path ? (
            <ListItem key={f.id} lead={f.id.slice(1)} title={f.name} subtitle={moduleTagOf(f.id)} to={f.path} />
          ) : (
            <ListItem key={f.id} lead={f.id.slice(1)} title={f.name} subtitle={`嵌在：${f.embeddedIn}`} trailing={<span />} onClick={() => {}} />
          ),
        )}
      </List>
    </ListTemplate>
  );
}

/** 還沒做好的功能頁 */
export function FeaturePlaceholder({ groupId, feature }: { groupId: GroupId; feature: FeatureId }) {
  const g = groupOf(groupId);
  const f = g.features.find((x) => x.id === feature);
  return (
    <ContentTemplate title={f?.name ?? feature} moduleTag={moduleTagOf(feature)} backTo={g.base}>
      <Placeholder>第 {g.no} 組製作中：{feature} {f?.name}</Placeholder>
    </ContentTemplate>
  );
}

export function NotFoundPage() {
  return (
    <ListTemplate title="找不到頁面" moduleTag="提示" backTo="/">
      <Placeholder>這個頁面不存在。</Placeholder>
      <ButtonLink to="/" block>回首頁</ButtonLink>
    </ListTemplate>
  );
}
