import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import * as XLSX from '@e965/xlsx';
import { ExpenseApiService } from '../../core/expense-api.service';
import { Category, Transaction, TransactionType } from '../../core/models';
import { PageShellComponent } from '../../shared/page-shell';

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, PageShellComponent, CurrencyPipe, DatePipe],
  templateUrl: './transactions.component.html',
  styleUrls: ['./transactions.component.css']
})
export class TransactionsComponent implements OnInit {
  private api = inject(ExpenseApiService);
  private fb = inject(FormBuilder);
  transactions: Transaction[] = [];
  categories: Category[] = [];
  filter: 'ALL' | TransactionType = 'ALL';
  search = '';
  error = '';
  formError = '';
  modalOpen = false;
  saving = false;
  editing: Transaction | null = null;
  form = this.fb.group({
    type: this.fb.nonNullable.control<TransactionType>('EXPENSE'),
    description: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(150)]),
    amount: this.fb.control<number | null>(null, [Validators.required, Validators.min(0.01)]),
    transactionDate: this.fb.nonNullable.control(new Date().toISOString().slice(0, 10), Validators.required),
    categoryId: this.fb.control<number | null>(null)
  });
  get filtered() {
    const q = this.search.toLowerCase();
    return this.transactions.filter(t => (this.filter === 'ALL' || t.type === this.filter) && `${t.description} ${t.categoryName || ''}`.toLowerCase().includes(q))
      .sort((a, b) => b.transactionDate.localeCompare(a.transactionDate));
  }
  downloadFiltered() {
    const rows = this.filtered.map(transaction => ({
      Description: transaction.description,
      Category: transaction.categoryName || 'Uncategorized',
      Date: transaction.transactionDate,
      Type: transaction.type === 'INCOME' ? 'Income' : 'Expense',
      Amount: transaction.amount
    }));
    const worksheet = XLSX.utils.json_to_sheet(rows);
    worksheet['!cols'] = [{ wch: 32 }, { wch: 22 }, { wch: 14 }, { wch: 12 }, { wch: 16 }];
    for (let row = 2; row <= rows.length + 1; row++) {
      const amountCell = worksheet[`E${row}`];
      if (amountCell) amountCell.z = '"₹"#,##0.00';
    }

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Transactions');
    XLSX.writeFile(workbook, `transactions-${new Date().toISOString().slice(0, 10)}.xlsx`);
  }
  get availableCategories() { return this.categories.filter(c => c.type === this.form.controls.type.value); }
  ngOnInit() { this.load(); }
  load() {
    this.api.getTransactions().subscribe({ next: x => this.transactions = x, error: () => this.error = 'Could not load transactions.' });
    this.api.getCategories().subscribe({ next: x => this.categories = x, error: () => this.categories = [] });
  }
  openCreate() { this.editing = null; this.form.reset({ type: 'EXPENSE', description: '', amount: null, transactionDate: new Date().toISOString().slice(0, 10), categoryId: null }); this.formError = ''; this.modalOpen = true; }
  edit(tx: Transaction) {
    this.editing = tx;
    this.form.reset({ type: tx.type, description: tx.description, amount: tx.amount, transactionDate: tx.transactionDate, categoryId: tx.categoryId });
    this.formError = ''; this.modalOpen = true;
  }
  setType(type: TransactionType) { this.form.controls.type.setValue(type); this.form.controls.categoryId.setValue(null); }
  closeModal() { this.modalOpen = false; }
  save() {
    if (this.form.invalid) return;
    this.saving = true; this.formError = '';
    const value = this.form.getRawValue();
    const payload = { ...value, amount: Number(value.amount) };
    const request = this.editing ? this.api.updateTransaction(this.editing.id, payload) : this.api.createTransaction(payload);
    request.subscribe({
      next: () => { this.saving = false; this.closeModal(); this.load(); },
      error: err => { this.saving = false; this.formError = err?.error?.message || 'Could not save transaction. Please try again.'; }
    });
  }
  remove(tx: Transaction) {
    if (!confirm(`Delete "${tx.description}"?`)) return;
    this.api.deleteTransaction(tx.id).subscribe({ next: () => this.load(), error: () => this.error = 'Could not delete transaction.' });
  }
}
