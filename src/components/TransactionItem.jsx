import { getCat, fmtFull, fmtDate } from '../utils/constants';
import CategoryIcon from './CategoryIcon';

export default function TransactionItem({ tx, onClick, currency }) {
  if (!currency) currency = '₹';
  const cat = getCat(tx.category);
  return (
    <div className="tx-item" onClick={function() { if (onClick) onClick(tx); }}>
      <CategoryIcon catId={tx.category} size={17} />
      <div className="tx-info">
        <div className="tx-title">{tx.notes || cat.label}</div>
        <div className="tx-meta">{cat.label} · {fmtDate(tx.date)}</div>
      </div>
      <div className={'tx-amount ' + tx.type}>
        {tx.type === 'expense' ? '−' : '+'}{fmtFull(tx.amount, currency)}
      </div>
    </div>
  );
}
