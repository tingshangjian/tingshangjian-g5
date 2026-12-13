/* 第 5 組：單人模擬法庭（F11、F13）
   這個檔案和整個 group5 資料夾只有第 5 組可以改。
   做法：把 FeaturePlaceholder 換成自己做的頁面（放在 ./pages/），路徑不要改。 */
import type { RouteObject } from 'react-router-dom';
import { GroupHome } from '../../app/pages';
import { CourtPage } from './pages/CourtPage';

export const routes: RouteObject[] = [
  { path: '/g5', element: <GroupHome groupId="group5" /> },
  { path: '/g5/court', element: <CourtPage /> },
];
