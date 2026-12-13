/* 第 3 組：案件調查（F06、F07、F10）
   這個檔案和整個 group3 資料夾只有第 3 組可以改。
   做法：把 FeaturePlaceholder 換成自己做的頁面（放在 ./pages/），路徑不要改。 */
import type { RouteObject } from 'react-router-dom';
import { FeaturePlaceholder, GroupHome } from '../../app/pages';

export const routes: RouteObject[] = [
  { path: '/g3', element: <GroupHome groupId="group3" /> },
  { path: '/g3/case', element: <FeaturePlaceholder groupId="group3" feature="F06" /> },
  { path: '/g3/timeline', element: <FeaturePlaceholder groupId="group3" feature="F07" /> },
];
