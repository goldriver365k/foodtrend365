import { createBrowserRouter } from 'react-router'
import { Layout } from '@/components/layout/layout'
import { StateMessage } from '@/components/state-message'
import { ChartPage } from '@/pages/chart-page'
import { MyPage } from '@/pages/my-page'
import { ChartsPage, ComingSoonPage, NotFoundPage } from '@/pages/static-pages'

export const router = createBrowserRouter(
  [
    {
      element: <Layout />,
      hydrateFallbackElement: <StateMessage title="불러오는 중입니다" />,
      children: [
        ...['/', '/rising', '/sns', '/global'].map((path) => ({ path, element: <ChartPage /> })),
        {
          path: '/menu/:id',
          lazy: async () => ({ Component: (await import('@/pages/menu-detail-page')).default }),
        },
        {
          path: '/ingredients',
          lazy: async () => ({ Component: (await import('@/pages/ingredients-page')).default }),
        },
        {
          path: '/lab',
          lazy: async () => ({ Component: (await import('@/pages/lab-page')).default }),
        },
        {
          path: '/brands',
          lazy: async () => ({ Component: (await import('@/pages/brands-page')).default }),
        },
        {
          path: '/news',
          lazy: async () => ({ Component: (await import('@/pages/news-page')).default }),
        },
        { path: '/my', element: <MyPage /> },
        { path: '/charts', element: <ChartsPage /> },
        { path: '/login', element: <ComingSoonPage /> },
        { path: '*', element: <NotFoundPage /> },
      ],
    },
  ],
  { basename: import.meta.env.BASE_URL },
)
