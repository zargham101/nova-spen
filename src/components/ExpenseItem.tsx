'use client';

import React, { useState } from 'react';
import type { Expense } from '@/lib/api';
import { CATEGORIES } from '@/lib/categories';

interface ExpenseItemProps {
  expense: Expense;
  onDeleteExpense: (id: number) => Promise<void>;
}

export const ExpenseItem: React.FC<ExpenseItemProps> = ({ expense, onDeleteExpense }) => {
  const [deleting, setDeleting] = useState(false);

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

  const formatDate = (dateStr: string) => {
    try {
      const parts = dateStr.split('-');
      const d = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch { return dateStr; }
  };

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this expense?')) {
      setDeleting(true);
      try { await onDeleteExpense(expense.id); }
      catch { alert('Failed to delete expense'); setDeleting(false); }
    }
  };

  const catDef = CATEGORIES.find(c => c.value.toLowerCase() === expense.category.toLowerCase());
  const badgeColor = catDef ? catDef.color : 'var(--text-muted)';
  const badgeBg = catDef ? catDef.lightColor : 'rgba(255, 255, 255, 0.05)';
  const categoryLabel = catDef ? catDef.label : expense.category;

  return (
    <div className={`expense-item animate-slide ${deleting ? 'deleting' : ''}`}>
      <div className="expense-left">
        <span className="category-badge" style={{ borderColor: `${badgeColor}2d`, backgroundColor: badgeBg, color: badgeColor }}>
          {categoryLabel}
        </span>
        <div className="expense-details">
          <span className="expense-date">{formatDate(expense.date)}</span>
          {expense.note ? <p className="expense-note">{expense.note}</p> : <p className="expense-note empty">No description</p>}
        </div>
      </div>
      <div className="expense-right">
        <span className="expense-amount">{formatCurrency(expense.amount)}</span>
        <button onClick={handleDelete} className="delete-btn" title="Delete expense" disabled={deleting}>
          <svg className="trash-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            <line x1="10" y1="11" x2="10" y2="17" />
            <line x1="14" y1="11" x2="14" y2="17" />
          </svg>
        </button>
      </div>
    </div>
  );
};
