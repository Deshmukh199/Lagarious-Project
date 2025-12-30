import { Component, OnInit } from '@angular/core';
import { CommonModule, NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ThemeService } from '../theme.service';
import { ApiService, Stock } from '../api.service';

@Component({
  selector: 'app-all-client-data',
  imports: [CommonModule, FormsModule, NgIf, NgFor],
  templateUrl: './all-client-data.html',
  styleUrl: './all-client-data.css',
})
export class AllClientData implements OnInit {
  allRows: Stock[] = [];
  rows: Stock[] = [];
  selectedCustomer: string | null = null;

  showCustomerFilter = false;
  showDateFilter = false;
  customerFilter = '';
  dateFilter = '';
  tickerFilter = '';
  companyFilter = '';

  uniqueCustomers: string[] = [];
  filteredCustomerList: string[] = [];

  loading = false;
  errorMessage = '';

  constructor(
    public themeService: ThemeService,
    private route: ActivatedRoute,
    private router: Router,
    private apiService: ApiService
  ) {}

  ngOnInit() {
    this.route.queryParams.subscribe((params) => {
      this.selectedCustomer = params['customer'] || null;
      this.loadStocks();
    });
  }

  loadStocks(): void {
    this.loading = true;
    this.errorMessage = '';
    this.apiService.getStockList().subscribe({
      next: (stocks) => {
        this.allRows = stocks;
        this.uniqueCustomers = [...new Set(stocks.map((s) => s.customerName))];
        this.filteredCustomerList = [...this.uniqueCustomers];
        this.applyFilters();
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Unable to load stock list.';
        this.loading = false;
      }
    });
  }

  toggleCustomerFilter() {
    this.showCustomerFilter = !this.showCustomerFilter;
    if (this.showCustomerFilter) {
      this.showDateFilter = false;
      this.filterCustomerList();
    }
  }

  toggleDateFilter() {
    this.showDateFilter = !this.showDateFilter;
    if (this.showDateFilter) this.showCustomerFilter = false;
  }

  onCustomerInput() {
    this.applyFilters();
    this.filterCustomerList();
  }

  filterCustomerList() {
    if (!this.customerFilter) {
      this.filteredCustomerList = [...this.uniqueCustomers];
    } else {
      this.filteredCustomerList = this.uniqueCustomers.filter((c) =>
        c.toLowerCase().includes(this.customerFilter.toLowerCase())
      );
    }
  }

  selectCustomer(name: string) {
    this.customerFilter = name;
    this.applyFilters();
    this.showCustomerFilter = false;
  }

  onDateSelect() {
    this.applyFilters();
    this.showDateFilter = false;
  }

  applyFilters() {
    let baseRows = this.allRows;
    if (this.selectedCustomer) {
      baseRows = baseRows.filter((r) => r.customerName === this.selectedCustomer);
    }

    this.rows = baseRows.filter((row) => {
      const matchCustomer =
        !this.customerFilter ||
        row.customerName.toLowerCase().includes(this.customerFilter.toLowerCase());

      const matchTicker =
        !this.tickerFilter ||
        row.ticker.toLowerCase().includes(this.tickerFilter.toLowerCase());

      const matchCompany =
        !this.companyFilter ||
        row.companyName.toLowerCase().includes(this.companyFilter.toLowerCase());

      let matchDate = true;
      if (this.dateFilter) {
        const filterDate = new Date(this.dateFilter);
        filterDate.setHours(0, 0, 0, 0);

        const rowDate = new Date(row.purchaseDate);
        rowDate.setHours(0, 0, 0, 0);

        matchDate = rowDate.getTime() === filterDate.getTime();
      }

      return matchCustomer && matchTicker && matchCompany && matchDate;
    });
  }

  goBack() {
    this.router.navigate(['/cutomerdata']);
  }
}
