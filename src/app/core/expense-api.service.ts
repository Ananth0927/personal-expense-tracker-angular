import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../environments/environment';
import {
  Budget, BudgetRequest, Category, DashboardSummary, MonthlyEmailSummaryRequest,
  Transaction, TransactionRequest
} from './models';

@Injectable({ providedIn: 'root' })
export class ExpenseApiService {
  private readonly base = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getSummary(month: string) {
    return this.http.get<DashboardSummary>(`${this.base}/dashboard/summary`, {
      params: new HttpParams().set('month', month)
    });
  }

  getTransactions() {
    return this.http.get<Transaction[]>(`${this.base}/transactions`);
  }

  createTransaction(payload: TransactionRequest) {
    return this.http.post<Transaction>(`${this.base}/transactions`, payload);
  }

  updateTransaction(id: number, payload: TransactionRequest) {
    return this.http.put<Transaction>(`${this.base}/transactions/${id}`, payload);
  }

  deleteTransaction(id: number) {
    return this.http.delete<void>(`${this.base}/transactions/${id}`);
  }

  getCategories() {
    return this.http.get<Category[]>(`${this.base}/categories`);
  }

  createCategory(payload: { name: string; type: 'INCOME' | 'EXPENSE' }) {
    return this.http.post<Category>(`${this.base}/categories`, payload);
  }

  getBudgets(month: string) {
    return this.http.get<Budget[]>(`${this.base}/budgets`, {
      params: new HttpParams().set('month', month)
    });
  }

  createBudget(payload: BudgetRequest) {
    return this.http.post<Budget>(`${this.base}/budgets`, payload);
  }

  deleteBudget(id: number) {
    return this.http.delete<void>(`${this.base}/budgets/${id}`);
  }

  sendMonthlyEmailSummary(payload: MonthlyEmailSummaryRequest) {
    return this.http.post<void>(`${this.base}/notifications/monthly-summary`, payload);
  }
}
