/* 學習單元四步驟的共用元件：
   ① 說明目標（GoalCard）② 引導進行（StepProgress、HintButton）
   ③ 回饋小結（SummaryCard）④ 記錄進度（recordEvent）
   每個功能都必須用到這些元件。 */
import { useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from './Icon';
import { Button, Tag } from './ui';
import { ai } from '../lib/aiClient';
import { recordEvent } from '../lib/learningEvents';
import type { FeatureId, GroupId } from '../types';

/** 步驟進度：放在 AppShell 的 steps 位置 */
export function StepProgress({
  moduleTag,
  steps,
  current,
  label: customLabel,
}: {
  moduleTag: string;
  steps: string[];
  /** 目前步驟（從 0 開始）。等於 steps.length 代表全部完成 */
  current: number;
  /** 自訂進度文字，例如作答頁用「第 3／10 題」；不給就顯示「步驟 2／4　找證據」 */
  label?: string;
}) {
  const cols = { gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` };
  const label = customLabel ?? (current >= steps.length ? '全部完成' : `步驟 ${current + 1}／${steps.length}　${steps[current]}`);
  return (
    <div className="steps">
      <div className="row gap-2">
        <Tag>{moduleTag}</Tag>
        <span className="t-small t-bold">{label}</span>
      </div>
      <div className="steps__bars" style={cols} aria-hidden="true">
        {steps.map((s, i) => (
          <div
            key={s}
            className={`steps__bar${i < current ? ' steps__bar--done' : i === current ? ' steps__bar--current' : ''}`}
          />
        ))}
      </div>
      <div className="steps__labels" style={cols}>
        {steps.map((s, i) => (
          <span key={s} className={`steps__label${i === current ? ' steps__label--current' : ''}`}>
            {s}
          </span>
        ))}
      </div>
    </div>
  );
}

/** 目標卡：每一步開始時顯示「這一步要做什麼」與進度 */
export function GoalCard({
  goal,
  progressText,
  items,
}: {
  goal: string;
  progressText?: string;
  items?: { label: string; done: boolean }[];
}) {
  return (
    <section className="card card--tint" aria-label="本步目標">
      <div className="goal__head">
        <span>本步目標</span>
        {progressText && <span>{progressText}</span>}
      </div>
      <p className="goal__title">{goal}</p>
      {items && items.length > 0 && (
        <div className="goal__items">
          {items.map((it) =>
            it.done ? (
              <Tag key={it.label} tone="done">
                <Icon name="check" size={14} />
                {it.label}
              </Tag>
            ) : (
              <Tag key={it.label} tone="missing">
                {it.label}
              </Tag>
            ),
          )}
        </div>
      )}
    </section>
  );
}

/** 小結卡：每一步結束時說明「學到什麼、為什麼」。這是教學與遊戲最大的差別，不能省略。 */
export function SummaryCard({
  title = '這一步學到了',
  points,
  source,
  action,
}: {
  title?: string;
  points: string[];
  source?: string;
  action?: ReactNode;
}) {
  return (
    <section className="card card--success" aria-label="小結">
      <div className="summary__label" style={{ color: 'var(--color-success-text)' }}>
        <Icon name="check" size={18} />
        {title}
      </div>
      <ul className="summary__points t-small">
        {points.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
      {source && <p className="summary__source">依據：{source}</p>}
      {action}
    </section>
  );
}

/** 提示按鈕＋三層提示面板（F10）。放在 AppShell 的 right 位置。 */
export function HintButton({
  group,
  feature,
  goal,
  progress,
  caseId,
  stepId,
  preset,
}: {
  group: GroupId;
  feature: FeatureId;
  goal: string;
  progress: string;
  caseId?: string;
  stepId?: string;
  /** 事先寫好、審核過的三層提示。有給就直接用，不呼叫 AI（demo 最穩定） */
  preset?: [string, string, string];
}) {
  const [open, setOpen] = useState(false);
  const [hints, setHints] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const levelNames = ['方向提示', '關鍵問題', '答案解析'];

  async function nextHint() {
    const level = (hints.length + 1) as 1 | 2 | 3;
    if (level > 3) return;
    if (preset) {
      setHints((h) => [...h, preset[level - 1]]);
      recordEvent({ group, feature, case_id: caseId, event: 'hint_used', detail: { level, step_id: stepId } });
      return;
    }
    setLoading(true);
    try {
      const res = await ai.hint({ feature, case_id: caseId, step_id: stepId, goal, progress, level });
      setHints((h) => [...h, res.text]);
      recordEvent({ group, feature, case_id: caseId, event: 'hint_used', detail: { level, step_id: stepId } });
    } catch {
      setHints((h) => [...h, '提示暫時無法取得，請再試一次。']);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Button variant="pill" onClick={() => setOpen(true)}>
        <Icon name="hint" size={18} />
        需要提示
      </Button>
      {open && createPortal(
        <div className="sheet-backdrop" onClick={() => setOpen(false)}>
          <div className="sheet" role="dialog" aria-modal="true" aria-label="學習助理提示" onClick={(e) => e.stopPropagation()}>
            <div className="row between">
              <h2 className="t-h3">學習助理</h2>
              <button type="button" className="icon-btn" aria-label="關閉" onClick={() => setOpen(false)}>
                <Icon name="close" />
              </button>
            </div>
            <p className="t-small t-muted">提示分三層，先從方向開始。試著自己想一想，再看下一層。</p>
            <div className="sheet__levels">
              {levelNames.map((n, i) => (
                <Tag key={n} tone={i < hints.length ? 'done' : 'todo'}>
                  {i + 1}. {n}
                </Tag>
              ))}
            </div>
            {hints.map((h, i) => (
              <div key={i} className="card card--flat">
                <span className="t-caption t-bold t-primary">{levelNames[i]}</span>
                <p className="t-body">{h}</p>
              </div>
            ))}
            {hints.length < 3 && (
              <Button block onClick={nextHint} disabled={loading}>
                {loading ? '思考中…' : `看${levelNames[hints.length]}`}
              </Button>
            )}
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
