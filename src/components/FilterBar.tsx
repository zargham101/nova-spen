'use client';

import { CATEGORIES } from '@/lib/categories';

interface FilterBarProps {
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({ selectedCategory, onSelectCategory }) => {
  const filterOptions = [
    { label: 'All Expenses', value: 'All', color: 'var(--accent-purple)' },
    ...CATEGORIES.map(c => ({ label: c.label, value: c.value, color: c.color })),
  ];

  return (
    <div className="filter-bar animate-fade">
      <span className="filter-title">Filter:</span>
      <div className="filter-pills">
        {filterOptions.map((opt) => {
          const isActive = selectedCategory === opt.value;
          return (
            <button
              key={opt.value}
              className={`filter-pill ${isActive ? 'active' : ''}`}
              style={{ ['--pill-color' as string]: opt.color }}
              onClick={() => onSelectCategory(opt.value)}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};
