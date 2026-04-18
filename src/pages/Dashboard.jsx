import { useState, useMemo } from 'react';
import { Wallet, TrendingDown, TrendingUp } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { fmt, fmtFull, fmtDate, monthKey, fmtMonth, groupByDate, catBreakdown } from '../utils/constants';
import TransactionItem from '../components/TransactionItem';
import TransactionDetail from '../components/TransactionDetail';
import TransactionModal from '../components/TransactionModal';

export default function Dashboard() {
  var app = useApp();
  var bookTxs = app.bookTxs; var activeBook = app.activeBook; var settings = app.settings;
  var cur = settings.currency;

  var selTxState = useState(null);
  var selTx = selTxState[0]; var setSelTx = selTxState[1];
  var editTxState = useState(null);
  var editTx = editTxState[0]; var setEditTx = editTxState[1];

  var thisMonthKey = monthKey(new Date().toISOString());

  var thisMo = useMemo(function() {
    return bookTxs.filter(function(t) { return monthKey(t.date) === thisMonthKey; });
  }, [bookTxs, thisMonthKey]);

  var balance = useMemo(function() {
    return bookTxs.reduce(function(s, t) { return t.type === 'income' ? s + t.amount : s - t.amount; }, 0);
  }, [bookTxs]);

  var moIncome = useMemo(function() {
    return thisMo.filter(function(t) { return t.type === 'income'; }).reduce(function(s, t) { return s + t.amount; }, 0);
  }, [thisMo]);

  var moExpense = useMemo(function() {
    return thisMo.filter(function(t) { return t.type === 'expense'; }).reduce(function(s, t) { return s + t.amount; }, 0);
  }, [thisMo]);

  var breakdown = useMemo(function() { return catBreakdown(thisMo); }, [thisMo]);
  var maxCat = breakdown.length > 0 ? breakdown[0].total : 1;

  var recentGroups = useMemo(function() {
    var sorted = bookTxs.slice().sort(function(a, b) { return new Date(b.date) - new Date(a.date); }).slice(0, 30);
    return groupByDate(sorted);
  }, [bookTxs]);

  return (
    <div className="page">
      <div className="page-header">
        <div className="page-title">Overview</div>
      </div>

      {/* Balance Card */}
      <div className="balance-card">
        <div className="balance-book-row">
          <div className="balance-book-badge">
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: activeBook ? activeBook.color : 'var(--accent)', flexShrink: 0 }} />
            {activeBook ? activeBook.name : 'Book'}
          </div>
        </div>
        <div className="balance-label">Total Balance</div>
        <div className="balance-amount" style={{ color: balance >= 0 ? 'var(--text)' : 'var(--danger)' }}>
          {balance < 0 ? '−' : ''}{fmtFull(Math.abs(balance), cur)}
        </div>
        <div className="balance-row">
          {/* Income stat — always green */}
          <div className="balance-stat">
            <div className="balance-stat-icon" style={{ background: 'var(--success-dim)' }}>
              <TrendingUp size={11} style={{ color: 'var(--success)' }} />
            </div>
            <div>
              <div className="balance-stat-label">Income</div>
              <div className="balance-stat-value" style={{ color: 'var(--success)' }}>+{fmt(moIncome, cur)}</div>
            </div>
          </div>
          {/* Expense stat — always red */}
          <div className="balance-stat">
            <div className="balance-stat-icon" style={{ background: 'var(--danger-dim)' }}>
              <TrendingDown size={11} style={{ color: 'var(--danger)' }} />
            </div>
            <div>
              <div className="balance-stat-label">Expenses</div>
              <div className="balance-stat-value" style={{ color: 'var(--danger)' }}>−{fmt(moExpense, cur)}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Category Breakdown */}
      {breakdown.length > 0 && (
        <>
          <div className="section-hd">
            <span className="section-title">Spending</span>
            <span style={{ fontSize: 12, color: 'var(--text-3)' }}>{fmtMonth(thisMonthKey)}</span>
          </div>
          <div className="card card-p mb-4">
            <div className="cat-bar-list">
              {breakdown.slice(0, 6).map(function(cat) {
                return (
                  <div key={cat.id} className="cat-bar-row">
                    <div className="cat-bar-icon" style={{ background: cat.bg }}>
                      <div style={{ width: 12, height: 12, borderRadius: 3, background: cat.color }} />
                    </div>
                    <span className="cat-bar-label">{cat.label}</span>
                    <div className="cat-bar-track">
                      <div className="cat-bar-fill" style={{ width: (cat.total / maxCat * 100) + '%', background: cat.color }} />
                    </div>
                    <span className="cat-bar-val">{fmt(cat.total, cur)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {/* Recent Transactions */}
      <div className="section-hd">
        <span className="section-title">Recent</span>
      </div>

      {recentGroups.length === 0 ? (
        <div className="empty">
          <div className="empty-icon"><Wallet size={24} /></div>
          <div className="empty-title">No transactions yet</div>
          <div className="empty-desc">Tap + to add your first expense or income.</div>
        </div>
      ) : (
        recentGroups.map(function(entry) {
          var date = entry[0]; var txs = entry[1];
          var dayTotal = txs.reduce(function(s, t) { return t.type === 'expense' ? s - t.amount : s + t.amount; }, 0);
          return (
            <div key={date}>
              <div className="date-group-hd">
                <span>{fmtDate(date)}</span>
                {/* Day net: green if positive (income > expense), red if negative */}
                <span className={'date-group-total ' + (dayTotal >= 0 ? 'text-success' : 'text-danger')}>
                  {dayTotal >= 0 ? '+' : '−'}{fmt(Math.abs(dayTotal), cur)}
                </span>
              </div>
              <div className="tx-list">
                {txs.map(function(tx) {
                  return <TransactionItem key={tx.id} tx={tx} onClick={setSelTx} currency={cur} />;
                })}
              </div>
            </div>
          );
        })
      )}

      <TransactionDetail
        tx={selTx}
        onClose={function() { setSelTx(null); }}
        onEdit={function(tx) { setSelTx(null); setEditTx(tx); }}
      />
      <TransactionModal
        open={!!editTx}
        onClose={function() { setEditTx(null); }}
        editTx={editTx}
      />
    </div>
  );
}
