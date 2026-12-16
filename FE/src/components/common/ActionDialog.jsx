import { useEffect, useId, useRef } from 'react';
import './ActionDialog.css';

export default function ActionDialog({ title, children, onClose, busy = false }) {
  const dialog = useRef(null);
  const titleId = useId();
  useEffect(() => {
    const previous = document.activeElement;
    dialog.current.showModal();
    return () => { dialog.current?.close(); if (previous?.isConnected) previous.focus(); };
  }, []);
  return <dialog ref={dialog} className="action-dialog" aria-labelledby={titleId}
    onCancel={(event) => { event.preventDefault(); if (!busy) onClose(); }}>
    <header className="action-dialog__header"><h2 id={titleId}>{title}</h2>
      <button type="button" className="ui-button" disabled={busy} onClick={onClose} aria-label="Đóng hộp thoại">Đóng</button></header>
    {children}
  </dialog>;
}
