import type { ReactNode } from 'react';
import styles from './AdminSectionHeader.module.css';

interface AdminSectionHeaderProps {
  id: string;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function AdminSectionHeader({ id, title, description, action }: AdminSectionHeaderProps) {
  return (
    <header className={styles.heading}>
      <div className={styles.copy}>
        <h1 id={id} tabIndex={-1}>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action}
    </header>
  );
}
