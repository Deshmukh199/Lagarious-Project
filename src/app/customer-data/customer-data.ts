import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ThemeService } from '../theme.service';
import { FormsModule } from '@angular/forms';
import { ApiService, Customer } from '../api.service';
import { HttpClientModule } from '@angular/common/http';

imports: [
  HttpClientModule
]


@Component({
  selector: 'app-customer-data',
  imports: [CommonModule, FormsModule , HttpClientModule],
  templateUrl: './customer-data.html',
  styleUrl: './customer-data.css',
})
export class CustomerData implements OnInit {
  customers: Customer[] = [];
  filteredCustomers: Customer[] = [];

  customerFilter = '';

  loading = false;
  saving = false;
  errorMessage = '';
  successMessage = '';


  newCustomer: Omit<Customer, 'customerId' | 'amountInvestedINR' | 'currentInvestedValue'> = {
    customerName: '',
    dob: '',
    gender: '',
    contactNumber: '',
    email: '',
    country: '',
    state: ''
  };

  constructor(
    public themeService: ThemeService,
    private router: Router,
    private apiService: ApiService
  ) {}

  ngOnInit(): void {
    this.loadCustomers();
  }

  loadCustomers(): void {
    this.loading = true;
    this.errorMessage = '';
    this.apiService.getCustomers().subscribe({
      next: (customers) => {
        this.customers = customers || [];
        this.customerFilter = ''; // Clear any existing filter to show all customers
        this.applyFilters();
        this.loading = false;
        console.log(`Loaded ${this.customers.length} customers. Displaying ${this.filteredCustomers.length} customers.`);
      },
      error: (error) => {
        console.error('Error loading customers:', error);
        this.errorMessage = 'Unable to load customers from the server.';
        this.customers = [];
        this.filteredCustomers = [];
        this.loading = false;
      }
    });
  }

  addCustomer(): void {
    if (this.saving) return;
    this.errorMessage = '';
    this.successMessage = '';
    this.saving = true;
    this.apiService.addCustomer(this.newCustomer).subscribe({
      next: (customer) => {
        this.customers = [customer, ...this.customers];
        this.applyFilters();
        this.successMessage = 'Customer added successfully.';
        this.newCustomer = {
          customerName: '',
          dob: '',
          gender: '',
          contactNumber: '',
          email: '',
          country: '',
          state: ''
        };
        this.saving = false;
      },
      error: () => {
        this.errorMessage = 'Failed to add customer. Please check the details and try again.';
        this.saving = false;
      }
    });
  }

  applyFilters(): void {
    if (!this.customerFilter || this.customerFilter.trim() === '') {
      // Show all customers when filter is empty
      this.filteredCustomers = [...this.customers];
    } else {
      const filter = this.customerFilter.toLowerCase().trim();
      this.filteredCustomers = this.customers.filter((c) =>
        c.customerName && c.customerName.toLowerCase().includes(filter)
      );
    }
  }
  downloadReport(customer: Customer): void {
  if (!customer?.customerId) return;

  this.apiService.downloadCustomerReport(customer.customerId).subscribe({
    next: (blob: Blob) => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;

      const fileName = `Customer_Report_${customer.customerName.replace(/\s+/g, '_')}.xlsx`;
      a.download = fileName;

      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      window.URL.revokeObjectURL(url);
    },
    error: (err) => {
      console.error('Download failed', err);
      alert('Failed to download report. Please try again.');
    }
  });
}

  clearFilter(): void {
    this.customerFilter = '';
    this.applyFilters();
  }

  showCustomerPortfolio(customer: Customer): void {
    // Navigate to the customer portfolio page
    this.router.navigate(['/customer-portfolio', customer.customerId]);
  }

  navigateToCustomerDetail(customerName: string): void {
    this.router.navigate(['/all-data'], { queryParams: { customer: customerName } });
  }
}
