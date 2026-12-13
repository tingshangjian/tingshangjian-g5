/* 基本元件：按鈕、卡片、標籤、清單、選項、分數條。各組一律用這些，不准自己重做。 */
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from './Icon';

type BtnVariant = 'primary' | 'secondary' | 'text' | 'pill';

export function Button({
  variant = 'primary',
  block,
  className = '',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant; block?: boolean }) {
  return <button type="button" className={`btn btn--${variant}${block ? ' btn--block' : ''} ${className}`} {...rest} />;
}

export function ButtonLink({
  to,
  variant = 'primary',
  block,
  children,
}: {
  to: string;
  variant?: BtnVariant;
  block?: boolean;
  children: ReactNode;
}) {
  return (
    <Link to={to} className={`btn btn--${variant}${block ? ' btn--block' : ''}`}>
      {children}
    </Link>
  );
}

export function Card({
  tone = 'default',
  children,
  as: Tag = 'section',
}: {
  tone?: 'default' | 'flat' | 'tint' | 'success' | 'accent' | 'error';
  children: ReactNode;
  as?: 'section' | 'div' | 'article';
}) {
  return <Tag className={`card${tone === 'default' ? '' : ` card--${tone}`}`}>{children}</Tag>;
}

export function Tag({
  tone = 'module',
  children,
}: {
  tone?: 'module' | 'done' | 'doing' | 'todo' | 'error' | 'missing';
  children: ReactNode;
}) {
  return <span className={`tag tag--${tone}`}>{children}</span>;
}

/** 狀態標籤：已完成／進行中／未開始 */
export function StatusTag({ status }: { status: 'done' | 'doing' | 'todo' }) {
  const text = { done: '已完成', doing: '進行中', todo: '未開始' }[status];
  return <Tag tone={status}>{text}</Tag>;
}

export function ListItem({
  lead,
  leadActive,
  title,
  subtitle,
  trailing,
  to,
  onClick,
}: {
  lead?: ReactNode;
  leadActive?: boolean;
  title: ReactNode;
  subtitle?: ReactNode;
  trailing?: ReactNode;
  to?: string;
  onClick?: () => void;
}) {
  const inner = (
    <>
      {lead !== undefined && <span className={`list__lead${leadActive ? ' list__lead--active' : ''}`}>{lead}</span>}
      <span className="list__text">
        <span className="t-body t-bold">{title}</span>
        {subtitle && <span className="t-caption t-muted">{subtitle}</span>}
      </span>
      {trailing ?? <Icon name="next" size={20} />}
    </>
  );
  if (to)
    return (
      <Link to={to} className="list__item">
        {inner}
      </Link>
    );
  return (
    <button type="button" className="list__item" onClick={onClick}>
      {inner}
    </button>
  );
}

export function List({ children }: { children: ReactNode }) {
  return <div className="list">{children}</div>;
}

export function QuizOption({
  index,
  text,
  state = 'idle',
  onClick,
  disabled,
}: {
  index: number;
  text: string;
  state?: 'idle' | 'selected' | 'correct' | 'wrong';
  onClick?: () => void;
  disabled?: boolean;
}) {
  const key = String.fromCharCode(65 + index); // A B C D
  return (
    <button
      type="button"
      className={`option${state === 'idle' ? '' : ` option--${state}`}`}
      onClick={onClick}
      disabled={disabled}
      aria-pressed={state === 'selected'}
    >
      <span className="option__key">{key}</span>
      <span className="grow">{text}</span>
      {state === 'correct' && <Icon name="check" label="正確" />}
      {state === 'wrong' && <Icon name="close" label="錯誤" />}
    </button>
  );
}

export function ScoreBar({ label, weight, score, max }: { label: string; weight?: number; score: number; max: number }) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (score / max) * 100)) : 0;
  return (
    <div className="stack" style={{ gap: 6 }}>
      <div className="score__head">
        <span>
          <b>{label}</b>
          {weight !== undefined && <span className="t-caption t-muted">　權重 {weight}%</span>}
        </span>
        <b>
          {score}／{max}
        </b>
      </div>
      <div className="score__track" role="meter" aria-valuenow={score} aria-valuemin={0} aria-valuemax={max} aria-label={label}>
        <div className="score__fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

/** 還沒做好的區塊用這個佔位，不要留空白 */
export function Placeholder({ children }: { children: ReactNode }) {
  return <div className="placeholder t-small">{children}</div>;
}

export function Avatar({ text }: { text: string }) {
  return (
    <span className="avatar" aria-hidden="true">
      {text}
    </span>
  );
}
