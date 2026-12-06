import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormsModule, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ExpenseApiService } from '../../core/expense-api.service';
import { Budget, Category } from '../../core/models';
import { PageShellComponent } from '../../shared/page-shell';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, PageShellComponent, CurrencyPipe],
  templateUrl: './budgets.component.html',
  styleUrls: ['./budgets.component.css']
})
export class BudgetsComponent implements OnInit {
  private api = inject(ExpenseApiService);
  private fb = inject(FormBuilder);
  month = new Date().toISOString().slice(0, 7);
  budgets: Budget[] = [];
  categories: Category[] = [];
  error = ''; formError = ''; saving = false;
  form = this.fb.group({
    amountLimit: this.fb.control<number | null>(null, [Validators.required, Validators.min(0.01)]),
    month: this.fb.nonNullable.control(this.month, Validators.required),
    categoryId: this.fb.control<number | null>(null)
  });
  get expenseCategories() { return this.categories.filter(c => c.type === 'EXPENSE'); }
  ngOnInit() {
    this.load();
    this.api.getCategories().subscribe({ next: x => this.categories = x });
  }
  load() {
    this.api.getBudgets(this.month).subscribe({ next: x => this.budgets = x, error: () => this.error = 'Could not load budgets.' });
  }
  create() {
    if (this.form.invalid) return;
    this.saving = true; this.formError = '';
    const v = this.form.getRawValue();
    this.api.createBudget({ ...v, amountLimit: Number(v.amountLimit) }).subscribe({
      next: () => { this.saving = false; this.form.controls.amountLimit.setValue(null); this.load(); },
      error: err => { this.saving = false; this.formError = err?.error?.message || 'Could not create budget.'; }
    });
  }
  remove(budget: Budget) {
    if (!confirm('Remove this budget?')) return;
    this.api.deleteBudget(budget.id).subscribe({ next: () => this.load(), error: () => this.error = 'Could not remove budget.' });
  }
}
