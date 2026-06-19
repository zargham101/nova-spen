import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { expenses } from '@/db/schema';
import { desc, eq } from 'drizzle-orm';

// GET /api/expenses?category=X
export async function GET(request: NextRequest) {
  try {
    const category = request.nextUrl.searchParams.get('category');
    let query = db.select({
      id: expenses.id,
      amountCents: expenses.amountCents,
      category: expenses.category,
      note: expenses.note,
      date: expenses.date,
      createdAt: expenses.createdAt,
    }).from(expenses);

    let rows;
    if (category) {
      rows = await query
        .where(eq(expenses.category, category))
        .orderBy(desc(expenses.date), desc(expenses.id));
    } else {
      rows = await query.orderBy(desc(expenses.date), desc(expenses.id));
    }

    const result = rows.map(r => ({
      id: r.id,
      amount: r.amountCents / 100,
      category: r.category,
      note: r.note,
      date: r.date,
      created_at: r.createdAt.toISOString(),
    }));

    return NextResponse.json(result);
  } catch (error) {
    console.error('GET /api/expenses error:', error);
    return NextResponse.json({ error: 'Failed to fetch expenses' }, { status: 500 });
  }
}

// POST /api/expenses
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { amount, category, note, date } = body;

    if (!amount || amount <= 0) {
      return NextResponse.json({ error: 'Amount must be greater than 0' }, { status: 400 });
    }
    if (!category || !date) {
      return NextResponse.json({ error: 'Category and date are required' }, { status: 400 });
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json({ error: 'Date must be in YYYY-MM-DD format' }, { status: 400 });
    }

    const amountCents = Math.round(amount * 100);

    const [inserted] = await db
      .insert(expenses)
      .values({ amountCents, category, note: note || null, date })
      .returning();

    return NextResponse.json({
      id: inserted.id,
      amount: inserted.amountCents / 100,
      category: inserted.category,
      note: inserted.note,
      date: inserted.date,
      created_at: inserted.createdAt.toISOString(),
    }, { status: 201 });
  } catch (error) {
    console.error('POST /api/expenses error:', error);
    return NextResponse.json({ error: 'Failed to create expense' }, { status: 500 });
  }
}
