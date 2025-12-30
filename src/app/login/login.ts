import { Component } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthService } from '../auth.service';

const API_BASE = 'http://localhost:8080';

interface LoginResponse {
  token: string;
}

@Component({
  selector: 'app-login',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  loginForm: FormGroup;
  submitting = false;
  errorMessage: string | null = null;

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router,
    private authService: AuthService
  ) {
    this.loginForm = this.fb.group({
      username: ['', [Validators.required]],
      password: ['', [Validators.required]],
    });
  }

  get username() { return this.loginForm.get('username'); }
  get password() { return this.loginForm.get('password'); }

  onSubmit() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.submitting = true;
    this.errorMessage = null;
    const payload = {
      username: this.loginForm.value.username,
      password: this.loginForm.value.password
    };

    this.http.post<LoginResponse>(`${API_BASE}/auth/login`, payload).subscribe({
      next: (response) => {
        // Store the token
        if (response && response.token) {
          this.authService.setToken(response.token);
          this.submitting = false;
          // Navigate to recommendation page
          this.router.navigate(['/recomndation']);
        } else {
          this.submitting = false;
          this.errorMessage = 'Invalid response from server.';
        }
      },
      error: (error) => {
        this.submitting = false;
        this.errorMessage = error.error?.message || 'Login failed. Please check your credentials.';
        console.error('Login error:', error);
      }
    });
  }
}