import { Component, OnInit } from '@angular/core';
import { ThemeService } from '../theme.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService, PortfolioEntry, Customer } from '../api.service';

@Component({
  selector: 'app-customer-portfolio',
  imports: [CommonModule, FormsModule],
  templateUrl: './customer-portfolio.html',
  styleUrl: './customer-portfolio.css',
})
export class CustomerPortfolio implements OnInit {
  portfolio: PortfolioEntry[] = [];
  customer: Customer | null = null;
  customerId: string = '';
  loading = false;
  errorMessage = '';

  constructor(
    public themeService: ThemeService,
    private apiService: ApiService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      this.customerId = params['customerId'];
      if (this.customerId) {
        this.loadCustomerInfo();
        this.loadPortfolio();
      }
    });
  }

  loadCustomerInfo(): void {
    this.apiService.getCustomerById(this.customerId).subscribe({
      next: (customer) => {
        this.customer = customer;
      },
      error: () => {
        // Non-fatal, continue without customer info
      }
    });
  }

  loadPortfolio(): void {
    this.loading = true;
    this.errorMessage = '';
    
    // Use the API endpoint /portfolio/stock/{customerId}
    this.apiService.getPortfolioByCustomer(this.customerId).subscribe({
      next: (data) => {
        this.portfolio = Array.isArray(data) ? data : [data];
        this.loading = false;
      },
      error: () => {
        // If the endpoint doesn't work, try filtering from /portfolio/all
        this.apiService.getPortfolioAll().subscribe({
          next: (allPortfolio) => {
            this.portfolio = allPortfolio.filter(p => p.customerId === this.customerId);
            this.loading = false;
          },
          error: () => {
            this.errorMessage = 'Unable to load customer portfolio.';
            this.loading = false;
          }
        });
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/cutomerdata']);
  }
}

