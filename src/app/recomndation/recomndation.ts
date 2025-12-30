import { Component, OnInit } from '@angular/core';
import { ThemeService } from '../theme.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  ApiService,
  RecommendationHistory,
  Stock,
  Customer,
  TickerEntry,
} from '../api.service';

@Component({
  selector: 'app-recomndation',
  imports: [CommonModule, FormsModule],
  templateUrl: './recomndation.html',
  styleUrl: './recomndation.css',
})
export class Recomndation implements OnInit {
  rows: RecommendationHistory[] = [];
  allRows: RecommendationHistory[] = [];
showTickerDropdown = false;

  showModal = false;
  isAddStockOpen = false;
  savingRecommendation = false;
  savingStock = false;
  errorMessage = '';

  // Recommendation form
  recommendationForm = {
    ticker: '',
    companyName: '',
    recommendedPrice: 0,
    target: 0,
    stoploss: 0,
    targetDays: 0,
  periodicity: 'WEEKLY' as 'DAILY' | 'WEEKLY' | 'MONTHLY',
    pricePattern: '',
    date: '',
  };

  // New stock entry form
  stockEntry: {
    customerName: string;
    ticker: string;
    companyName: string;
    purchaseDate: string;
    purchasePrice: number;
    quantityPurchased: number;
    targetPrice: number;
    targetDays: number;
    stopLoss: number;
  } = {
    customerName: '',
    ticker: '',
    companyName: '',
    purchaseDate: '',
    purchasePrice: 0,
    quantityPurchased: 0,
    targetPrice: 0,
    targetDays: 0,
    stopLoss: 0,
  };

  // Table filters
  tickerFilter = '';
  dateFilter = '';

  // Suggestion data
  allCustomers: Customer[] = [];
  customerSearch = '';
  filteredCustomersForStock: Customer[] = [];
  showCustomerDropdownForStock = false;

  allTickers: TickerEntry[] = [];
  tickerSearchForRecommendation = '';
  tickerSuggestionsForRecommendation: TickerEntry[] = [];

  tickerSearchForStock = '';
  tickerSuggestionsForStock: TickerEntry[] = [];

  constructor(public themeService: ThemeService, private apiService: ApiService) {}

  ngOnInit(): void {
    this.loadRecommendations();
    this.loadCustomers();
    this.loadUniversalTickers();
  }

  openCustomerDropdown() {
  this.showCustomerDropdownForStock = true;
  }


showCompanyDropdown = false;
companySuggestionsForRecommendation: TickerEntry[] = [];

  // ========= LOADERS =========

  loadRecommendations(): void {
    this.apiService.getRecommendations().subscribe({
      next: (data) => {
        this.allRows = data;
        this.applyFilters();
      },
      error: () => {
        this.errorMessage = 'Unable to load recommendation history.';
      },
    });
  }
  

  loadCustomers(): void {
    this.apiService.getCustomers().subscribe({
      next: (customers) => {
        this.allCustomers = customers;
        this.filteredCustomersForStock = customers;
      },
      error: () => {
        // non-fatal
      },
    });
  }

loadUniversalTickers(): void {
  this.apiService.getAllTickers().subscribe({
    next: (tickers) => {
      this.allTickers = tickers;
      this.tickerSuggestionsForRecommendation = tickers;
      this.companySuggestionsForRecommendation = tickers;
      this.tickerSuggestionsForStock = tickers;
    },
    error: () => {}
  });
}


onRecommendationCompanyInput(): void {
  const term = this.recommendationForm.companyName.toLowerCase();
  this.showCompanyDropdown = true;

  this.companySuggestionsForRecommendation = this.allTickers.filter(
    (t) => t.companyName.toLowerCase().includes(term) ||
           t.ticker.toLowerCase().includes(term)
  );
}

selectRecommendationCompany(entry: TickerEntry): void {
  this.recommendationForm.companyName = entry.companyName;
  this.recommendationForm.ticker = entry.ticker;

  this.showCompanyDropdown = false;
  this.showTickerDropdown = false;
}



  

  // ========= TABLE FILTERS =========

  applyFilters(): void {
    this.rows = this.allRows.filter((row) => {
      const matchTicker =
        !this.tickerFilter || row.ticker.toLowerCase().includes(this.tickerFilter.toLowerCase());

      let matchDate = true;
      if (this.dateFilter) {
        const filterDate = new Date(this.dateFilter);
        filterDate.setHours(0, 0, 0, 0);

        const rowDate = new Date(row.date);
        rowDate.setHours(0, 0, 0, 0);
        matchDate = rowDate.getTime() === filterDate.getTime();
      }

      return matchTicker && matchDate;
    });
  }

  // ========= RECOMMENDATION MODAL =========

  openModal(): void {
    this.showModal = true;
    document.body.classList.add('modal-open');
  }

  closeModal(): void {
    this.showModal = false;
    document.body.classList.remove('modal-open');
    this.resetRecommendationForm();
  }

