import { useMemo, useState } from 'react';
import { Button, ButtonLink, Card, QuizOption, Tag } from '../../../shared/components';
import { QuizTemplate } from '../../../shared/templates';
import { recordEvent } from '../../../shared/lib/learningEvents';
import { QUESTIONS, type QuizQuestion } from '../data/quiz-game';
import './quiz-game.css';
const KEY = 'tsj.quizGame.v2';
type Progress = { xp: number; sessions: number; wrong: string[]; best: number; badges: string[] };
function load(): Progress { try { return {...{xp:0,sessions:0,wrong:[],best:0,badges:[]},...JSON.parse(localStorage.getItem(KEY) || '{}')}; } catch {return {xp:0,sessions:0,wrong:[],best:0,badges:[]};} }
function shuffle<T,>(arr:T[]):T[]{return [...arr].sort(()=>Math.random()-.5);}
export function QuizGamePage(){
 const [progress,setProgress]=useState(load);
 const [mode,setMode]=useState<'home'|'play'|'finish'>('home');
 const [kind,setKind]=useState<'daily'|'challenge'|'retry'>('daily');
 const [deck,setDeck]=useState<QuizQuestion[]>([]);
 const [index,setIndex]=useState(0);const [answer,setAnswer]=useState<number|null>(null);
 const [right,setRight]=useState(0);const [streak,setStreak]=useState(0);const [earned,setEarned]=useState(0);
 const [missed,setMissed]=useState<string[]>([]);
 const badges=useMemo(()=>[progress.sessions>=1?'初次挑戰':null,progress.best===100?'滿分達人':null,progress.sessions>=3?'持續練習':null,progress.xp>=100?'法律新星':null].filter(Boolean),[progress]);
 function start(k:typeof kind){const pool=k==='retry'?QUESTIONS.filter(q=>progress.wrong.includes(q.id)):k==='challenge'?QUESTIONS:QUESTIONS.filter(q=>q.level<=2);const items=k==='challenge'?shuffle(pool).slice(0,10):shuffle(pool).slice(0,5);if(!items.length)return;setDeck(items);setKind(k);setIndex(0);setAnswer(null);setRight(0);setStreak(0);setEarned(0);setMissed([]);setMode('play');}
 function choose(n:number){if(answer!==null)return;setAnswer(n);const ok=n===deck[index].answer;setRight(s=>s+(ok?1:0));setStreak(s=>ok?s+1:0);setEarned(x=>x+(ok?10+(streak>=2?5:0):0));if(!ok)setMissed(s=>[...s,deck[index].id]);recordEvent({group:'group2',feature:'F18',event:'answered',score:ok?1:0,skills:{concept:ok?1:0},detail:{questionId:deck[index].id,mode:kind}});}
 function next(){if(index<deck.length-1){setIndex(i=>i+1);setAnswer(null);return;}const pct=Math.round((right/deck.length)*100);const nextProgress:Progress={...progress,xp:progress.xp+earned,sessions:progress.sessions+1,best:Math.max(progress.best,pct),wrong:[...new Set([...progress.wrong.filter(id=>!deck.some(q=>q.id===id&&answer===q.answer)),...missed])],badges:[]};nextProgress.badges=[...(nextProgress.sessions>=1?['初次挑戰']:[]),...(nextProgress.best===100?['滿分達人']:[]),...(nextProgress.sessions>=3?['持續練習']:[]),...(nextProgress.xp>=100?['法律新星']:[])];setProgress(nextProgress);localStorage.setItem(KEY,JSON.stringify(nextProgress));recordEvent({group:'group2',feature:'F18',event:'completed',score:right/deck.length,skills:{concept:right/deck.length},detail:{mode:kind,xp:earned,questions:deck.length}});setMode('finish');}
 const q=deck[index];
 return <QuizTemplate title="F18 法律知識王" moduleTag="D 回饋復習" backTo="/g2" steps={mode==='play'?{steps:deck.map((_,i)=>String(i+1)),current:index,label:`第 ${index+1}／${deck.length} 題`}:undefined} bottom={mode==='play'?<Button block disabled={answer===null} onClick={next}>{index===deck.length-1?'完成挑戰':'下一題'}</Button>:<ButtonLink to="/g2" block variant="secondary">返回法律觀念與題庫</ButtonLink>}>
 {mode==='home'&&<><Card tone="tint"><h2 className="t-h2">讓法律觀念變成闖關遊戲</h2><p className="t-small t-muted">答對累積 XP、連對有加成，答錯會加入錯題本。題目為教學草稿，正式使用前須由法律背景人士審核。</p><div className="quiz-game__stats"><strong>{progress.xp} XP</strong><strong>{progress.sessions} 次挑戰</strong><strong>最高 {progress.best}%</strong></div></Card><Card><h2 className="t-h3">選擇挑戰</h2><div className="stack gap-3"><Button block onClick={()=>start('daily')}>每日 5 題｜觀念練習</Button><Button block variant="secondary" onClick={()=>start('challenge')}>進階挑戰｜10 題闖關</Button><Button block variant="secondary" disabled={!progress.wrong.length} onClick={()=>start('retry')}>錯題重練｜{progress.wrong.length} 題待複習</Button></div></Card><Card><h2 className="t-h3">已獲得徽章</h2><div className="row wrap gap-2">{badges.length?badges.map(b=><Tag key={b}>{b}</Tag>):<p className="t-small t-muted">完成首次挑戰即可解鎖。</p>}</div></Card></>}
 {mode==='play'&&q&&<><div className="row between"><Tag>{q.topic}｜第 {q.level} 級</Tag><strong>本次 {earned} XP　連對 {streak}</strong></div><Card><h2 className="t-h3">{q.question}</h2></Card><div className="stack gap-2">{q.options.map((option,i)=><QuizOption key={i} index={i} text={option} disabled={answer!==null} onClick={()=>choose(i)} state={answer===null?'idle':i===q.answer?'correct':i===answer?'wrong':'idle'}/>)}</div>{answer!==null&&<Card tone={answer===q.answer?'success':'accent'}><h2 className="t-h3">{answer===q.answer?'答對了！':'這題再練習一次'}</h2><p>{q.explanation}</p><a href={q.source} target="_blank" rel="noopener noreferrer">查看官方參考來源（新視窗）</a></Card>}</>}
 {mode==='finish'&&<><Card tone="tint"><h2 className="t-h2">本次挑戰完成</h2><p className="t-display">{Math.round(right/deck.length*100)} 分</p><p>答對 {right}／{deck.length} 題，獲得 {earned} XP</p><p className="t-small t-muted">成績已儲存在此瀏覽器，並寫入 F19 學習紀錄。</p></Card><Card><h2 className="t-h3">下一步</h2><p>答錯的題目已收進錯題本。回到知識王可以再練習，累積進步紀錄。</p><Button block onClick={()=>start('daily')}>再挑戰一回合</Button><Button block variant="secondary" onClick={()=>setMode('home')}>查看成就與錯題</Button></Card></>}
 </QuizTemplate>;
}
