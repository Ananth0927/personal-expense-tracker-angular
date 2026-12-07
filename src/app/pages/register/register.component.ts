import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  loading = false;
  error = '';
  success = '';
  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(72)]]
  });
  submit() {
    if (this.form.invalid) return;
    this.loading = true;
    this.error = '';
    this.success = '';
    this.auth.register(this.form.getRawValue()).subscribe({
      next: () => {
        this.success = 'Account created successfully. You can now log in.';
        this.form.reset();
        this.loading = false;
      },
      error: err => { this.error = err?.error?.message || 'Unable to create account. This email may already be registered.'; this.loading = false; }
    });
  }
}
