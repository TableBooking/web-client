import { useEffect, useId, useRef } from 'react';
import type { ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
}

export function Modal({ isOpen, onClose, title, description, children, maxWidth = 'md' }: ModalProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  useEffect(() => {
    if (!isOpen) return;
    const element = dialog.current;
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    element?.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      element?.close();
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus({ preventScroll: true });
    };
  }, [isOpen]);

  if (!isOpen) return null;
  const widths = { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-lg', xl: 'max-w-xl', '2xl': 'max-w-2xl' };
  return (
    <dialog ref={dialog} aria-labelledby={titleId} aria-describedby={description ? descriptionId : undefined}
      onCancel={event => { event.preventDefault(); onClose(); }}
      onClick={event => { if (event.target === event.currentTarget) onClose(); }}
      className={`site-modal ${widths[maxWidth]} w-[calc(100%-32px)] rounded-2xl border border-ink-200 bg-white p-0 text-ink-900 shadow-2xl`}>
      <div className="flex items-start justify-between gap-4 border-b border-ink-100 px-6 py-5">
        <div><h2 id={titleId} className="app-section-title">{title}</h2>{description && <p id={descriptionId} className="mt-2 leading-relaxed text-ink-600">{description}</p>}</div>
        <button type="button" onClick={onClose} aria-label="Close dialog" className="app-icon-button shrink-0 text-ink-500 hover:bg-ink-100 hover:text-ink-900"><X className="h-5 w-5" aria-hidden="true" /></button>
      </div>
      <div className="p-6">{children}</div>
    </dialog>
  );
}
