import type { MouseEvent } from 'react';
import { CalendarDays, Flower2, Gift, LayoutDashboard, LogOut, Tags, Users } from 'lucide-react';
import { adminSections } from './adminNavigation';
import type { AdminSection } from './adminNavigation';
import styles from './AdminSidebar.module.css';

const icons = { event: CalendarDays, overview: LayoutDashboard, guests: Users, categories: Tags, gifts: Gift };

interface AdminSidebarProps {
  login: string;
  section: AdminSection;
  hasEvent: boolean;
  pending: boolean;
  signingOut: boolean;
  onNavigate: (event: MouseEvent<HTMLAnchorElement>) => void;
  onLogout: () => void;
}

export function AdminSidebar({ login, section, hasEvent, pending, signingOut, onNavigate, onLogout }: AdminSidebarProps) {
  return (
    <aside className={styles.sidebar} aria-label="Painel administrativo">
      <div className={styles.brand}>
        <Flower2 size={28} strokeWidth={1.25} aria-hidden="true" />
        <span>Wedding System</span>
      </div>
      <nav className={styles.navigation} aria-label="Seções do painel">
        {adminSections.filter((item) => hasEvent || item.id === 'event').map((item) => {
          const Icon = icons[item.id];
          return (
            <a key={item.id} href={`/admin/${item.path}`}
              aria-current={section === item.id ? 'page' : undefined}
              aria-disabled={(pending || signingOut) && section !== item.id ? true : undefined}
              onClick={onNavigate}>
              <Icon size={18} aria-hidden="true" />
              {item.label}
            </a>
          );
        })}
      </nav>
      <div className={styles.account}>
        <span className={styles.identity}>{login}</span>
        <button type="button" onClick={onLogout} disabled={signingOut || pending} className={styles.logout}>
          <LogOut size={17} aria-hidden="true" />{signingOut ? 'Saindo…' : 'Sair'}
        </button>
      </div>
    </aside>
  );
}
