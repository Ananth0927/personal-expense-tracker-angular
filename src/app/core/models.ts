export type TransactionType = 'INCOME' | 'EXPENSE';

export interface AuthResponse {
  token: string;
  tokenType: string;
  userId: number;
  name: string;
  email: string;
}

export interface Transaction {
  id: number;
  type: TransactionType;
  amount: number;
  description: string;
  transactionDate: string;
  categoryId: number | null;
  categoryName: string | null;
}

export interface TransactionRequest {
  type: TransactionType;
  amount: number;
  description: string;
  transactionDate: string;
  categoryId: number | null;
}

export interface Category {
  id: number;
  name: string;
  type: TransactionType;
}

export interface Budget {
  id: number;
  amountLimit: number;
  month: string;
  categoryId: number | null;
  categoryName: string | null;
}

export interface BudgetRequest {
  amountLimit: number;
  month: string;
  categoryId: number | null;
}

export interface MonthlyEmailSummaryRequest {
  userId: number;
  emailId: string;
  totalSalary: number;
  totalExpense: number;
  totalBudget: number;
}

export interface DashboardSummary {
  month: string;
  totalIncome: number;
  totalExpenses: number;
  remainingBalance: number;
  expensesByCategory: Record<string, number>;
}
