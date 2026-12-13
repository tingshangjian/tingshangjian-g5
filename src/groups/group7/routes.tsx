/* 第 7 組：回饋報告、學習歷程與教師後台（F17、F19、F20）
   這個檔案和整個 group7 資料夾只有第 7 組可以改。
   做法：把 FeaturePlaceholder 換成自己做的頁面（放在 ./pages/），路徑不要改。 */
import type { RouteObject } from 'react-router-dom';
import { FeaturePlaceholder, GroupHome } from '../../app/pages';

export const routes: RouteObject[] = [
  { path: '/g7', element: <GroupHome groupId="group7" /> },
  { path: '/g7/report', element: <FeaturePlaceholder groupId="group7" feature="F17" /> },
  { path: '/g7/me', element: <FeaturePlaceholder groupId="group7" feature="F19" /> },
  { path: '/g7/teacher', element: <FeaturePlaceholder groupId="group7" feature="F20" /> },
];
