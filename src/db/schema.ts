import { pgTable, serial, integer, text, varchar, timestamp } from 'drizzle-orm/pg-core';

export const expenses = pgTable('expenses', {
  id: serial('id').primaryKey(),
  amountCents: integer('amount_cents').notNull(),
  category: varchar('category', { length: 50 }).notNull(),
  note: text('note'),
  date: varchar('date', { length: 10 }).notNull(), // Format: YYYY-MM-DD
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export type Expense = typeof expenses.$inferSelect;
export type NewExpense = typeof expenses.$inferInsert;
