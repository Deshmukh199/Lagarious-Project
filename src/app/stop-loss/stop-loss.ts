import { CommonModule, NgFor, NgIf } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ThemeService } from '../theme.service';
import { ApiService, StockManagerEntry , PortfolioEntry } from '../api.service';



@Component({
  selector: 'app-stop-loss',
  imports: [CommonModule, FormsModule, NgIf, NgFor],
  templateUrl: './stop-loss.html',
  styleUrl: './stop-loss.css',
})
export class StopLoss implements OnInit {
  rows: StockManagerEntry[] = [];
  allRows: StockManagerEntry[] = [];
  isAddStockOpen = false;

  // StopLoss.component.ts

  portfolioCustomers: PortfolioEntry[] = [];
  filteredCustomers: PortfolioEntry[] = [];
  maxSellQuantity = 0;
  selectedCustomerId: string = '';


  // Sell form state
  isSellFormOpen = false;
  sellSubmitting = false;
  sellSuccessMessage = '';
  sellErrorMessage = '';
  sellForm: {
    stockId: string;
    customerId: string;
    customerName: string;
    ticker: string;
    companyName: string;
    lot: number;
    purchaseDate: string;
    purchasePrice: number;
    soldDate: string;
    soldPrice: number;
    soldQuantity: number;
  } = {
    stockId: '',
    customerId: '',
    customerName: '',
    ticker: '',
    companyName: '',
    lot: 0,
    purchaseDate: '',
    purchasePrice: 0,
    soldDate: '',
    soldPrice: 0,
    soldQuantity: 0,
  };

  tickerFilter = '';
  dateFilter = '';
  loading = false;
  errorMessage = '';

  constructor(public themeService: ThemeService, private apiService: ApiService) {}

  ngOnInit(): void {
    this.loadStopLossStocks();
  }

  loadStopLossStocks(): void {
    this.loading = true;
    this.apiService.getStockManagerAll().subscribe({
      next: (data) => {
        // Treat any entry with stopLossHitFlag true or stopLossHitDate populated as triggered
        this.allRows = data.filter((d) => d.stopLossHitFlag || !!d.stopLossHitDate);
        this.applyFilters();
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Unable to load stop-loss triggered stocks.';
        this.loading = false;
      }
    });
  }

  applyFilters() {
    this.rows = this.allRows.filter((row) => {
      const matchTicker =
        !this.tickerFilter ||
        row.ticker.toLowerCase().includes(this.tickerFilter.toLowerCase());

      let matchDate = true;
      if (this.dateFilter) {
        const filterDate = new Date(this.dateFilter);
        filterDate.setHours(0, 0, 0, 0);

        const rowDate = new Date(row.stopLossHitDate || row.purchaseDate);
        rowDate.setHours(0, 0, 0, 0);
        matchDate = rowDate.getTime() === filterDate.getTime();
      }

      return matchTicker && matchDate;
    });
  }

 openSellForm(row: StockManagerEntry) {
  const today = new Date().toISOString().slice(0, 10);

  this.sellForm = {
    stockId: row.stockId,
    customerId: '',
    customerName: '',
    ticker: row.ticker,
    companyName: row.companyName,
    lot: row.lot,
    purchaseDate: row.purchaseDate,
    purchasePrice: row.purchasePrice,
    soldDate: today,

    // ✅ Always show latest market price
    soldPrice: row.latestPrice ?? row.currentPrice ?? row.ltp ?? 0,

    soldQuantity: 0,
  };

  this.apiService.getPortfolioByStock(row.stockId).subscribe({
    next: (data) => {
      this.portfolioCustomers = Array.isArray(data) ? data : [data];
      this.selectedCustomerId = '';
    },
    error: () => {
      this.portfolioCustomers = [];
      this.sellErrorMessage = 'Unable to load customers for this stock.';
    }
  });

  this.sellSuccessMessage = '';
  this.sellErrorMessage = '';
  this.isSellFormOpen = true;
}
onCustomerSelectedById(customerId: string) {
  const customer = this.portfolioCustomers.find(
    c => c.customerId === customerId
  );

  if (!customer) return;

  this.sellForm.customerName = customer.customerName;
  this.sellForm.customerId = customer.customerId;
  this.sellForm.stockId = customer.stockId;
  this.sellForm.ticker = customer.ticker;
  this.sellForm.companyName = customer.companyName;
  this.sellForm.lot = customer.lot;
  this.sellForm.purchaseDate = customer.purchaseDate;
  this.sellForm.purchasePrice = customer.purchasePrice;

  this.maxSellQuantity = customer.quantityOfStocks;
  this.sellForm.soldQuantity = customer.quantityOfStocks;

  // ✅ Do NOT override soldPrice with purchase price
  // keep latest price from openSellForm
}

  closeSellForm() {
    if (this.sellSubmitting) {
      return;
    }
    this.isSellFormOpen = false;
  }

  submitSellForm() {
    if (this.sellForm.soldQuantity > this.maxSellQuantity) {
      this.sellErrorMessage = 'Sold quantity exceeds available stock quantity.';
      return;
    }
    
    if (!this.sellForm.customerId || !this.sellForm.customerName) {
      this.sellErrorMessage = 'Customer ID and Customer Name are required.';
      return;
    }
    if (!this.sellForm.soldDate || !this.sellForm.soldPrice || !this.sellForm.soldQuantity) {
      this.sellErrorMessage = 'Sold date, price and quantity are required.';
      return;
    }

    this.sellSubmitting = true;
    this.sellErrorMessage = '';

    this.apiService.sellStock({
      stockId: this.sellForm.stockId,
      customerId: this.sellForm.customerId,
      customerName: this.sellForm.customerName,
      ticker: this.sellForm.ticker,
      companyName: this.sellForm.companyName,
      lot: this.sellForm.lot,
      purchaseDate: this.sellForm.purchaseDate,
      purchasePrice: this.sellForm.purchasePrice,
      soldDate: this.sellForm.soldDate,
      soldPrice: this.sellForm.soldPrice,
      soldQuantity: this.sellForm.soldQuantity,
    }).subscribe({
      next: () => {
        this.sellSubmitting = false;
        this.sellSuccessMessage = 'Stock sold successfully.';
        this.isSellFormOpen = false;
        // refresh list so sold stock no longer appears if backend updates it
        this.loadStopLossStocks();
      },  
      error: () => {
        this.sellSubmitting = false;
        this.sellErrorMessage = 'Unable to sell stock. Please try again.';
      },
    });
  }
}
