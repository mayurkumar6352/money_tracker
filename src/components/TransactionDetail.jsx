import { useState } from 'react';
import { X, Pencil, Trash2, MoreHorizontal } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { useToast } from '../hooks/useToast';
import { getCat, fmtFull } from '../utils/constants';
import ConfirmDialog from './ConfirmDialog';
import { ICONS } from './CategoryIcon';

export default function TransactionDetail({ tx, onClose, onEdit }) {
  var app = useApp();
  var delTx = app.delTx; var settings = app.settings;
  var toast = useToast().toast;
  var confirmState = useState(false);
  var confirmOpen = confirmState[0]; var setConfirmOpen = confirmState[1];

  if (!tx) return null;
  var cat = getCat(tx.category);

  function handleDelete() {
    delTx(tx.id);
    toast('Transaction deleted', 'success');
    setConfirmOpen(false);
    onClose();
  }

  var rows = [
    { label: 'Type',     value: tx.type === 'expense' ? 'Expense' : 'Income' },
    { label: 'Category', value: cat.label },
    { label: 'Date',     value: new Date(tx.date).toLocaleDateString('en-IN', { weekday: 'short', year: 'numeric', month: 'long', day: 'numeric' }) },
    tx.notes ? { label: 'Notes', value: tx.notes } : null,
    { label: 'Added',    value: new Date(tx.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) },
  ].filter(Boolean);

  var Icon = ICONS[tx.category] || MoreHorizontal;

  return (
    <>
      {/*
       * Uses .td-overlay — a centred overlay (not bottom-sheet).
       * The card floats in the middle of the screen with:
       *   - 20px margin from every edge
       *   - 20px border-radius on all corners
       *   - max-width so it looks good on tablet/desktop too
       * This matches the design pattern of iOS action sheets and
       * avoids the "sticks to top" problem shown in the screenshot.
       */}
      <div
        className="td-overlay"
        onClick={function(e) { if (e.target === e.currentTarget) onClose(); }}
      >
        <div className="td-card">

          {/* Close button */}
          <button
            className="btn-icon td-close"
            onClick={onClose}
            type="button"
          >
            <X size={18} />
          </button>

          {/* Hero — icon + amount + category */}
          <div className="td-hero">
            <div className="td-icon" style={{ background: cat.bg }}>
              <Icon size={26} style={{ color: cat.color }} strokeWidth={1.8} />
            </div>
            <div
              className="td-amount"
              style={{ color: tx.type === 'expense' ? 'var(--danger)' : 'var(--success)' }}
            >
              {tx.type === 'expense' ? '−' : '+'}{fmtFull(tx.amount, settings.currency)}
            </div>
            <div className="td-cat-label">{cat.label}</div>
          </div>

          {/* Detail rows */}
          <div className="td-rows">
            {rows.map(function(row) {
              return (
                <div key={row.label} className="td-row">
                  <span className="td-row-label">{row.label}</span>
                  <span className="td-row-value">{row.value}</span>
                </div>
              );
            })}
          </div>

          {/* Actions */}
          <div className="td-actions">
            <button
              type="button"
              className="btn btn-secondary td-action-btn"
              onClick={function() { onClose(); onEdit(tx); }}
            >
              <Pencil size={14} /> Edit
            </button>
            <button
              type="button"
              className="btn btn-danger td-action-btn"
              onClick={function() { setConfirmOpen(true); }}
            >
              <Trash2 size={14} /> Delete
            </button>
          </div>

        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete Transaction?"
        description="This cannot be undone. The transaction will be permanently removed."
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={function() { setConfirmOpen(false); }}
      />
    </>
  );
}
