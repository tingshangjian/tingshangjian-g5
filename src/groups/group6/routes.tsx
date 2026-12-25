/* 第 6 組：雙人對練、筆錄、國民法官（F12、F14、F15）
   這個檔案和整個 group6 資料夾只有第 6 組可以改。
   做法：把 FeaturePlaceholder 換成自己做的頁面（放在 ./pages/），路徑不要改。 */
import type { RouteObject } from 'react-router-dom';
import { FeaturePlaceholder, GroupHome } from '../../app/pages';
import { LayJudgePage } from './pages/LayJudgePage';

export const routes: RouteObject[] = [
  { path: '/g6', element: <GroupHome groupId="group6" /> },
  { path: '/g6/duo', element: <FeaturePlaceholder groupId="group6" feature="F12" /> },
  { path: '/g6/transcript', element: <FeaturePlaceholder groupId="group6" feature="F14" /> },
  { path: '/g6/lay-judge', element: <LayJudgePage /> },
];
