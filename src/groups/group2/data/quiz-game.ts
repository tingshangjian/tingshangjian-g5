// 教學示範題：上線前應經法律背景人士逐題審核。各題附學習解析與官方查詢入口。
export type QuizQuestion = { id: string; topic: string; level: number; question: string; options: [string,string,string,string]; answer: number; explanation: string; source: string };
export const QUESTIONS: QuizQuestion[] = [
  {id:'q01',topic:'租賃',level:1,question:'房東扣除押金發生爭議時，最適合先做哪件事？',options:['直接丟棄租約','保存租約、付款及屋況資料','只在網路留言','認定一定能全額取回'],answer:1,explanation:'保存契約、付款、交屋照片及雙方溝通紀錄，才能釐清事實；是否應扣款仍須依實際契約與法律判斷。',source:'https://law.moj.gov.tw/'},
  {id:'q02',topic:'法庭程序',level:1,question:'在法庭上想要補充發言，較適當的方式是？',options:['直接打斷對方','由朋友代替喊話','依庭上指示適時發言','離開席位走向法官'],answer:2,explanation:'模擬開庭應尊重程序及審判長的發言安排。',source:'https://www.judicial.gov.tw/'},
  {id:'q03',topic:'證據',level:1,question:'想證明曾支付租屋押金，何者通常較有幫助？',options:['押金轉帳紀錄','朋友的猜測','未確認來源的截圖','只說我很確定'],answer:0,explanation:'可查驗的付款資料能協助說明具體事實，但仍需搭配契約及相關情況。',source:'https://law.moj.gov.tw/'},
  {id:'q04',topic:'國民法官',level:1,question:'國民法官會和誰一起參與重大刑事案件審理？',options:['房東','職業法官','公證人','學校老師'],answer:1,explanation:'國民法官與職業法官共同參與特定重大刑事案件審理。',source:'https://social.judicial.gov.tw/CJlandingpage/'},
  {id:'q05',topic:'法庭程序',level:1,question:'看到網路流傳的法律說法時，最好的做法是？',options:['直接轉傳','只看標題','查官方法律資料及日期','只看留言數'],answer:2,explanation:'法律規定和制度可能變動，應查核官方法規、發布日期和適用情境。',source:'https://law.moj.gov.tw/'},
  {id:'q06',topic:'勞動',level:2,question:'發生工資爭議時，哪種資料最值得保存？',options:['無關的影片','出勤、薪資及通訊紀錄','只記口頭印象','刪除對話'],answer:1,explanation:'出勤紀錄、薪資單與工作往來可以用來釐清爭點；具體權利依勞動法規判斷。',source:'https://laws.mol.gov.tw/'},
  {id:'q07',topic:'消費',level:2,question:'網購收到與約定不符的商品，哪種做法較妥當？',options:['保留訂單和商品照片','馬上丟掉包裝及訊息','隱瞞商品狀態','只發匿名抱怨'],answer:0,explanation:'保留交易資料與商品實況，才有利於後續溝通或消費申訴。',source:'https://cpc.ey.gov.tw/'},
  {id:'q08',topic:'證據',level:2,question:'在法庭提出照片時，應該補充哪項資訊？',options:['照片有幾個讚','照片想證明的事實與拍攝背景','誰覺得它好看','圖片檔案多大'],answer:1,explanation:'證據需要與待證事實相連結，並清楚交代來源與背景。',source:'https://www.judicial.gov.tw/'},
  {id:'q09',topic:'國民法官',level:2,question:'國民法官參與評議時，應以什麼為判斷基礎？',options:['網路聲量','個人喜好','法庭調查的證據及法律','媒體推測'],answer:2,explanation:'應維持無罪推定與證據裁判觀念，不以未經法庭調查的傳聞代替證據。',source:'https://social.judicial.gov.tw/CJlandingpage/'},
  {id:'q10',topic:'法庭程序',level:2,question:'雙方對「房屋損壞是誰造成」意見不同，這個不同意的事項稱為？',options:['爭點','結案','判決','起訴書'],answer:0,explanation:'爭點是雙方尚有爭執、需要釐清的核心事實或法律問題。',source:'https://www.judicial.gov.tw/'},
  {id:'q11',topic:'國民法官',level:3,question:'國民法官法庭一般由幾名國民法官與幾名職業法官共同組成？',options:['3 名與 6 名','6 名與 3 名','9 名與 0 名','1 名與 1 名'],answer:1,explanation:'依司法院介紹，國民法官法庭由 6 位國民法官、3 位法官組成。',source:'https://www.judicial.gov.tw/tw/lp-1303-1-9-40.html'},
  {id:'q12',topic:'證據',level:3,question:'對方提出一份費用報價單時，較合理的回應是？',options:['認定一定是偽造','認定報價等於已付款','釐清費用項目、必要性與佐證','拒絕看內容'],answer:2,explanation:'報價內容與實際損失不一定相同，應針對費用項目及證明程度具體回應。',source:'https://www.judicial.gov.tw/'},
  {id:'q13',topic:'法庭程序',level:3,question:'一個說法前後矛盾，最應該怎樣改善？',options:['不回應問題','補充時間線與可驗證資料','轉移話題','重複更大聲說'],answer:1,explanation:'完整時間線和證據支持有助於維持陳述一致性。',source:'https://www.judicial.gov.tw/'},
  {id:'q14',topic:'國民法官',level:3,question:'刑事案件中「無罪推定」的核心意思是？',options:['被告一定無罪','判決確定有罪前不得預先當作有罪','新聞報導就可認定有罪','只要有人指控就應判刑'],answer:1,explanation:'應依法定程序認定責任，不能因指控或輿論預先推定有罪。',source:'https://social.judicial.gov.tw/CJlandingpage/'},
  {id:'q15',topic:'租賃',level:3,question:'租屋牆面爭議中，較好的主張方式是？',options:['只說不公平','出示入住及退租照片並說明差異','認定所有痕跡都是房東責任','忽略租約'],answer:1,explanation:'用前後比對的資料說明損壞範圍與形成原因，才能支持具體主張。',source:'https://law.moj.gov.tw/'}
];
