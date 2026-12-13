/* 第 4 組：開庭前準備與調解（F08、F09、F16）
   這個檔案和整個 group4 資料夾只有第 4 組可以改。
   做法：把 FeaturePlaceholder 換成自己做的頁面（放在 ./pages/），路徑不要改。 */
import type { RouteObject } from 'react-router-dom';
import { FeaturePlaceholder, GroupHome } from '../../app/pages';

export const routes: RouteObject[] = [
  { path: '/g4', element: <GroupHome groupId="group4" /> },
  { path: '/g4/issues', element: <FeaturePlaceholder groupId="group4" feature="F08" /> },
  { path: '/g4/pleading', element: <FeaturePlaceholder groupId="group4" feature="F09" /> },
  { path: '/g4/mediation', element: <FeaturePlaceholder groupId="group4" feature="F16" /> },
];
