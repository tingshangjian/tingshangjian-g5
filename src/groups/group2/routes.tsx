/* 第 2 組：法律觀念與題庫（F04、F05、F18）
   這個檔案和整個 group2 資料夾只有第 2 組可以改。
   做法：把 FeaturePlaceholder 換成自己做的頁面（放在 ./pages/），路徑不要改。 */
import type { RouteObject } from 'react-router-dom';
import { FeaturePlaceholder, GroupHome } from '../../app/pages';
import { QuizGamePage } from './pages/QuizGamePage';

export const routes: RouteObject[] = [
  { path: '/g2', element: <GroupHome groupId="group2" /> },
  { path: '/g2/myths', element: <FeaturePlaceholder groupId="group2" feature="F04" /> },
  { path: '/g2/glossary', element: <FeaturePlaceholder groupId="group2" feature="F05" /> },
  { path: '/g2/quiz', element: <QuizGamePage /> },
];
