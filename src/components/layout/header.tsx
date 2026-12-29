import { User } from 'lucide-react'
import { Link, NavLink } from 'react-router'
import { AnimatedGradientText } from '@/components/ui/animated-gradient-text'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import { NAV_ITEMS } from './nav-items'
import { SearchBox } from './search-box'

export function Header() {
  return (
    <header className="border-t-4 border-b border-t-brand">
      <div className="mx-auto grid max-w-5xl grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3 px-4 py-3 md:grid-cols-[auto_minmax(0,28rem)_auto] md:justify-between md:py-5">
        <Link to="/" className="justify-self-start text-xl font-extrabold tracking-tight md:text-2xl">
          <AnimatedGradientText colorFrom="var(--brand-solid)" colorTo="var(--brand-second)">
            FOODTREND365
          </AnimatedGradientText>
        </Link>
        <div className="order-3 col-span-2 md:order-none md:col-span-1">
          <SearchBox />
        </div>
        <div className="flex items-center gap-1 justify-self-end">
          <Button variant="ghost" asChild>
            <Link to="/login">로그인</Link>
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="rounded-full border-brand bg-brand-soft text-brand-text">
                <User /> MY
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-36">
              <DropdownMenuItem asChild>
                <Link to="/my">관심 메뉴</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/login">로그인</Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <nav aria-label="주 메뉴" className="mx-auto max-w-5xl px-4">
        <ul className="scroll-strip gap-6">
          {NAV_ITEMS.map((item) => (
            <li key={item.to} className="shrink-0">
              <NavLink
                to={item.to}
                end
                className={({ isActive }) =>
                  cn(
                    'block border-b-2 py-2.5 text-[15px] whitespace-nowrap',
                    isActive
                      ? 'border-brand font-bold text-brand-text'
                      : 'border-transparent text-muted-foreground hover:text-foreground',
                  )
                }
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}
