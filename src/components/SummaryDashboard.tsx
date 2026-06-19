'use client';

import type { Summary } from '@/lib/api';
import { CATEGORIES } from '@/lib/categories';

interface SummaryDashboardProps {
  summary: Summary | null;
  loading: boolean;
}

export const SummaryDashboard: React.FC<SummaryDashboardProps> = ({ summary, loading }) => {
  const categorySum = summary?.by_category.reduce((sum, item) => sum + item.total, 0) || 0;

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

  if (loading) {
    return (
      <div className="summary-loading animate-fade">
        <div className="skeleton skeleton-hero" />
        <div className="skeleton skeleton-list" />
      </div>
    );
  }

  const getCategoryColor = (value: string) => {
    const cat = CATEGORIES.find(c => c.value.toLowerCase() === value.toLowerCase());
    return cat ? cat.color : '#6b7280';
  };

  const getCategoryLabel = (value: string) => {
    const cat = CATEGORIES.find(c => c.value.toLowerCase() === value.toLowerCase());
    return cat ? cat.label : value;
  };

  return (
    <div className="summary-dashboard animate-scale">
      <div className="hero-card">
        <div className="hero-glow" />
        <p className="hero-label">This Month&apos;s Spending</p>
        <h2 className="hero-amount">{summary ? formatCurrency(summary.total_this_month) : '$0.00'}</h2>
      </div>
      <div className="category-breakdown">
        <h3>Category Breakdown</h3>
        {!summary || summary.by_category.length === 0 ? (
          <p className="empty-summary-text">No expense records found</p>
        ) : (
          <div className="breakdown-list">
            {summary.by_category.map(item => {
              const pct = categorySum > 0 ? (item.total / categorySum) * 100 : 0;
              const color = getCategoryColor(item.category);
              return (
                <div key={item.category} className="category-progress-item">
                  <div className="category-progress-header">
                    <span className="category-progress-label">
                      <span className="category-dot" style={{ backgroundColor: color }} />
                      {getCategoryLabel(item.category)}
                    </span>
                    <span className="category-progress-values">
                      <strong>{formatCurrency(item.total)}</strong>
                      <span className="percentage">({pct.toFixed(0)}%)</span>
                    </span>
                  </div>
                  <div className="progress-bar-track">
                    <div className="progress-bar-fill" style={{ width: `${pct}%`, backgroundColor: color, boxShadow: `0 0 10px ${color}4d` }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
