/* =========================================================
   六種頁面模板。每一個頁面都必須從其中一種開始做。
   模板固定了區塊的「順序」與「位置」，各組只負責填內容。

   1. ListTemplate       列表頁：案件列表、辭典索引、錯題本、班級列表
   2. ContentTemplate    圖解內容頁：法庭導覽、流程圖、出庭清單、名詞說明
   3. ChatTemplate       對話頁：案件調查詢問、模擬法庭、調解、國民法官評議
   4. QuizTemplate       作答頁：迷思破解、知識王、爭點整理
   5. WorkbenchTemplate  操作編輯頁：證據背包與時間線、書狀撰寫
   6. ReportTemplate     報告儀表板頁：回饋報告、筆錄、雷達圖、教師後台

   畫面由上到下的固定順序：
   頂部列 → 步驟進度（有步驟才放）→ 教育用途提示條 → 目標卡 → 主要內容 → 小結卡 → 底部固定區
   ========================================================= */
import { useEffect, useRef, type ReactNode } from 'react';
import { AppShell, BottomBar } from '../components/AppShell';
import { GoalCard, StepProgress } from '../components/learning';

interface StepsProps {
  steps: string[];
  current: number;
  /** 自訂進度文字，例如「第 3／10 題」 */
  label?: string;
}

interface BaseProps {
  title: string;
  /** 例如「B 案件調查」 */
  moduleTag: string;
  backTo?: string;
  /** 頂部列右側，通常放 <HintButton/> */
  right?: ReactNode;
  /** 有分步驟的學習單元才給 */
  steps?: StepsProps;
  /** 目標卡內容 */
  goal?: { goal: string; progressText?: string; items?: { label: string; done: boolean }[] };
  children: ReactNode;
}

function stepsNode(moduleTag: string, steps?: StepsProps) {
  return steps ? <StepProgress moduleTag={moduleTag} steps={steps.steps} current={steps.current} label={steps.label} /> : undefined;
}

/** 1. 列表頁 */
export function ListTemplate({ title, moduleTag, backTo, intro, children }: Omit<BaseProps, 'steps' | 'goal' | 'right'> & { intro?: string }) {
  return (
    <AppShell title={title} moduleTag={moduleTag} backTo={backTo}>
      {intro && <p className="t-small t-muted">{intro}</p>}
      {children}
    </AppShell>
  );
}

/** 2. 圖解內容頁 */
export function ContentTemplate({ title, moduleTag, backTo, right, steps, goal, children, bottom }: BaseProps & { bottom?: ReactNode }) {
  return (
    <AppShell title={title} moduleTag={moduleTag} backTo={backTo} right={right} steps={stepsNode(moduleTag, steps)}
      bottom={bottom ? <BottomBar>{bottom}</BottomBar> : undefined}>
      {goal && <GoalCard {...goal} />}
      {children}
    </AppShell>
  );
}

/** 3. 對話頁：底部固定區放建議問題＋輸入列。有新訊息時自動捲到最下面。 */
export function ChatTemplate({ title, moduleTag, backTo, right, steps, goal, children, composer }: BaseProps & { composer: ReactNode }) {
  const count = useRef(0);
  useEffect(() => {
    // 對話內容變長時，捲到頁面最底部（底部固定區會回到原位，不會擋住最新訊息）
    const h = document.documentElement.scrollHeight;
    if (h !== count.current) {
      count.current = h;
      window.scrollTo({ top: h, behavior: 'smooth' });
    }
  });
  return (
    <AppShell title={title} moduleTag={moduleTag} backTo={backTo} right={right} steps={stepsNode(moduleTag, steps)}
      bottom={<BottomBar>{composer}</BottomBar>}>
      {goal && <GoalCard {...goal} />}
      <div className="chat">{children}</div>
    </AppShell>
  );
}

/** 4. 作答頁：題目卡在上、選項在中、作答回饋在下，底部放「確認／下一題」 */
export function QuizTemplate({ title, moduleTag, backTo, right, steps, goal, children, bottom }: BaseProps & { bottom: ReactNode }) {
  return (
    <AppShell title={title} moduleTag={moduleTag} backTo={backTo} right={right} steps={stepsNode(moduleTag, steps)}
      bottom={<BottomBar>{bottom}</BottomBar>}>
      {goal && <GoalCard {...goal} />}
      {children}
    </AppShell>
  );
}

/** 5. 操作編輯頁：可拖曳、填寫的工作區；底部放「檢查／完成」 */
export function WorkbenchTemplate({ title, moduleTag, backTo, right, steps, goal, children, bottom }: BaseProps & { bottom: ReactNode }) {
  return (
    <AppShell title={title} moduleTag={moduleTag} backTo={backTo} right={right} steps={stepsNode(moduleTag, steps)}
      bottom={<BottomBar>{bottom}</BottomBar>}>
      {goal && <GoalCard {...goal} />}
      {children}
    </AppShell>
  );
}

/** 6. 報告儀表板頁：底部放兩個動作（例如「查看完整筆錄」「再練習一次」） */
export function ReportTemplate({ title, moduleTag, backTo, children, actions, wide }: Omit<BaseProps, 'steps' | 'goal' | 'right'> & { actions?: ReactNode; wide?: boolean }) {
  return (
    <AppShell title={title} moduleTag={moduleTag} backTo={backTo} wide={wide}
      bottom={actions ? <BottomBar><div className="bottombar__actions">{actions}</div></BottomBar> : undefined}>
      {children}
    </AppShell>
  );
}
