/* 第 1 組：認識法庭（F01、F02、F03）
   這個檔案和整個 group1 資料夾只有第 1 組可以改。
   做法：把 FeaturePlaceholder 換成自己做的頁面（放在 ./pages/），路徑不要改。 */
import type { RouteObject } from 'react-router-dom';
import { FeaturePlaceholder, GroupHome } from '../../app/pages';

export const routes: RouteObject[] = [
  { path: '/g1', element: <GroupHome groupId="group1" /> },
  { path: '/g1/tour', element: <FeaturePlaceholder groupId="group1" feature="F01" /> },
  { path: '/g1/flow', element: <FeaturePlaceholder groupId="group1" feature="F02" /> },
  { path: '/g1/checklist', element: <FeaturePlaceholder groupId="group1" feature="F03" /> },
];
