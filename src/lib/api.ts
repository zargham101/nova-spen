export interface Expense {
  id: number;
  amount: number;
  category: string;
  note: string | null;
  date: string;
  created_at: string;
}

export interface CategorySummary {
  category: string;
  total: number;
}

export interface Summary {
  total_this_month: number;
  by_category: CategorySummary[];
}

export interface CategorizeResult {
  predicted_category: string | null;
  confidence: number;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

export interface ChatResponse {
  reply: string;
}

const API_BASE = '/api';

export const api = {
  async getExpenses(category?: string): Promise<Expense[]> {
    let url = `${API_BASE}/expenses`;
    if (category && category !== 'All') {
      url += `?category=${encodeURIComponent(category)}`;
    }
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch expenses');
    return res.json();
  },

  async createExpense(expense: {
    amount: number;
    category: string;
    note?: string;
    date: string;
  }): Promise<Expense> {
    const res = await fetch(`${API_BASE}/expenses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(expense),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to create expense');
    }
    return res.json();
  },

  async deleteExpense(id: number): Promise<void> {
    const res = await fetch(`${API_BASE}/expenses/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete expense');
  },

  async getSummary(): Promise<Summary> {
    const res = await fetch(`${API_BASE}/expenses/summary`);
    if (!res.ok) throw new Error('Failed to fetch summary data');
    return res.json();
  },

  async predictCategory(note: string): Promise<CategorizeResult> {
    const res = await fetch(`${API_BASE}/categorize`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ note }),
    });
    if (!res.ok) throw new Error('Failed to predict category');
    return res.json();
  },

  async chat(messages: ChatMessage[]): Promise<ChatResponse> {
    const res = await fetch(`${API_BASE}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages }),
    });
    if (!res.ok) throw new Error('Failed to get AI response');
    return res.json();
  },
};
