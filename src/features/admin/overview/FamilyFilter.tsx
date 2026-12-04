import { useEffect, useId, useRef } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import styles from './AdminOverview.module.css';

interface FamilyFilterProps<Value extends string> {
  label: string;
  options: ReadonlyArray<readonly [Value, string]>;
  value: Value;
  onChange: (value: Value) => void;
}

export function FamilyFilter<Value extends string>({ label, options, value, onChange }: FamilyFilterProps<Value>) {
  const id = useId();
  const details = useRef<HTMLDetailsElement>(null);
  const summary = useRef<HTMLElement>(null);

  useEffect(() => {
    function closeOutside(event: PointerEvent) {
      const control = details.current;
      if (control?.open && event.target instanceof Node && !control.contains(event.target)) control.open = false;
    }
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, []);

  function close() {
    if (details.current) details.current.open = false;
    summary.current?.focus({ preventScroll: true });
  }

  return <div className={styles.filterField}>
    <span id={`${id}-label`}>{label}</span>
    <details ref={details} className={styles.filterDropdown}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !event.currentTarget.open) return;
        event.preventDefault();
        event.stopPropagation();
        close();
      }}>
      <summary ref={summary} aria-labelledby={`${id}-label ${id}-value`}>
        <span id={`${id}-value`}>{options.find(([key]) => key === value)?.[1]}</span>
        <ChevronDown size={16} aria-hidden="true" />
      </summary>
      <div className={styles.filterOptions} role="group" aria-labelledby={`${id}-label`}>
        {options.map(([key, text]) => <button key={key} type="button" aria-pressed={key === value}
          onClick={() => { onChange(key); close(); }}>
          <span>{text}</span>{key === value && <Check size={15} aria-hidden="true" />}
        </button>)}
      </div>
    </details>
  </div>;
}
