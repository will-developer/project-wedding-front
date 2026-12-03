import { useId, useRef } from 'react';
import { Search, X } from 'lucide-react';
import styles from './AdminSearch.module.css';

interface AdminSearchProps {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  result: string;
  disabled?: boolean;
}

export function AdminSearch({ label, placeholder, value, onChange, result, disabled }: AdminSearchProps) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);

  return (
    <div className={styles.toolbar}>
      <div className={styles.field}>
        <label htmlFor={id}>{label}</label>
        <div className={styles.control}>
          <Search size={17} aria-hidden="true" />
          <input ref={input} id={id} type="search" value={value} placeholder={placeholder} disabled={disabled}
            onChange={(event) => onChange(event.target.value)} />
          {value && <button type="button" aria-label="Limpar busca" disabled={disabled} onClick={() => {
            onChange('');
            input.current?.focus();
          }}><X size={17} aria-hidden="true" /></button>}
        </div>
      </div>
      <p className={styles.result} role="status">{result}</p>
    </div>
  );
}
