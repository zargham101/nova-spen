'use client';

import type { Expense } from '@/lib/api';
import { ExpenseItem } from './ExpenseItem';

interface ExpenseListProps {
  expenses: Expense[];
  onDeleteExpense: (id: number) => Promise<void>;
  loading: boolean;
}

export const ExpenseList: React.FC<ExpenseListProps> = ({ expenses, onDeleteExpense, loading }) => {
  if (loading) {
    return (
      <div className="expense-list-loading">
        {[1, 2, 3].map((n) => (
          <div key={n} className="list-skeleton-item">
            <div className="skeleton-line skeleton-badge" />
            <div className="skeleton-line skeleton-title" />
          </div>
        ))}
      </div>
    );
  }

  if (expenses.length === 0) {
    return (
      <div className="empty-state animate-fade">
        <svg className="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="4" width="20" height="16" rx="2" ry="2" />
          <line x1="12" y1="10" x2="12" y2="10" />
          <line x1="17" y1="14" x2="17" y2="14" />
          <line x1="7" y1="14" x2="7" y2="14" />
        </svg>
        <p className="empty-title">No expenses found</p>
        <p className="empty-subtitle">Add a new expense using the form or chat with AI to get started.</p>
      </div>
    );
  }

  return (
    <div className="expense-list-container">
      {expenses.map((expense) => (
        <ExpenseItem key={expense.id} expense={expense} onDeleteExpense={onDeleteExpense} />
      ))}
    </div>
  );
};
