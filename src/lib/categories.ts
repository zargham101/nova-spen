export interface CategoryDefinition {
  label: string;
  value: string;
  color: string;
  lightColor: string;
}

export const CATEGORIES: CategoryDefinition[] = [
  { label: 'Food & Dining', value: 'Food', color: '#10b981', lightColor: 'rgba(16, 185, 129, 0.15)' },
  { label: 'Transportation', value: 'Transport', color: '#3b82f6', lightColor: 'rgba(59, 130, 246, 0.15)' },
  { label: 'Utilities & Bills', value: 'Utilities', color: '#8b5cf6', lightColor: 'rgba(139, 92, 246, 0.15)' },
  { label: 'Entertainment', value: 'Entertainment', color: '#ec4899', lightColor: 'rgba(236, 72, 153, 0.15)' },
  { label: 'Medical & Health', value: 'Health', color: '#ef4444', lightColor: 'rgba(239, 68, 68, 0.15)' },
  { label: 'Shopping', value: 'Shopping', color: '#f59e0b', lightColor: 'rgba(245, 158, 11, 0.15)' },
  { label: 'Other / Misc', value: 'Other', color: '#6b7280', lightColor: 'rgba(107, 114, 128, 0.15)' },
];

export const CATEGORY_VALUES = CATEGORIES.map(c => c.value);

export const getCategoryColor = (value: string): string => {
  const cat = CATEGORIES.find(c => c.value.toLowerCase() === value.toLowerCase());
  return cat ? cat.color : '#6b7280';
};

export const getCategoryLightColor = (value: string): string => {
  const cat = CATEGORIES.find(c => c.value.toLowerCase() === value.toLowerCase());
  return cat ? cat.lightColor : 'rgba(107, 114, 128, 0.15)';
};
