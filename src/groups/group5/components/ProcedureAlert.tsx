// F13 程序引導與錯誤即時提醒：程序提醒的呈現元件
// 第 5 組做，合併後提供第 6 組（F12 雙人對練）使用。
// 呈現方式照 AGENTS.md 第 14 節 F13：
//   1. Notice（tone="error"）顯示 warning.message
//   2. Card（tone="error"）標題「為什麼？」，內容為 warning.explain
// 另外加了選填的「下一句可以這樣說」範例（規範外的決定，見 REQUESTS.md）。

import { Card, Notice } from '../../../shared/components';
import type { ProcedureWarning } from '../../../shared/types';
import { WARNING_LABELS } from '../lib/procedure';

interface ProcedureAlertProps {
  warning: ProcedureWarning;
  /** 這個階段的範例說法；沒有就不顯示（第 6 組可以不傳） */
  example?: string;
}

export function ProcedureAlert({ warning, example }: ProcedureAlertProps) {
  return (
    <div className="stack gap-2 g5-alert" role="alert">
      <Notice tone="error" text={warning.message} />
      <Card tone="error">
        <h3 className="t-h3">為什麼？</h3>
        <p className="t-body">{warning.explain}</p>
        {example ? (
          <p className="t-small">
            <span className="t-bold">下一句可以這樣說：</span>「{example}」
          </p>
        ) : null}
        <p className="t-caption t-muted">提醒類型：{WARNING_LABELS[warning.code]}</p>
      </Card>
    </div>
  );
}
