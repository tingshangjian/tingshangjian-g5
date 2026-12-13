/* 可點選的法律名詞（企劃書 F05：遇到名詞可直接點選查詢）。
   用法：<p>原則上由主張的人負<Term>舉證責任</Term>。</p>
   名詞資料來自 src/shared/content/glossary.json（由第 2 組維護內容）。 */
import { useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import glossaryData from '../content/glossary.json';
import type { GlossaryTerm } from '../types';
import { Icon } from './Icon';
import { ButtonLink } from './ui';

const GLOSSARY = glossaryData as GlossaryTerm[];

export function findTerm(word: string): GlossaryTerm | undefined {
  return GLOSSARY.find((g) => g.term === word || g.aliases.includes(word));
}

export function Term({ children, term }: { children: ReactNode; term?: string }) {
  const word = term ?? String(children);
  const entry = findTerm(word);
  const [open, setOpen] = useState(false);
  if (!entry) return <>{children}</>;
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        style={{
          font: 'inherit', color: 'var(--color-primary)', background: 'none', border: 'none', padding: 0,
          textDecoration: 'underline dotted', textUnderlineOffset: 4, cursor: 'pointer',
        }}
      >
        {children}
      </button>
      {open && createPortal(
        <div className="sheet-backdrop" onClick={() => setOpen(false)}>
          <div className="sheet" role="dialog" aria-modal="true" aria-label={entry.term} onClick={(e) => e.stopPropagation()}>
            <div className="row between">
              <h2 className="t-h3">{entry.term}</h2>
              <button type="button" className="icon-btn" aria-label="關閉" onClick={() => setOpen(false)}>
                <Icon name="close" />
              </button>
            </div>
            <p className="t-body t-bold">{entry.short}</p>
            <p className="t-body">{entry.plain}</p>
            {entry.law_ref && <p className="t-caption t-muted">依據：{entry.law_ref}</p>}
            <ButtonLink to={`/g2/glossary?term=${encodeURIComponent(entry.term)}`} variant="secondary" block>
              在辭典中查看更多
            </ButtonLink>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
