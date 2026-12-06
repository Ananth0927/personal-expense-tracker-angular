import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ExpenseApiService } from '../../core/expense-api.service';
import { Category, TransactionType } from '../../core/models';
import { PageShellComponent } from '../../shared/page-shell';

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, PageShellComponent],
  templateUrl: './categories.component.html',
  styleUrls: ['./categories.component.css']
})
export class CategoriesComponent implements OnInit {
  private api = inject(ExpenseApiService);
  private fb = inject(FormBuilder);
  categories: Category[] = [];
  error = ''; formError = ''; saving = false;
  form = this.fb.nonNullable.group({ name: ['', [Validators.required, Validators.maxLength(80)]], type: this.fb.nonNullable.control<TransactionType>('EXPENSE') });
  get incomeCategories() { return this.categories.filter(c => c.type === 'INCOME'); }
  get expenseCategories() { return this.categories.filter(c => c.type === 'EXPENSE'); }
  ngOnInit() { this.load(); }
  load() { this.api.getCategories().subscribe({ next: x => this.categories = x, error: () => this.error = 'Could not load categories.' }); }
  create() {
    if (this.form.invalid) return;
    this.saving = true; this.formError = '';
    this.api.createCategory(this.form.getRawValue()).subscribe({
      next: () => { this.saving = false; this.form.controls.name.setValue(''); this.load(); },
      error: err => { this.saving = false; this.formError = err?.error?.message || 'Could not create category.'; }
    });
  }
}
