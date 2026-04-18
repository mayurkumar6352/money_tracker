import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { useToast } from '../hooks/useToast';
import { CATEGORIES, EXPENSE_CATS, INCOME_CATS, getCat } from '../utils/constants';
import { ICONS } from './CategoryIcon';
import { MoreHorizontal } from 'lucide-react';

export default function TransactionModal({ open, onClose, editTx }) {
  var app = useApp();
  var addTx = app.addTx; var updTx = app.updTx;
  var activeBookId = app.activeBookId; var settings = app.settings;
  var toast = useToast().toast;

  var typeS   = useState('income');  var type   = typeS[0]; var setType   = typeS[1];
  var amtS    = useState('');        var amount = amtS[0];  var setAmount = amtS[1];
  var catS    = useState('food');    var category = catS[0]; var setCategory = catS[1];
  var dateS   = useState(new Date().toISOString().slice(0,10)); var date = dateS[0]; var setDate = dateS[1];
  var notesS  = useState('');        var notes  = notesS[0]; var setNotes  = notesS[1];

  useEffect(function() {
    if (editTx) {
      setType(editTx.type);
      setAmount(String(editTx.amount));
      setCategory(editTx.category);
      setDate(editTx.date);
      setNotes(editTx.notes || '');
    } else {
      setType('income');
      setAmount('');
      setCategory('salary');
      setDate(new Date().toISOString().slice(0, 10));
      setNotes('');
    }
  }, [editTx, open]);

  if (!open) return null;

  var cats = (type === 'expense' ? EXPENSE_CATS : INCOME_CATS)
    .map(function(id) { return getCat(id); });

  function handleSubmit() {
    var n = parseFloat(amount);
    if (!amount || isNaN(n) || n <= 0) { toast('Enter a valid amount', 'error'); return; }
    var data = { type: type, amount: n, category: category, date: date, notes: notes.trim(), bookId: activeBookId };
    if (editTx) { updTx(Object.assign({ id: editTx.id }, data)); toast('Transaction updated', 'success'); }
    else        { addTx(data); toast('Transaction added', 'success'); }
    onClose();
  }

  /*
   * Same bm-* structure as BookModal:
   *   .bm-overlay  — fixed backdrop, aligns sheet to bottom
   *   .bm-sheet    — max-height:90dvh, overflow:hidden (clips to visible area)
   *   .bm-handle   — drag pill, outside scroll
   *   .bm-header   — title row, outside scroll
   *   .bm-scroll   — overflow-y:auto, padding-bottom:120px (scrolls internally)
   *
   * This is the only pattern that keeps all content visible when the
   * mobile keyboard opens, because dvh shrinks with the visual viewport.
   */
  return (
    <div className="bm-overlay" onClick={function(e) { if (e.target === e.currentTarget) onClose(); }}>
      <div className="bm-sheet">

        <div className="bm-handle" />

        <div className="bm-header">
          <span className="sheet-title">{editTx ? 'Edit Transaction' : 'New Transaction'}</span>
          <button className="btn-icon" onClick={onClose} type="button"><X size={18} /></button>
        </div>

        <div className="bm-scroll">

          {/* ── Type toggle: Income (green, left) | Expense (red, right) ── */}
          <div className="tx-type-toggle">
            <button
              type="button"
              className={'tx-type-btn income' + (type === 'income' ? ' active' : '')}
              onClick={function() { setType('income'); setCategory('salary'); }}
            >
              Income
            </button>
            <button
              type="button"
              className={'tx-type-btn expense' + (type === 'expense' ? ' active' : '')}
              onClick={function() { setType('expense'); setCategory('food'); }}
            >
              Expense
            </button>
          </div>

          {/* ── Amount ── */}
          <div className="form-group">
            <label className="form-label">Amount ({settings.currency})</label>
            <input
              type="number"
              className={'form-input tx-amount-input' + (type === 'income' ? ' income-focus' : ' expense-focus')}
              placeholder="0.00"
              value={amount}
              onChange={function(e) { setAmount(e.target.value); }}
              min="0"
              step="0.01"
              inputMode="decimal"
              enterKeyHint="next"
              autoFocus={!editTx}
            />
          </div>

          {/* ── Category ── */}
          <div className="form-group">
            <label className="form-label">Category</label>
            <div className="cat-grid">
              {cats.map(function(cat) {
                var Icon = ICONS[cat.id] || MoreHorizontal;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    className={'cat-opt' + (category === cat.id ? ' selected' : '')}
                    onClick={function() { setCategory(cat.id); }}
                  >
                    <div className="cat-opt-icon" style={{ background: cat.bg }}>
                      <Icon size={16} style={{ color: cat.color }} strokeWidth={1.8} />
                    </div>
                    <span className="cat-opt-label">{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ── Date ── */}
          <div className="form-group">
            <label className="form-label">Date</label>
            <input
              type="date"
              className="form-input form-select"
              value={date}
              onChange={function(e) { setDate(e.target.value); }}
              max={new Date().toISOString().slice(0, 10)}
            />
          </div>

          {/* ── Notes ── */}
          <div className="form-group">
            <label className="form-label">Notes (optional)</label>
            <textarea
              className="form-input"
              placeholder="Add a note…"
              value={notes}
              onChange={function(e) { setNotes(e.target.value); }}
              rows={2}
            />
          </div>

          {/* ── Submit ── */}
          <button
            type="button"
            className={'btn btn-full tx-submit-btn' + (type === 'income' ? ' income-btn' : ' expense-btn')}
            onClick={handleSubmit}
            style={{ height: 48, fontSize: 15, marginTop: 4 }}
          >
            {editTx
              ? 'Save Changes'
              : (type === 'income' ? 'Add Income' : 'Add Expense')}
          </button>

        </div>{/* end .bm-scroll */}
      </div>{/* end .bm-sheet */}
    </div>
  );
}
