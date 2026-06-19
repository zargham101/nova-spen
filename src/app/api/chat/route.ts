import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI, FunctionCallingMode } from '@google/generative-ai';
import { db } from '@/db';
import { expenses } from '@/db/schema';
import { desc, eq, like, sum, isNotNull } from 'drizzle-orm';
import { expenseTools, SYSTEM_PROMPT } from '@/lib/chat-tools';
import { predictCategory } from '@/lib/categorizer';

// Tool execution functions
async function executeToolCall(name: string, args: Record<string, unknown>): Promise<string> {
  switch (name) {
    case 'list_expenses': {
      const category = args.category as string | undefined;
      let query = db.select({
        id: expenses.id,
        amountCents: expenses.amountCents,
        category: expenses.category,
        note: expenses.note,
        date: expenses.date,
      }).from(expenses);

      let rows;
      if (category && category !== '') {
        rows = await query.where(eq(expenses.category, category)).orderBy(desc(expenses.date), desc(expenses.id)).limit(15);
      } else {
        rows = await query.orderBy(desc(expenses.date), desc(expenses.id)).limit(15);
      }

      const items = rows.map(r => ({
        id: r.id,
        amount: `$${(r.amountCents / 100).toFixed(2)}`,
        category: r.category,
        note: r.note || 'No note',
        date: r.date,
      }));
      return JSON.stringify({ count: items.length, expenses: items });
    }

    case 'add_expense': {
      const amountCents = Math.round((args.amount as number) * 100);
      const category = args.category as string;
      const note = (args.note as string) || null;
      const date = args.date as string;

      const [inserted] = await db.insert(expenses).values({ amountCents, category, note, date }).returning();
      return JSON.stringify({
        success: true,
        expense: { id: inserted.id, amount: `$${(inserted.amountCents / 100).toFixed(2)}`, category, note, date },
      });
    }

    case 'delete_expense': {
      const id = args.id as number;
      const deleted = await db.delete(expenses).where(eq(expenses.id, id)).returning();
      if (deleted.length === 0) return JSON.stringify({ success: false, error: 'Expense not found' });
      return JSON.stringify({ success: true, deleted_id: id });
    }

    case 'get_summary': {
      const now = new Date();
      const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

      const [monthTotal] = await db
        .select({ total: sum(expenses.amountCents) })
        .from(expenses)
        .where(like(expenses.date, `${currentMonth}-%`));

      const totalThisMonth = (Number(monthTotal?.total) || 0) / 100;

      const categoryRows = await db
        .select({ category: expenses.category, total: sum(expenses.amountCents) })
        .from(expenses)
        .groupBy(expenses.category);

      const byCategory = categoryRows.map(row => ({
        category: row.category,
        total: `$${((Number(row.total) || 0) / 100).toFixed(2)}`,
      }));

      return JSON.stringify({ total_this_month: `$${totalThisMonth.toFixed(2)}`, by_category: byCategory });
    }

    case 'predict_category': {
      const note = args.note as string;
      const result = await predictCategory(note);
      return JSON.stringify(result);
    }

    default:
      return JSON.stringify({ error: `Unknown tool: ${name}` });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { messages } = body as { messages: { role: string; text: string }[] };

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: 'Messages array is required' }, { status: 400 });
    }

    const apiKey = process.env.GOOGLE_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ reply: 'AI chat is not configured. Please set GOOGLE_API_KEY in environment variables.' }, { status: 500 });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.0-flash',
      systemInstruction: SYSTEM_PROMPT,
      tools: [{ functionDeclarations: expenseTools }],
      toolConfig: { functionCallingConfig: { mode: FunctionCallingMode.AUTO } },
    });

    // Build conversation history for Gemini
    const history = messages.slice(0, -1).map(m => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.text }],
    }));

    const chat = model.startChat({ history });
    const lastMessage = messages[messages.length - 1];

    // Send the user message
    const result = await chat.sendMessage(lastMessage.text);
    const response = result.response;

    // Check for function calls
    const functionCalls = response.functionCalls();
    if (functionCalls && functionCalls.length > 0) {
      // Execute each tool call
      const toolResults = [];
      for (const fc of functionCalls) {
        const toolResult = await executeToolCall(fc.name, fc.args as Record<string, unknown>);
        toolResults.push({
          functionResponse: {
            name: fc.name,
            response: { result: toolResult },
          },
        });
      }

      // Send tool results back to Gemini for final response
      const followUp = await chat.sendMessage(
        toolResults.map(tr => ({
          functionResponse: tr.functionResponse,
        })) as unknown as string
      );

      const finalText = followUp.response.text();
      return NextResponse.json({ reply: finalText || 'Done! I executed the requested operation.' });
    }

    // No function calls - return the text response
    const text = response.text();
    return NextResponse.json({ reply: text || 'I processed your request.' });
  } catch (error) {
    console.error('POST /api/chat error:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({
      reply: `I encountered an error processing your request: ${message}. Please try again.`,
    }, { status: 500 });
  }
}
