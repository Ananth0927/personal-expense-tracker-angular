import { Component, OnInit, AfterViewInit, OnDestroy, inject, ViewChild, ElementRef } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Chart, ChartConfiguration, registerables } from 'chart.js';
import { ExpenseApiService } from '../../core/expense-api.service';
import { AuthService } from '../../core/auth.service';
import { Budget, DashboardSummary, MonthlyEmailSummaryRequest, Transaction } from '../../core/models';
import { PageShellComponent } from '../../shared/page-shell';

Chart.register(...registerables);

interface BudgetOverage {
  id: number;
  name: string;
  spent: number;
  amountLimit: number;
  overBy: number;
}

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, PageShellComponent, CurrencyPipe, DatePipe],
  templateUrl: './overview.component.html',
  styleUrls: ['./overview.component.css']
})
export class OverviewComponent implements OnInit, AfterViewInit, OnDestroy {
  private api = inject(ExpenseApiService);
  private auth = inject(AuthService);
  @ViewChild('expenseChart') chartCanvas?: ElementRef<HTMLCanvasElement>;
  month = new Date().toISOString().slice(0, 7);
  summary: DashboardSummary | null = null;
  budgets: Budget[] = [];
  recent: Transaction[] = [];
  error = '';
  budgetError = '';
  emailError = '';
  emailStatus = '';
  emailEnabled = false;
  emailSaving = false;
  emailDialogOpen = false;
  emailDialogTitle = '';
  emailDialogMessage = '';
  emailDialogError = false;
  summaryLoading = false;
  budgetsLoading = false;
  chart?: Chart;
  categoryRows: { name: string; value: number; color: string }[] = [];
  private palette = ['#6b65d8', '#36a68a', '#f2a65a', '#e47788', '#5d9ed6', '#a58bd6', '#83b7a6'];
  get hasCategories() { return this.categoryRows.length > 0; }
  get emailToggleDisabled() {
    return this.emailSaving
      || (!this.emailEnabled && (this.summaryLoading || this.budgetsLoading || !!this.error || !!this.budgetError || !this.summary));
  }
  get exceededBudgets(): BudgetOverage[] {
    const summary = this.summary;
    if (!summary) return [];
    return this.budgets.flatMap(budget => {
      const spent = budget.categoryId === null
        ? summary.totalExpenses
        : summary.expensesByCategory?.[budget.categoryName || ''] || 0;
      return spent > budget.amountLimit
        ? [{
          id: budget.id,
          name: budget.categoryName || 'Monthly budget',
          spent,
          amountLimit: budget.amountLimit,
          overBy: spent - budget.amountLimit
        }]
        : [];
    });
  }
  get insight() {
    if (!this.summary) return 'Add your income and expenses to start understanding your monthly cash flow.';
    if (this.summary.remainingBalance < 0) return 'Your expenses are higher than your income this month. Review your spending and set a budget.';
    if (this.summary.totalIncome === 0 && this.summary.totalExpenses === 0) return 'Your month is a blank canvas. Add your first transaction to get started.';
    return `You have ${this.summary.remainingBalance.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })} remaining this month. Keep your spending aligned with your goals.`;
  }
  ngOnInit() {
    this.load();
  }
  ngAfterViewInit() {
    this.renderChart();
  }
  ngOnDestroy() {
    this.chart?.destroy();
  }
  load() {
    this.error = '';
    this.budgetError = '';
    this.summary = null;
    this.budgets = [];
    this.summaryLoading = true;
    this.budgetsLoading = true;
    this.api.getSummary(this.month).subscribe({
      next: value => {
        this.summary = value;
        this.summaryLoading = false;
        this.categoryRows = Object.entries(value.expensesByCategory || {}).map(([name, amount], i) => ({ name, value: Number(amount), color: this.palette[i % this.palette.length] }));
        setTimeout(() => this.renderChart());
      },
      error: err => {
        this.error = err?.error?.message || 'Could not load overview. Check that the backend is running.';
        this.summaryLoading = false;
      }
    });
    this.api.getBudgets(this.month).subscribe({
      next: budgets => {
        this.budgets = budgets;
        this.budgetsLoading = false;
      },
      error: () => {
        this.budgets = [];
        this.budgetError = 'Could not load budgets for this month.';
        this.budgetsLoading = false;
      }
    });
    this.api.getTransactions().subscribe({
      next: rows => this.recent = [...rows].sort((a, b) => b.transactionDate.localeCompare(a.transactionDate)).slice(0, 5),
      error: () => this.recent = []
    });
  }
  updateEmailPreference(enabled: boolean) {
    if (!enabled) {
      this.emailEnabled = false;
      this.emailError = '';
      this.emailStatus = 'Email notifications disabled.';
      return;
    }

    if (this.emailSaving) {
      this.emailEnabled = false;
      return;
    }

    const summary = this.summary;
    if (!summary || this.summaryLoading || this.budgetsLoading || this.error || this.budgetError) {
      this.emailEnabled = false;
      this.emailError = 'Load this month’s summary and budgets before enabling email.';
      return;
    }

    const user = this.auth.currentUser();
    if (!user || user.userId === null || !user.email) {
      this.emailEnabled = false;
      this.emailError = 'Sign in again to refresh your email and user ID before sending.';
      return;
    }

    const payload: MonthlyEmailSummaryRequest = {
      userId: user.userId,
      emailId: user.email,
      totalSalary: summary.totalIncome,
      totalExpense: summary.totalExpenses,
      totalBudget: this.budgets.reduce((total, budget) => total + budget.amountLimit, 0)
    };

    this.emailSaving = true;
    this.emailEnabled = false;
    this.emailError = '';
    this.emailStatus = '';
    this.api.sendMonthlyEmailSummary(payload).subscribe({
      next: () => {
        this.emailEnabled = true;
        this.emailStatus = 'Email sent successfully.';
        this.emailSaving = false;
        this.showEmailStatus('Email Summary', this.emailStatus);
      },
      error: err => {
        this.emailEnabled = false;
        this.emailError = err?.error?.message || 'Could not send the email summary.';
        this.emailSaving = false;
        this.showEmailStatus('Email Summary', this.emailError, true);
      }
    });

    this.showEmailStatus('Email Summary', 'Your monthly summary email is being sent. You will receive it shortly.');
  }
  showEmailStatus(title: string, message: string, error = false) {
    this.emailDialogTitle = title;
    this.emailDialogMessage = message;
    this.emailDialogError = error;
    this.emailDialogOpen = true;
  }
  closeEmailStatus() {
    this.emailDialogOpen = false;
  }
  renderChart() {
    if (!this.chartCanvas || !this.categoryRows.length) { this.chart?.destroy(); return; }
    this.chart?.destroy();
    const config: ChartConfiguration<'doughnut'> = {
      type: 'doughnut',
      data: { labels: this.categoryRows.map(x => x.name), datasets: [{ data: this.categoryRows.map(x => x.value), backgroundColor: this.categoryRows.map(x => x.color), borderWidth: 0, hoverOffset: 5 }] },
      options: { responsive: true, maintainAspectRatio: false, cutout: '72%', plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => ` ${ctx.label}: ₹${Number(ctx.raw).toLocaleString('en-IN')}` } } } }
    };
    this.chart = new Chart(this.chartCanvas.nativeElement, config);
  }
}
