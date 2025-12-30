import { CommonModule, NgFor, NgIf } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ThemeService } from '../theme.service';
import { ApiService, PortfolioEntry } from '../api.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-stocksin-hold',
  imports: [CommonModule, NgIf, NgFor, FormsModule],
  templateUrl: './stocksin-hold.html',
  styleUrl: './stocksin-hold.css',
})
export class StocksinHold implements OnInit {
  rows: PortfolioEntry[] = [];
  allRows: PortfolioEntry[] = [];
  customerFilter = '';
  tickerFilter = '';
  companyFilter = '';
  dateFilter = '';
  loading = false;
  errorMessage = '';
  latestPrice = "";

  constructor(public themeService: ThemeService, private apiService: ApiService) {}

  ngOnInit(): void {
    this.loadHoldings();
  }

  loadHoldings(): void {
    this.loading = true;
    

    this.apiService.getPortfolioAll().subscribe({
      next: (data) => {
        // Filter by StopLossHitFlag = false (stocks still in hold)
        // Since PortfolioEntry doesn't have stopLossHitFlag, we'll filter by finalStatus = 'HOLD'
        // and also get stock manager data to check stopLossHitFlag
        this.apiService.getStockManagerAll().subscribe({
          next: (stockManagerData) => {
            const stockIdsWithStopLossHit = new Set(
              stockManagerData
                .filter(sm => sm.stopLossHitFlag === true)
                .map(sm => sm.stockId)
                
            );
           
            
            // Filter portfolio entries where stopLoss is not hit
            this.allRows = data.filter(
              (d) => !stockIdsWithStopLossHit.has(d.stockId) &&
                     (d.finalStatus || '').toUpperCase() === 'HOLD'
            );
            

            this.fetchAndApplyRawStockPrices();

            this.applyFilters();
            this.loading = false;
          },
          error: () => {
            // Fallback: just filter by finalStatus
            this.allRows = data.filter(
              (d) => (d.finalStatus || '').toUpperCase() === 'HOLD'
            );
            this.applyFilters();
            this.loading = false;
          }
        });
      },
      error: () => {
        this.errorMessage = 'Unable to load holdings.';
        this.loading = false;
      }
    });
  }fetchAndApplyRawStockPrices(): void {
    this.apiService.getRawStocks().subscribe({
      next: (rawStocks) => {
        const priceMap = new Map<string, number>();
  
        rawStocks.forEach(rs => {
          const ltp = rs.ltpPrice ?? rs.fallbackLtp ?? 0;
          priceMap.set(rs.ticker.toUpperCase(), ltp);
        });
  
        // ✅ Only update ltpPrice by ticker match
        this.allRows = this.allRows.map(r => {
          const ltp = priceMap.get(r.ticker.toUpperCase()) ?? 0;
          return {
            ...r,
            ltpPrice: ltp
          };
        });
  
        this.applyFilters();
      },
      error: err => console.error('Failed to fetch raw stocks', err)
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
}
