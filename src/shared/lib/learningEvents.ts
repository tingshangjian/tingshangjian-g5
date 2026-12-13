/* 學習紀錄。每個功能完成時都要呼叫 recordEvent()，F19 和 F20 都從這裡讀。
   第一階段（各自開發）存在瀏覽器 localStorage；第二階段改存到後端資料庫，
   但呼叫方式不變，所以各組不用改程式。 */
import type { FeatureId, GroupId, LearningEvent } from '../types';

const KEY = 'tsj.learningEvents.v1';

function readAll(): LearningEvent[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as LearningEvent[]) : [];
  } catch {
    return [];
  }
}

function writeAll(events: LearningEvent[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(events.slice(-2000)));
  } catch {
    /* 瀏覽器不允許儲存時直接略過，不影響畫面 */
  }
}

export function recordEvent(e: Omit<LearningEvent, 'id' | 'ts'>): LearningEvent {
  const event: LearningEvent = {
    ...e,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    ts: new Date().toISOString(),
  };
  writeAll([...readAll(), event]);
  return event;
}

export function listEvents(filter?: { group?: GroupId; feature?: FeatureId }): LearningEvent[] {
  return readAll().filter(
    (e) => (!filter?.group || e.group === filter.group) && (!filter?.feature || e.feature === filter.feature),
  );
}

export function isFeatureCompleted(feature: FeatureId): boolean {
  return readAll().some((e) => e.feature === feature && e.event === 'completed');
}

export function clearEvents() {
  writeAll([]);
}
