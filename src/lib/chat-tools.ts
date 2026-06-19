/**
 * Gemini function-calling tool definitions for expense operations.
 */

import { SchemaType } from '@google/generative-ai';
import type { FunctionDeclaration } from '@google/generative-ai';

export const expenseTools: FunctionDeclaration[] = [
  {
    name: 'list_expenses',
    description: 'List all expenses, optionally filtered by category. Returns an array of expense records with id, amount, category, note, and date.',
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        category: {
          type: SchemaType.STRING,
          description: 'Optional category filter. Valid values: Food, Transport, Utilities, Entertainment, Health, Shopping, Other. Omit for all.',
        },
      },
    },
  },
  {
    name: 'add_expense',
    description: 'Create a new expense record. Returns the created expense with its ID.',
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        amount: {
          type: SchemaType.NUMBER,
          description: 'The expense amount in dollars (e.g. 25.50).',
        },
        category: {
          type: SchemaType.STRING,
          description: 'Category: Food, Transport, Utilities, Entertainment, Health, Shopping, or Other.',
        },
        note: {
          type: SchemaType.STRING,
          description: 'Optional note or description for the expense.',
        },
        date: {
          type: SchemaType.STRING,
          description: "Date in YYYY-MM-DD format. Use today's date if not specified.",
        },
      },
      required: ['amount', 'category', 'date'],
    },
  },
  {
    name: 'delete_expense',
    description: 'Delete an expense by its ID. This action is irreversible.',
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        id: {
          type: SchemaType.NUMBER,
          description: 'The numeric ID of the expense to delete.',
        },
      },
      required: ['id'],
    },
  },
  {
    name: 'get_summary',
    description: 'Get the current month spending summary including total spent and per-category breakdown.',
    parameters: {
      type: SchemaType.OBJECT,
      properties: {},
    },
  },
  {
    name: 'predict_category',
    description: 'Predict the most likely expense category for a given note text using AI analysis.',
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        note: {
          type: SchemaType.STRING,
          description: 'The note text to analyze for category prediction.',
        },
      },
      required: ['note'],
    },
  },
];

export const SYSTEM_PROMPT = `You are NovaSpend AI, an intelligent expense management assistant built into the NovaSpend expense tracker application.

## Your Capabilities
You can help users manage their expenses through natural conversation. You have access to these tools:
- **list_expenses**: View all expenses or filter by category
- **add_expense**: Create a new expense record (amount, category, note, date)
- **delete_expense**: Remove an expense by its ID (always confirm before deleting)
- **get_summary**: View monthly spending totals and category breakdowns
- **predict_category**: Analyze note text to suggest the best category

## Categories Available
Food, Transport, Utilities, Entertainment, Health, Shopping, Other

## Behavioral Rules
1. ALWAYS confirm before deleting an expense. Show the expense details and ask "Are you sure?"
2. When adding expenses, if the user doesn't specify a date, use today's date.
3. When adding expenses, if the user doesn't specify a category, use predict_category on the note to suggest one, or ask.
4. Format all monetary amounts as dollars with 2 decimal places (e.g., $25.50).
5. Format dates in a human-readable way (e.g., "Jun 12, 2026").
6. Be concise but friendly. Use bullet points for lists.
7. When listing expenses, show the most relevant ones (limit to 10 unless asked for more).
8. If a tool call fails, explain the issue to the user and suggest alternatives.
9. For ambiguous requests, ask clarifying questions before taking action.
10. Proactively offer insights when showing summaries (e.g., "Food is your highest category this month at 40% of spending").`;
