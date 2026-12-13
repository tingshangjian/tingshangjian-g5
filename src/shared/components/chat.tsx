/* 對話元件：NPC 訊息、自己的訊息、系統提示、建議問題、輸入列（可語音）。
   對話頁（案件調查、模擬法庭、調解、國民法官評議）一律用這些。 */
import { useRef, useState } from 'react';
import { Icon } from './Icon';
import { Avatar } from './ui';
import { ai, blobToBase64 } from '../lib/aiClient';

export function NpcMessage({ name, avatarText, text }: { name?: string; avatarText: string; text: string }) {
  return (
    <div className="msg">
      <Avatar text={avatarText} />
      <div className="msg__col">
        {name && <span className="msg__name">{name}</span>}
        <div className="bubble bubble--npc">{text}</div>
      </div>
    </div>
  );
}

export function MyMessage({ text }: { text: string }) {
  return (
    <div className="msg msg--me">
      <div className="bubble bubble--me">{text}</div>
    </div>
  );
}

/** 系統提示：取得證據（success）、程序提醒（error）、一般說明（info） */
export function Notice({ tone = 'info', text }: { tone?: 'success' | 'error' | 'info'; text: string }) {
  return (
    <div className={`notice notice--${tone}`} role="status">
      <Icon name={tone === 'success' ? 'check' : tone === 'error' ? 'alert' : 'help'} size={18} />
      {text}
    </div>
  );
}

export function Typing({ who }: { who: string }) {
  return <p className="typing">{who}正在回覆…</p>;
}

export function Suggestions({ items, onPick }: { items: string[]; onPick: (q: string) => void }) {
  if (items.length === 0) return null;
  return (
    <div className="suggestions" aria-label="建議問題">
      {items.map((q) => (
        <button key={q} type="button" className="suggestion" onClick={() => onPick(q)}>
          {q}
        </button>
      ))}
    </div>
  );
}

/** 輸入列。voice=true 時顯示麥克風（按一下開始錄，再按一下結束並轉成文字）。 */
export function Composer({
  placeholder = '輸入你想說的話…',
  disabled,
  voice = true,
  onSend,
}: {
  placeholder?: string;
  disabled?: boolean;
  voice?: boolean;
  onSend: (text: string) => void;
}) {
  const [text, setText] = useState('');
  const [recording, setRecording] = useState(false);
  const [busy, setBusy] = useState(false);
  const recRef = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);

  function send() {
    const t = text.trim();
    if (!t || disabled) return;
    onSend(t);
    setText('');
  }

  async function toggleVoice() {
    if (recording) {
      recRef.current?.stop();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunks.current = [];
      rec.ondataavailable = (e) => chunks.current.push(e.data);
      rec.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        setRecording(false);
        setBusy(true);
        try {
          const blob = new Blob(chunks.current, { type: rec.mimeType || 'audio/webm' });
          const res = await ai.stt({ audio_base64: await blobToBase64(blob), mime_type: blob.type });
          setText((old) => (old ? `${old}${res.text}` : res.text));
        } catch {
          alert('語音轉文字失敗，請再試一次，或改用打字。');
        } finally {
          setBusy(false);
        }
      };
      recRef.current = rec;
      rec.start();
      setRecording(true);
    } catch {
      alert('無法使用麥克風，請確認瀏覽器已允許麥克風權限。');
    }
  }

  return (
    <div className="composer">
      <label htmlFor="composer-input" className="sr-only">
        {placeholder}
      </label>
      <input
        id="composer-input"
        className="input"
        value={text}
        placeholder={busy ? '轉換文字中…' : placeholder}
        disabled={disabled || busy}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.nativeEvent.isComposing) send();
        }}
      />
      {voice && (
        <button
          type="button"
          className={`round-btn ${recording ? 'round-btn--recording' : 'round-btn--soft'}`}
          aria-label={recording ? '停止錄音' : '語音輸入'}
          onClick={toggleVoice}
          disabled={disabled || busy}
        >
          <Icon name="mic" size={22} />
        </button>
      )}
      <button
        type="button"
        className="round-btn round-btn--primary"
        aria-label="送出"
        onClick={send}
        disabled={disabled || busy || !text.trim()}
      >
        <Icon name="send" size={22} />
      </button>
    </div>
  );
}
