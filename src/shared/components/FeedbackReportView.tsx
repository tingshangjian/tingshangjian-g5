/* 回饋報告畫面（F17）。第 4、5、6、7 組的報告都用這個元件顯示，
   不准各自做不同樣子的報告。報告資料一律來自 ai.feedback()。 */
import type { FeedbackReport } from '../types';
import { Icon } from './Icon';
import { Card, ScoreBar, Tag } from './ui';

const ACTIVITY_NAME: Record<FeedbackReport['activity'], string> = {
  single_court: '單人模擬法庭',
  duo_court: '雙人對練',
  lay_judge: '國民法官體驗',
  mediation: '調解模擬',
  investigation: '案件調查',
};

export function FeedbackReportView({ report, caseTitle }: { report: FeedbackReport; caseTitle: string }) {
  return (
    <div className="stack gap-3">
      <Card>
        <div className="row between">
          <span className="t-caption t-muted">
            {caseTitle}｜{ACTIVITY_NAME[report.activity]}
          </span>
          {report.source !== 'live' && <Tag tone="todo">範例資料</Tag>}
        </div>
        <div className="row gap-2" style={{ alignItems: 'baseline' }}>
          <span className="t-display t-primary">{report.total}</span>
          <span className="t-body t-muted">／100</span>
        </div>
        <p className="t-small">{report.summary}</p>
      </Card>

      <Card>
        <h2 className="t-h3">四項指標</h2>
        {report.scores.map((s) => (
          <div key={s.key} className="stack gap-1">
            <ScoreBar label={s.label} weight={s.weight} score={s.score} max={s.max} />
            <p className="t-caption t-muted">{s.comment}</p>
          </div>
        ))}
      </Card>

      {report.strengths.length > 0 && (
        <Card tone="success">
          <div className="summary__label" style={{ color: 'var(--color-success-text)' }}>
            <Icon name="check" size={18} />
            做得好
          </div>
          <ul className="summary__points t-small">
            {report.strengths.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </Card>
      )}

      {report.improvements.length > 0 && (
        <Card tone="accent">
          <div className="summary__label" style={{ color: 'var(--color-accent-text)' }}>
            <Icon name="alert" size={18} />
            可以改進
          </div>
          <ul className="summary__points t-small">
            {report.improvements.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </Card>
      )}

      {report.references.length > 0 && (
        <Card tone="flat">
          <h2 className="t-small t-bold">相關法源與說明</h2>
          <ul className="summary__points t-caption t-muted">
            {report.references.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
