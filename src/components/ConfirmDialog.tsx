import { useEffect, useRef, type ReactNode } from 'react';

interface ModalDialogProps {
  open: boolean;
  title: string;
  onClose: () => void;
  wide?: boolean;
  children: ReactNode;
}

/** Accessible native <dialog> modal with Escape close and backdrop click handling. */
export function ModalDialog({ open, title, onClose, wide = false, children }: ModalDialogProps) {
  const ref = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  if (!open) return null;

  return (
    <dialog
      ref={ref}
      className={`app-dialog ${wide ? 'app-dialog-wide' : ''}`}
      aria-labelledby="app-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="dialog-body stack-md">
        <div className="row-between dialog-head">
          <h2 id="app-dialog-title" style={{ margin: 0, fontSize: '1.12rem' }}>
            {title}
          </h2>
          <button
            type="button"
            className="btn btn-sm"
            aria-label="Đóng cửa sổ"
            onClick={onClose}
          >
            Đóng
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
