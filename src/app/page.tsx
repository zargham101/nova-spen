'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Header } from '@/components/Header';
import { SummaryDashboard } from '@/components/SummaryDashboard';
import { ExpenseForm } from '@/components/ExpenseForm';
import { FilterBar } from '@/components/FilterBar';
import { ExpenseList } from '@/components/ExpenseList';
import { ChatPanel } from '@/components/ChatPanel';
import { api } from '@/lib/api';
import type { Expense, Summary } from '@/lib/api';

export default function Home() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [expensesLoading, setExpensesLoading] = useState(true);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [connectionError, setConnectionError] = useState(false);

  const loadExpenses = useCallback(async (category: string) => {
    setExpensesLoading(true);
    try {
      const data = await api.getExpenses(category);
      setExpenses(data);
      setConnectionError(false);
    } catch {
      setConnectionError(true);
    } finally {
      setExpensesLoading(false);
    }
  }, []);

  const loadSummary = useCallback(async () => {
    setSummaryLoading(true);
    try {
      const data = await api.getSummary();
      setSummary(data);
    } catch (err) {
      console.error('Error fetching summary:', err);
    } finally {
      setSummaryLoading(false);
    }
  }, []);

  useEffect(() => { loadExpenses(selectedCategory); }, [selectedCategory, loadExpenses]);
  useEffect(() => { loadSummary(); }, [loadSummary]);

  const handleAddExpense = async (newExpense: { amount: number; category: string; note: string; date: string }) => {
    await api.createExpense(newExpense);
    loadExpenses(selectedCategory);
    loadSummary();
  };

  const handleDeleteExpense = async (id: number) => {
    await api.deleteExpense(id);
    loadExpenses(selectedCategory);
    loadSummary();
  };

  const handleDataChanged = () => {
    loadExpenses(selectedCategory);
    loadSummary();
  };

  return (
    <div className="app-container">
      <div className="aurora aurora-1" />
      <div className="aurora aurora-2" />

      <Header />

      <main className="main-content">
        {connectionError && (
          <div className="connection-error-banner animate-fade" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.25)', borderRadius: 16, padding: '1.25rem 1.5rem', color: '#fca5a5', gap: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: '1.5rem', height: '1.5rem', color: '#ef4444', flexShrink: 0 }}>
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
              <div>
                <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.25rem', color: '#fff' }}>Cannot connect to database</h4>
                <p style={{ fontSize: '0.85rem', color: '#9ca3af' }}>Make sure your <code style={{ background: 'rgba(0,0,0,0.3)', padding: '0.1rem 0.3rem', borderRadius: 4, fontFamily: 'monospace', color: '#ef4444' }}>POSTGRES_URL</code> environment variable is set in Vercel project settings and the database is reachable.</p>
              </div>
            </div>
            <button onClick={() => { loadExpenses(selectedCategory); loadSummary(); }} style={{ padding: '0.6rem 1.2rem', background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 12, color: '#fff', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', whiteSpace: 'nowrap' }}>
              Retry
            </button>
          </div>
        )}

        <div className="dashboard-grid">
          <div className="panel-left">
            <ExpenseForm onAddExpense={handleAddExpense} />
          </div>
          <div className="panel-right">
            <div>
              <SummaryDashboard summary={summary} loading={summaryLoading} />
            </div>
            <div className="list-section animate-scale">
              <div className="list-section-header">
                <h3>Transactions</h3>
                <FilterBar selectedCategory={selectedCategory} onSelectCategory={setSelectedCategory} />
              </div>
              <ExpenseList expenses={expenses} onDeleteExpense={handleDeleteExpense} loading={expensesLoading} />
            </div>
          </div>
        </div>
      </main>

      <ChatPanel onDataChanged={handleDataChanged} />
    </div>
  );
}
