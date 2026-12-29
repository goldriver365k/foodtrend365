import { NavLink, Outlet, ScrollRestoration } from 'react-router'
import { cn } from '@/lib/utils'
import { Header } from './header'
import { TAB_ITEMS } from './nav-items'

export function Layout() {
  return (
    <div className="flex min-h-dvh flex-col pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0">
      <Header />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4">
        <Outlet />
      </main>
      <footer className="mx-auto flex w-full max-w-5xl flex-wrap justify-between gap-2 px-4 py-10 text-xs text-muted-foreground">
        <span>FOODTREND365 · 푸드트랜드365</span>
        <a href={`${import.meta.env.BASE_URL}third-party-notices.txt`} className="hover:underline">
          오픈소스 라이선스
        </a>
      </footer>
      <nav
        aria-label="하단 메뉴"
        className="fixed inset-x-0 bottom-0 z-40 border-t bg-background pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <ul className="grid h-16 grid-cols-5">
          {TAB_ITEMS.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                end
                className={({ isActive }) =>
                  cn(
                    'flex h-full flex-col items-center justify-center gap-1 text-xs',
                    isActive ? 'font-bold text-brand-text' : 'text-muted-foreground',
                  )
                }
              >
                <Icon className="size-5" />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <ScrollRestoration />
    </div>
  )
}
