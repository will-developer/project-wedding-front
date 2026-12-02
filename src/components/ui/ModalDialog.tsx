import { useEffect, useRef } from 'react';
import type { ComponentPropsWithoutRef } from 'react';

type ModalDialogProps = Omit<ComponentPropsWithoutRef<'dialog'>, 'open'>;

export function ModalDialog({ children, ...props }: ModalDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;

    const trigger = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    node.showModal();
    document.body.style.overflow = 'hidden';

    return () => {
      node.close();
      document.body.style.overflow = previousOverflow;
      if (trigger instanceof HTMLElement && trigger.isConnected) {
        trigger.focus({ preventScroll: true });
      }
    };
  }, []);

  return <dialog ref={dialog} {...props}>{children}</dialog>;
}
