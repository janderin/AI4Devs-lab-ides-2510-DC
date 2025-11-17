import React, { useEffect, useRef } from 'react';

type Props = {
  open: boolean;
  title?: string;
  description?: string;
  placeholder?: string;
  confirmText?: string;
  value: string;
  onChange: (v: string) => void;
  onCancel: () => void;
  onConfirm: () => void;
};

export default function ConfirmModal({
  open,
  title = 'Confirmar acción',
  description = 'Escribe eliminar en el campo para confirmar la eliminación.',
  placeholder = 'escribir "eliminar" aquí',
  confirmText = 'Eliminar',
  value,
  onChange,
  onCancel,
  onConfirm,
}: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onCancel();
    }
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 0);
      window.addEventListener('keydown', onKey);
    }
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      aria-describedby="confirm-modal-desc"
      style={{
        position: 'fixed',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(0,0,0,0.4)',
        zIndex: 9999,
      }}
    >
      <div style={{
        background: 'white',
        padding: 20,
        borderRadius: 8,
        width: 480,
        maxWidth: '90%',
        boxShadow: '0 8px 24px rgba(0,0,0,0.2)'
      }}>
        <h3 id="confirm-modal-title" style={{ marginTop: 0 }}>{title}</h3>
        <p id="confirm-modal-desc">{description}</p>

        <label style={{ display: 'block', marginBottom: 8 }}>
          <span style={{ display: 'block', fontSize: 12, color: '#444', marginBottom: 6 }}>Confirmar:</span>
          <input
            ref={inputRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            aria-label="Confirmación de eliminación"
            style={{ width: '100%', padding: '8px 10px', borderRadius: 4, border: '1px solid #ccc' }}
          />
        </label>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12 }}>
          <button onClick={onCancel} style={{ padding: '8px 12px', background: '#eee', borderRadius: 4, border: 'none' }}>Cancelar</button>
          <button
            onClick={onConfirm}
            disabled={value.trim().toLowerCase() !== 'eliminar'}
            style={{
              padding: '8px 12px',
              background: value.trim().toLowerCase() === 'eliminar' ? '#c62828' : '#f0a4a4',
              color: 'white',
              border: 'none',
              borderRadius: 4,
              cursor: value.trim().toLowerCase() === 'eliminar' ? 'pointer' : 'not-allowed'
            }}
          >{confirmText}</button>
        </div>
      </div>
    </div>
  );
}
