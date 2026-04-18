export default function ConfirmDialog({ open, title, description, confirmLabel, onConfirm, onCancel }) {
  if (!confirmLabel) confirmLabel = 'Delete';
  if (!open) return null;
  return (
    <div className="dialog-overlay">
      <div className="dialog">
        <div className="dialog-title">{title}</div>
        <div className="dialog-desc">{description}</div>
        <div className="dialog-actions">
          <button className="btn btn-secondary" onClick={onCancel}>Cancel</button>
          <button className="btn btn-danger" onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}
