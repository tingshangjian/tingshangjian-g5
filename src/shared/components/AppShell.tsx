/* 頁面外框：每一頁都必須用 AppShell 包起來，不准自己做頂部列或提示條。 */
import type { ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Icon } from './Icon';

export function EduBanner() {
  return (
    <div className="edu-banner" role="note">
      <span>本平台為教育用途，不提供個案法律意見</span>
      <Link to="/help">真的遇到了？</Link>
    </div>
  );
}

export function BottomNav() {
  const items = [
    { to: '/', label: '首頁', icon: 'home' as const, end: true },
    { to: '/path', label: '學習', icon: 'book' as const, end: false },
    { to: '/g2/quiz', label: '知識王', icon: 'quiz' as const, end: false },
    { to: '/g7/me', label: '我的', icon: 'user' as const, end: false },
  ];
  return (
    <nav className="bottomnav" aria-label="主要導覽">
      {items.map((it) => (
        <NavLink
          key={it.to}
          to={it.to}
          end={it.end}
          className={({ isActive }) => `bottomnav__item${isActive ? ' bottomnav__item--active' : ''}`}
        >
          <Icon name={it.icon} />
          {it.label}
        </NavLink>
      ))}
    </nav>
  );
}

export function BottomBar({ children, note }: { children: ReactNode; note?: ReactNode }) {
  return (
    <div className="bottombar">
      {note}
      {children}
    </div>
  );
}

interface AppShellProps {
  /** home = 首頁類（品牌字＋底部導覽）；page = 內頁（返回鍵＋頁名） */
  variant?: 'home' | 'page';
  title?: string;
  /** 模組標籤，例如「B 案件調查」 */
  moduleTag?: string;
  /** 返回鍵要去的路徑；不給就回上一頁 */
  backTo?: string;
  /** 頂部列右側（例如提示按鈕） */
  right?: ReactNode;
  /** 頂部列下方的步驟進度（StepProgress） */
  steps?: ReactNode;
  /** 底部固定區（BottomBar 或輸入列）；variant=home 時預設顯示 BottomNav */
  bottom?: ReactNode;
  /** 教師後台等寬版頁面 */
  wide?: boolean;
  children: ReactNode;
}

export function AppShell({ variant = 'page', title, moduleTag, backTo, right, steps, bottom, wide, children }: AppShellProps) {
  const navigate = useNavigate();
  return (
    <div className={`shell${wide ? ' shell--wide' : ''}`}>
      <div className="shell__sticky">
        {variant === 'home' ? (
          <header className="topbar topbar--home">
            <div className="topbar__brand grow">庭上見</div>
            {right}
            <Link to="/help" className="icon-btn" aria-label="求助導引">
              <Icon name="help" />
            </Link>
          </header>
        ) : (
          <header className="topbar">
            <button type="button" className="icon-btn" aria-label="返回" onClick={() => (backTo ? navigate(backTo) : navigate(-1))}>
              <Icon name="back" />
            </button>
            <h1 className="topbar__title">{title}</h1>
            {moduleTag && !right && <span className="tag tag--module">{moduleTag}</span>}
            {right}
          </header>
        )}
        {steps}
        <EduBanner />
      </div>
      <main className="shell__main">{children}</main>
      {(bottom || variant === 'home') && <div className="shell__bottom">{bottom ?? <BottomNav />}</div>}
    </div>
  );
}
