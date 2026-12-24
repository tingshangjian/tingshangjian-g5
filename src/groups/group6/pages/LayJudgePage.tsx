import { useState } from 'react';
import { Button, ButtonLink, Card, Tag } from '../../../shared/components';
import { ContentTemplate } from '../../../shared/templates';
import { recordEvent } from '../../../shared/lib/learningEvents';
const stages = [
 {title:'認識國民法官',intro:'國民法官與職業法官一起參與特定重大刑事案件的審理。請先確認你理解的角色。',question:'國民法官的主要任務是什麼？',options:['聽取證據與主張，和職業法官一起討論判斷','只負責在法庭旁聽','依新聞留言決定結果'],answer:0,reason:'國民法官參與審判、證據調查與評議；並非一般旁聽者。'},
 {title:'審理前的觀念',intro:'模擬案例：發生一起交通衝突，檢方指控甲故意傷害乙。本練習不提供足以定罪的完整證據，不會要求你做出真實罪責判決。',question:'在證據尚未充分調查前，應如何看待被告？',options:['既然遭到起訴就應認定有罪','先聽網路輿論','遵守無罪推定，不預先認定有罪'],answer:2,reason:'刑事審判應依無罪推定與證據裁判原則進行，不能以起訴或傳聞直接定罪。'},
 {title:'模擬調查證據',intro:'檢方提出路口監視器截圖，辯方質疑拍攝角度不足以看清動作。',question:'面對這項有爭議的證據，最適合先做什麼？',options:['只看一張截圖就確定發生什麼','要求釐清完整影片、時間、視角及證據限制','忽略辯方的說明'],answer:1,reason:'評價證據時要理解來源、前後脈絡及證明力限制。'},
 {title:'模擬評議',intro:'其他模擬國民法官表示：「大家都說甲有問題，所以應該有罪。」',question:'你會如何回應這個意見？',options:['表示同意，因為人多就對','暫時停止思考','提醒應依庭上證據與法律討論，不受輿論影響'],answer:2,reason:'評議應獨立判斷並尊重不同觀點，不能把多數直覺當成證據。'},
];
export function LayJudgePage(){const [step,setStep]=useState(0);const [answers,setAnswers]=useState<number[]>([]);const [done,setDone]=useState(false);const current=stages[step];const choice=answers[step];const score=answers.reduce((sum,a,i)=>sum+(a===stages[i].answer?1:0),0);
 function next(){if(step<stages.length-1){setStep(v=>v+1);return;}recordEvent({group:'group6',feature:'F15',event:'completed',score:score/stages.length,skills:{procedure:score/stages.length,concept:score/stages.length},detail:{mode:'lay_judge_guided_experience',answers}});setDone(true);}
 return <ContentTemplate title="F15 國民法官體驗" moduleTag="C 模擬法庭" backTo="/g6" steps={!done?{steps:stages.map(s=>s.title),current:step}:undefined} goal={{goal:'透過模擬評議理解無罪推定、證據裁判及理性討論。'}}>
 {!done?<><Card tone="tint"><Tag>教學情境｜非真實判決</Tag><h2 className="t-h2">{current.title}</h2><p>{current.intro}</p></Card><Card><h2 className="t-h3">{current.question}</h2><div className="stack gap-2">{current.options.map((option,i)=><Button key={i} variant={choice===i?'primary':'secondary'} onClick={()=>{if(choice===undefined)setAnswers(a=>[...a,i]);}}>{String.fromCharCode(65+i)}. {option}</Button>)}</div></Card>{choice!==undefined&&<Card tone={choice===current.answer?'success':'accent'}><h2 className="t-h3">{choice===current.answer?'觀念正確':'這裡需要再思考'}</h2><p>{current.reason}</p></Card>}<Button block disabled={choice===undefined} onClick={next}>{step===stages.length-1?'完成體驗並產生學習小結':'繼續下一階段'}</Button></>:<><Card tone="tint"><h2 className="t-h2">國民法官體驗完成</h2><p className="t-display">{score}／{stages.length}</p><p>這是法庭素養練習答題結果，不代表對真實案件的裁判能力。</p></Card><Card><h2 className="t-h3">綜合學習回饋</h2><p><strong>做得好的地方：</strong>{score?'已能在部分情境中辨識需要依證據與程序思考。':'你完成了完整流程，開始認識國民法官的職責。'}</p><p><strong>需要改善：</strong>{score===stages.length?'可以再練習面對互相矛盾的證據時，如何詢問並討論。':'請回顧答錯的階段，特別是無罪推定及證據限制。'}</p><p><strong>下次怎麼練習：</strong>先說出自己掌握的證據，再指出不確定的地方，避免先入為主。</p><Button block onClick={()=>{setStep(0);setAnswers([]);setDone(false);}}>重新體驗</Button><ButtonLink to="/resources" block variant="secondary">查詢國民法官與司法參訪官方資訊</ButtonLink></Card></>}
 <Card><p className="t-small t-muted">參考來源：<a href="https://social.judicial.gov.tw/CJlandingpage/" target="_blank" rel="noopener noreferrer">司法院國民法官制度介紹</a>。此為簡化教學模擬，不等同真實國民法官的選任、審理與評議程序。</p></Card>
 </ContentTemplate>;
}
