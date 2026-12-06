import { useEffect, useRef, useState } from 'react';
import { Check, Copy, QrCode } from 'lucide-react';
import { exportInviteQr } from './exportInviteQr';
import styles from './InviteGroups.module.css';

interface InviteCodeProps {
  code: string;
  groupName: string;
  onError: (message: string) => void;
}

export function InviteCode({ code, groupName, onError }: InviteCodeProps) {
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);
  const copying = useRef(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function copy() {
    if (copying.current) return;
    copying.current = true;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      setCopied(false);
      onError('Não foi possível copiar o código. Selecione o código do convite e copie manualmente.');
    } finally {
      copying.current = false;
    }
  }

  async function downloadQr() {
    setExporting(true);
    try {
      await exportInviteQr(code, groupName);
    } catch {
      onError('Não foi possível exportar o QR Code do convite. Tente novamente.');
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className={styles.code}>
      <span>Código do convite</span>
      <div className={styles.codeActions}>
        <code>{code}</code>
        <button type="button" className={styles.copy} aria-label={`Copiar código do grupo ${groupName}`} onClick={copy}>
          {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
          {copied ? 'Copiado' : 'Copiar'}
        </button>
        <button type="button" className={styles.copy} disabled={exporting}
          aria-label={`Exportar QR Code em SVG do grupo ${groupName}`} onClick={() => void downloadQr()}>
          <QrCode size={16} aria-hidden="true" />
          {exporting ? 'Exportando…' : 'Exportar QR em SVG'}
        </button>
      </div>
      <span className={styles.hidden} role="status">{copied ? `Código do grupo ${groupName} copiado.` : ''}</span>
    </div>
  );
}
