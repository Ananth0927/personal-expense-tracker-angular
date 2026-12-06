import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PublicHeaderComponent } from '../public-header/public-header.component';

@Component({
  standalone: true,
  imports: [PublicHeaderComponent, ReactiveFormsModule, RouterLink],
  templateUrl: './contact.component.html',
  styleUrls: ['./contact.component.css']
})
export class ContactComponent {
  private fb = inject(FormBuilder);
  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email]],
    message: ['', [Validators.required, Validators.maxLength(1500)]]
  });

  submit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    const { name, email, message } = this.form.getRawValue();
    const params = new URLSearchParams({
      view: 'cm',
      fs: '1',
      to: 'ananth09121998@gmail.com',
      su: `Expense Tracker contact from ${name}`,
      body: `${message}\n\nName: ${name}\nEmail: ${email}`
    });
    window.open(`https://mail.google.com/mail/?${params.toString()}`, '_blank', 'noopener,noreferrer');
  }
}