  resetRecommendationForm(): void {
    this.recommendationForm = {
      ticker: '',
      companyName: '',
      recommendedPrice: 0,
      target: 0,
      stoploss: 0,
      targetDays: 0,
      periodicity: 'WEEKLY',
      pricePattern: '',
      date: '',
    };
    this.tickerSearchForRecommendation = '';
    this.tickerSuggestionsForRecommendation = [...this.allTickers];
  }

  onRecommendationTickerInput(): void {
     
    const term = this.recommendationForm.ticker.toLowerCase();
    this.tickerSearchForRecommendation = this.recommendationForm.ticker;
   
  this.showTickerDropdown = true;  

    this.tickerSuggestionsForRecommendation = this.allTickers.filter(
      (t) =>
        t.ticker.toLowerCase().includes(term) ||
        t.companyName.toLowerCase().includes(term)
    );
  }

  selectRecommendationTicker(entry: TickerEntry): void {
    this.recommendationForm.ticker = entry.ticker;
    this.recommendationForm.companyName = entry.companyName;
    this.tickerSearchForRecommendation = entry.ticker;
    this.tickerSuggestionsForRecommendation = [...this.allTickers];
    this.showTickerDropdown = false;
  }

  submitForm(): void {
    if (this.savingRecommendation) return;
    this.savingRecommendation = true;
    this.errorMessage = '';
    const payload = {
      ticker: this.recommendationForm.ticker,
      recommendedPrice: this.recommendationForm.recommendedPrice,
      target: this.recommendationForm.target,
      stoploss: this.recommendationForm.stoploss,
      targetDays: this.recommendationForm.targetDays,
      periodicity: this.recommendationForm.periodicity,
      pricePattern: this.recommendationForm.pricePattern,
      date: this.recommendationForm.date,
    };

    this.apiService.addRecommendation(payload).subscribe({
      next: (record) => {
        this.allRows = [record, ...this.allRows];
        this.applyFilters();
        this.closeModal();
        this.savingRecommendation = false;
      },
      error: () => {
        this.errorMessage = 'Unable to save recommendation.';
        this.savingRecommendation = false;
      },
    });
  }

  // ========= ADD STOCK MODAL =========

  openAddStockModal(recommendation?: RecommendationHistory): void {
    this.isAddStockOpen = true;
    document.body.style.overflow = 'hidden';
    this.showCustomerDropdownForStock = false;

    // If opened from a specific recommendation row, pre-fill ticker & company
    if (recommendation) {
      this.stockEntry.ticker = recommendation.ticker;
      this.stockEntry.companyName = recommendation.companyName || '';
    }
  }

  closeAddStockModal(): void {
    this.isAddStockOpen = false;
    document.body.style.overflow = 'auto';
    this.resetStockEntry();
  }

  resetStockEntry(): void {
    this.stockEntry = {
      customerName: '',
      ticker: '',
      companyName: '',
      purchaseDate: '',
      purchasePrice: 0,
      quantityPurchased: 0,
      targetPrice: 0,
      targetDays: 0,
      stopLoss: 0,
    };
    this.customerSearch = '';
    this.filteredCustomersForStock = [...this.allCustomers];
    this.tickerSearchForStock = '';
    this.tickerSuggestionsForStock = [...this.allTickers];
  }

  // customer search in stock modal
  onCustomerSearchChange(): void {
    const term = this.customerSearch.toLowerCase();
    this.filteredCustomersForStock = this.allCustomers.filter((c) =>
      c.customerName.toLowerCase().includes(term)
    );
    this.showCustomerDropdownForStock = true;
  }

  selectCustomerForStock(customer: Customer): void {
    this.stockEntry.customerName = customer.customerName;
    this.customerSearch = customer.customerName;
    this.showCustomerDropdownForStock = false;
  }

  // ticker search in stock modal
  onStockTickerInput(): void {
    const term = this.stockEntry.ticker.toLowerCase();
    this.tickerSearchForStock = this.stockEntry.ticker;
    this.tickerSuggestionsForStock = this.allTickers.filter(
      (t) =>
        t.ticker.toLowerCase().includes(term) ||
        t.companyName.toLowerCase().includes(term)
    );
  }

  selectStockTicker(entry: TickerEntry): void {
    this.stockEntry.ticker = entry.ticker;
    this.stockEntry.companyName = entry.companyName;
    this.tickerSearchForStock = entry.ticker;
    this.tickerSuggestionsForStock = [...this.allTickers];
  }

  submitStockEntry(): void {
    if (this.savingStock) return;
    this.savingStock = true;
    this.apiService.addStockForCustomer(this.stockEntry).subscribe({
      next: (_resp: Stock) => {
        this.savingStock = false;
        this.closeAddStockModal();
      },
      error: () => {
        this.errorMessage = 'Unable to create stock entry.';
        this.savingStock = false;
      },
    });
  }
}
