import { useState } from 'react';
import { Button, ButtonLink, Card, Tag } from '../shared/components';
import { ListTemplate } from '../shared/templates';
const news=[
 {title:'司法新聞與最新消息',desc:'司法院官方新聞索引，含各法院新聞、制度更新及司法宣導；點選後查看最新公告。',url:'https://www.judicial.gov.tw/tw/lp-2372-5.html',type:'即時官方入口'},
 {title:'國民法官專區',desc:'國民法官制度、權利義務、教學資料及最新相關消息。',url:'https://www.judicial.gov.tw/tw/mp-5.html',type:'制度與時事'},
 {title:'全國法規資料庫',desc:'查詢現行法律條文與修正沿革；先確認施行日期及條文版本。',url:'https://law.moj.gov.tw/',type:'法規更新'},
 {title:'消費者保護資訊',desc:'與網購、消費爭議相關的官方資訊和申訴管道。',url:'https://cpc.ey.gov.tw/',type:'生活法律'},
];
const events=[
 {title:'司法院「與民有約」參訪',desc:'學校、機關及團體可依官方方式提出申請；網站公告原則上須提前至少兩個月聯繫。是否可參訪應以承辦單位回覆為準。',url:'https://www.judicial.gov.tw/tw/cp-218-17-5754c-1.html',type:'團體參訪'},
 {title:'法院活動與國民法官體驗資訊',desc:'由司法院國民法官專區查詢各法院制度宣導與體驗活動；不代表目前有開放報名的梯次。',url:'https://www.judicial.gov.tw/tw/mp-5.html',type:'體驗活動'},
 {title:'司法院最新公告',desc:'查看最新的司法參訪、法治教育、模擬法庭及體驗營消息，請依各場公告確認資格、地點與報名時間。',url:'https://www.judicial.gov.tw/tw/mp-1.html',type:'活動查詢'},
];
export function JusticeResourcesPage(){const [tab,setTab]=useState<'news'|'events'>('news');const items=tab==='news'?news:events;
 return <ListTemplate title="司法時事與參訪活動" moduleTag="司法素養資源" backTo="/" intro="整理官方司法時事、國民法官與法庭參訪資源。內容為精選連結，並非自動同步的即時新聞或報名名額。">
 <Card tone="tint"><h2 className="t-h2">從新聞認識制度，從體驗加深印象</h2><p className="t-small">查到一則新聞後，先核對發布日期、法院、事實和法律觀念；想進一步體驗可從官方頁面查詢活動。</p><p className="t-caption t-muted">官方入口檢查日期：2026-12-24｜新消息與報名資訊請以連結網站為準</p></Card>
 <div className="row gap-2"><Button block variant={tab==='news'?'primary':'secondary'} onClick={()=>setTab('news')}>司法時事／法律資訊</Button><Button block variant={tab==='events'?'primary':'secondary'} onClick={()=>setTab('events')}>法庭參訪／體驗營</Button></div>
 {items.map(it=><Card key={it.title}><div className="row between"><h2 className="t-h3">{it.title}</h2><Tag>{it.type}</Tag></div><p className="t-small">{it.desc}</p><a href={it.url} target="_blank" rel="noopener noreferrer">開啟官方網站，查看最新資訊</a></Card>)}
 <Card><h2 className="t-h3">相關學習活動</h2><p className="t-small">先挑戰法律知識王，再進入國民法官教學體驗，最後回到官方網站確認參訪資訊。</p><ButtonLink to="/g2/quiz" block>開始法律知識王</ButtonLink><ButtonLink to="/g6/lay-judge" block variant="secondary">進入國民法官體驗</ButtonLink></Card>
 <p className="t-caption t-muted">注意：本頁不會代替官方報名或提供法律個案意見。未顯示活動日期的項目代表資訊入口，不能當作正在招生的活動。</p>
 </ListTemplate>;
}
