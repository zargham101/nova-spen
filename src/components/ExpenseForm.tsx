'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { CATEGORIES } from '@/lib/categories';
import { api } from '@/lib/api';

interface ExpenseFormProps {
  onAddExpense: (expense: { amount: number; category: string; note: string; date: string }) => Promise<void>;
}

export const ExpenseForm: React.FC<ExpenseFormProps> = ({ onAddExpense }) => {
  const getTodayString = () => {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  };

  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(getTodayString());
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aiSuggestion, setAiSuggestion] = useState<{ category: string; confidence: number } | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const userSelectedCategory = useRef(false);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const predictCategoryFn = useCallback(async (noteText: string) => {
    if (noteText.trim().length < 3) { setAiSuggestion(null); return; }
    setAiLoading(true);
    try {
      const result = await api.predictCategory(noteText);
      if (result.predicted_category && result.confidence >= 0.3) {
        setAiSuggestion({ category: result.predicted_category, confidence: result.confidence });
        if (!userSelectedCategory.current) setCategory(result.predicted_category);
      } else { setAiSuggestion(null); }
    } catch { setAiSuggestion(null); }
    finally { setAiLoading(false); }
  }, []);

  useEffect(() => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    if (note.trim().length < 3) { setAiSuggestion(null); return; }
    debounceTimer.current = setTimeout(() => predictCategoryFn(note), 400);
    return () => { if (debounceTimer.current) clearTimeout(debounceTimer.current); };
  }, [note, predictCategoryFn]);

  const handleCategoryChange = (value: string) => {
    userSelectedCategory.current = true;
    setCategory(value);
    setAiSuggestion(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) { setError('Please enter a valid amount greater than 0'); return; }
    if (!category) { setError('Please select a category'); return; }
    if (!date) { setError('Please select a date'); return; }
    setSubmitting(true);
    try {
      await onAddExpense({ amount: parsedAmount, category, note, date });
      setAmount(''); setCategory(''); setNote(''); setDate(getTodayString());
      setAiSuggestion(null); userSelectedCategory.current = false;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save expense');
    } finally { setSubmitting(false); }
  };

  return (
    <div className="expense-form-container animate-scale">
      <h3>Add New Expense</h3>
      <form onSubmit={handleSubmit} className="expense-form">
        {error && (
          <div className="form-error-alert">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
            <span>{error}</span>
          </div>
        )}
        <div className="input-group">
          <label htmlFor="amount-input">Amount</label>
          <div className="amount-input-wrapper">
            <span className="currency-symbol">$</span>
            <input id="amount-input" type="number" placeholder="0.00" step="0.01" min="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} required disabled={submitting} />
          </div>
        </div>
        <div className="form-row">
          <div className="input-group">
            <label htmlFor="category-select">
              Category
              {aiSuggestion && (
                <span className="ai-badge" title={`AI confidence: ${Math.round(aiSuggestion.confidence * 100)}%`}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="12" height="12"><path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" /></svg>
                  AI {Math.round(aiSuggestion.confidence * 100)}%
                </span>
              )}
              {aiLoading && <span className="ai-loading-indicator">...</span>}
            </label>
            <select id="category-select" value={category} onChange={(e) => handleCategoryChange(e.target.value)} required disabled={submitting}>
              <option value="" disabled hidden>Select Category</option>
              {CATEGORIES.map((cat) => (<option key={cat.value} value={cat.value}>{cat.label}</option>))}
            </select>
          </div>
          <div className="input-group">
            <label htmlFor="date-input">Date</label>
            <input id="date-input" type="date" value={date} onChange={(e) => setDate(e.target.value)} required disabled={submitting} />
          </div>
        </div>
        <div className="input-group">
          <label htmlFor="note-input">Note (Optional)</label>
          <input id="note-input" type="text" placeholder="e.g. Starbucks Caramel Macchiato" value={note} onChange={(e) => setNote(e.target.value)} maxLength={100} disabled={submitting} />
        </div>
        <button type="submit" className="submit-btn" disabled={submitting}>
          {submitting ? (
            <span className="spinner" />
          ) : (
            <>
              <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
              Add Expense
            </>
          )}
        </button>
      </form>
    </div>
  );
};
