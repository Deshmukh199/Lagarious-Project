import { Component, OnInit } from '@angular/core';
import { ThemeService } from '../theme.service';
import { CommonModule, NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, StockManagerEntry } from '../api.service';

@Component({
  selector: 'app-total-stock',
  imports: [CommonModule, FormsModule, NgIf, NgFor],
  templateUrl: './total-stock.html',
  styleUrl: './total-stock.css',
})
export class TotalStock implements OnInit {
  rows: StockManagerEntry[] = [];
  allRows: StockManagerEntry[] = [];

  // Filter states
  companyFilter = '';
  tickerFilter = '';
  dateFilter = '';

  loading = false;
  errorMessage = '';

  constructor(public themeService: ThemeService, private apiService: ApiService) {}

  ngOnInit(): void {
    this.loadTotalStocks();
  }

  loadTotalStocks(): void {
    this.loading = true;
    this.apiService.getStockManagerAll().subscribe({
      next: (data) => {
        this.allRows = data;
        this.applyFilters();
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Unable to load total stock data.';
        this.loading = false;
      }
    });
  }

  applyFilters() {
    this.rows = this.allRows.filter((row) => {
      const matchCompany =
        !this.companyFilter ||
        row.companyName.toLowerCase().includes(this.companyFilter.toLowerCase());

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

      return matchCompany && matchTicker && matchDate;
    });
  }
}