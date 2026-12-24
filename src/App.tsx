/* 路由總表。由組長維護。各組的頁面路由寫在 src/groups/groupN/routes.tsx。 */
import { createBrowserRouter, RouterProvider, type RouteObject } from 'react-router-dom';
import { DemoPage, HelpPage, HomePage, NotFoundPage, PathPage } from './app/pages';
import { JusticeResourcesPage } from './app/JusticeResourcesPage';
import { GuidedChatExample } from './shared/examples/GuidedChatExample';
import { routes as g1 } from './groups/group1/routes';
import { routes as g2 } from './groups/group2/routes';
import { routes as g3 } from './groups/group3/routes';
import { routes as g4 } from './groups/group4/routes';
import { routes as g5 } from './groups/group5/routes';
import { routes as g6 } from './groups/group6/routes';
import { routes as g7 } from './groups/group7/routes';

const routes: RouteObject[] = [
  { path: '/', element: <HomePage /> },
  { path: '/path', element: <PathPage /> },
  { path: '/demo', element: <DemoPage /> },
  { path: '/help', element: <HelpPage /> },
  { path: '/resources', element: <JusticeResourcesPage /> },
  { path: '/examples/npc', element: <GuidedChatExample /> },
  ...g1, ...g2, ...g3, ...g4, ...g5, ...g6, ...g7,
  { path: '*', element: <NotFoundPage /> },
];

const router = createBrowserRouter(routes);

export default function App() {
  return <RouterProvider router={router} />;
}
