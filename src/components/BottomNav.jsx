import { NavLink } from 'react-router-dom';
import { LayoutDashboard, ArrowLeftRight, BookOpen, Settings } from 'lucide-react';

const ITEMS = [
  { to: '/',             label: 'Dashboard', Icon: LayoutDashboard },
  { to: '/transactions', label: 'History',   Icon: ArrowLeftRight },
  { to: '/books',        label: 'Books',     Icon: BookOpen },
  { to: '/settings',     label: 'Settings',  Icon: Settings },
];

export default function BottomNav() {
  return (
    <nav className="bottom-nav">
      {ITEMS.map(function(item) {
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={function(p) { return 'bottom-nav-item' + (p.isActive ? ' active' : ''); }}
          >
            {function(p) {
              return (
                <>
                  <item.Icon strokeWidth={p.isActive ? 2.2 : 1.7} />
                  <span>{item.label}</span>
                </>
              );
            }}
          </NavLink>
        );
      })}
    </nav>
  );
}
