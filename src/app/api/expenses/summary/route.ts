import { NextResponse } from 'next/server';
import { db } from '@/db';
import { expenses } from '@/db/schema';
import { like, sum } from 'drizzle-orm';

// GET /api/expenses/summary
export async function GET() {
  try {
    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    // Total this month
    const [monthTotal] = await db
      .select({ total: sum(expenses.amountCents) })
      .from(expenses)
      .where(like(expenses.date, `${currentMonth}-%`));

    const totalThisMonth = (Number(monthTotal?.total) || 0) / 100;

    // Category breakdown
    const categoryRows = await db
      .select({
        category: expenses.category,
        total: sum(expenses.amountCents),
      })
      .from(expenses)
      .groupBy(expenses.category);

    const byCategory = categoryRows.map(row => ({
      category: row.category,
      total: (Number(row.total) || 0) / 100,
    }));

    return NextResponse.json({
      total_this_month: totalThisMonth,
      by_category: byCategory,
    });
  } catch (error) {
    console.error('GET /api/expenses/summary error:', error);
    return NextResponse.json({ error: 'Failed to fetch summary' }, { status: 500 });
  }
}
