import { Component, OnInit } from '@angular/core';
import { ThemeService } from '../theme.service';
import { CommonModule, NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, PortfolioEntry } from '../api.service';

@Component({
  selector: 'app-stock-acheived',
  imports: [CommonModule, FormsModule, NgIf, NgFor],
  templateUrl: './stock-acheived.html',
  styleUrl: './stock-acheived.css',
})
export class StockAcheived implements OnInit {
  rows: PortfolioEntry[] = [];
  allRows: PortfolioEntry[] = [];

  customerFilter = '';
  tickerFilter = '';
  dateFilter = '';
  loading = false;
  errorMessage = '';

  constructor(public themeService: ThemeService, private apiService: ApiService) {}

  ngOnInit(): void {
    this.loadAchieved();
  }

  loadAchieved(): void {
    this.loading = true;
    this.apiService.getPortfolioAll().subscribe({
      next: (data) => {
        // Achieved: using targetAmountAchieved == 'Yes'
        this.allRows = data.filter((d) => (d.targetAmountAchieved || '').toLowerCase() === 'yes');
        this.applyFilters();
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Unable to load achieved stocks.';
        this.loading = false;
      }
    });
  }

  applyFilters() {
    this.rows = this.allRows.filter((row) => {
      const matchCustomer =
        !this.customerFilter ||
        row.customerName.toLowerCase().includes(this.customerFilter.toLowerCase());

      const matchTicker =
        !this.tickerFilter ||
        row.ticker.toLowerCase().includes(this.tickerFilter.toLowerCase());

      let matchDate = true;
      if (this.dateFilter) {
        const filterDate = new Date(this.dateFilter);
        filterDate.setHours(0, 0, 0, 0);

        const rowDate = new Date(row.purchaseDate);
        rowDate.setHours(0, 0, 0, 0);
        matchDate = rowDate.getTime() === filterDate.getTime();
      }

      return matchCustomer && matchTicker && matchDate;
    });
  }
}