import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

const API_BASE = 'http://localhost:8080';

export interface Customer {
  customerId: string;
  customerName: string;
  dob: string;
  gender: string;
  contactNumber: string;
  email: string;
  country: string;
  state: string;
  amountInvestedINR: number;
  currentInvestedValue: number;
}

export interface Stock {
  stockId: string;
  customerId: string;
  customerName: string;
  ticker: string;
  companyName: string;
  lot: number;
  purchaseDate: string;
  purchasePrice: number;
  quantityPurchased: number;
  targetPrice: number;
  targetDays: number;
  stopLoss: number;
  stopLossHitDate: string | null;
  stopLossHitFlag: boolean;
}

export interface TickerEntry {
  ticker: string;
  companyName: string;
}

export interface RawStock {
  ticker: string;
  companyName: string;
  openPrice: number | null;
  highPrice: number | null;
  lowPrice: number | null;
  prevClosePrice: number | null;
  ltpPrice: number | null;
  fallbackLtp: number | null;
}

export interface RecommendationHistory {
  historyId: string;
  ticker: string;
  companyName: string;
  date: string;
  open: number | null;
  high: number | null;
  low: number | null;
  close: number | null;
  currentMarketPrice: number | null;
  recommendedPrice: number;
  pricePattern: string;
  periodicity: 'DAILY' | 'WEEKLY' | 'MONTHLY';
  stoploss: number;
  target: number;
  targetDays: number;
  status: 'ACTIVE' | 'TARGET_HIT' | 'STOPLOSS_HIT' | string;
  hitFlag: string | null;
  flagHitDate: string | null;
}

export interface SoldStock {
  soldId: string | null;
  stockId: string;
  soldEvent: number;
  customerId: string;
  customerName: string;
  ticker: string;
  companyName: string;
  lot: number;
  purchaseDate: string;
  purchasePrice: number;
  quantityPurchased: number;
  soldPrice: number;
  soldQuantity: number;
  soldDate: string;
}

export interface PortfolioEntry {
ltpPrice: string|number;
latestPrice: string|number;
stopLossHitFlag: string|number;
  stopLossPrice: number;
  customerName: string;
  customerId: string;
  stockId: string;
  ticker: string;
  companyName: string;
  lot: number;
  purchaseDate: string;
  purchasePrice: number;
  investedAmount: number;
  targetPrice: number;
  targetDays: number;
  stopLoss: number;
  currentValueInr: number;
  quantityOfStocks: number;
  totalPL: number;
  targetDaysAchieved: string;
  targetAmountAchieved: string;
  finalStatus: string;
}

export interface StockManagerEntry {
  ltp: any;
  stopLossPrice: any;
  currentPrice: any;
  soldPrice: number;
  stockId: string;
  ticker: string;
  companyName: string;
  lot: number;
  purchaseDate: string;
  totalQuantity: number;
  numberOfCustomersPurchased: number;
  purchasePrice: number;
  stopLoss: number;
  latestPrice: number | null;
  finalStatus: string;
  stopLossHitDate: string | null;
  stopLossHitFlag: boolean | null;
  lastUpdated: string;
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  constructor(private http: HttpClient) {}

  // Customers
  addCustomer(payload: Omit<Customer, 'customerId' | 'amountInvestedINR' | 'currentInvestedValue'>): Observable<Customer> {
    return this.http.post<Customer>(`${API_BASE}/api/customers`, payload);
  }

  getCustomers(): Observable<Customer[]> {
    return this.http.get<Customer[]>(`${API_BASE}/api/customers`);
  }

  getCustomerById(customerId: string): Observable<Customer> {
    return this.http.get<Customer>(`${API_BASE}/api/customers/${customerId}`);
  }

  // Stocks
  addStockForCustomer(payload: {
    customerName: string;
    ticker: string;
    companyName: string;
    purchaseDate: string;
    purchasePrice: number;
    quantityPurchased: number;
    targetPrice: number;
    targetDays: number;
    stopLoss: number;
  }): Observable<Stock> {
    return this.http.post<Stock>(`${API_BASE}/stock/add`, payload);
  }

  getStockList(): Observable<Stock[]> {
    return this.http.get<Stock[]>(`${API_BASE}/stock/list`);
  }

  getStocksByCustomerId(customerId: string): Observable<Stock[]> {
    return this.http.get<Stock[]>(`${API_BASE}/stock/customer/${customerId}`);
  }

  // Tickers
  addTicker(payload: TickerEntry): Observable<string> {
    return this.http.post(`${API_BASE}/api/ticker`, payload, { responseType: 'text' as const });
  }

  getAllTickers(): Observable<TickerEntry[]> {
    return this.http.get<TickerEntry[]>(`${API_BASE}/api/ticker/all`);
  }

  getTicker(ticker: string): Observable<TickerEntry> {
    return this.http.get<TickerEntry>(`${API_BASE}/api/ticker/${ticker}`);
  }

  updateTicker(ticker: string, companyName: string): Observable<string> {
    return this.http.put(`${API_BASE}/api/ticker/${ticker}`, { companyName }, { responseType: 'text' as const });
  }

  deleteTicker(ticker: string): Observable<string> {
    return this.http.delete(`${API_BASE}/api/ticker/${ticker}`, { responseType: 'text' as const });
  }

  // Raw stocks
  getRawStocks(): Observable<RawStock[]> {
    return this.http.get<RawStock[]>(`${API_BASE}/raw-stocks`);
  }

  getRawStockByTicker(ticker: string): Observable<RawStock> {
    return this.http.get<RawStock>(`${API_BASE}/raw-stocks/${ticker}`);
  }

  // Recommendations
  addRecommendation(payload: {
    ticker: string;
    recommendedPrice: number;
    target: number;
    stoploss: number;
    targetDays: number;
    periodicity: 'WEEKLY' | 'DAILY'| 'MONTHLY';

    pricePattern: string;
    date: string;
  }): Observable<RecommendationHistory> {
    return this.http.post<RecommendationHistory>(`${API_BASE}/api/recommended-history`, payload);
  }

  //  Download customer report (Excel)
downloadCustomerReport(customerId: string): Observable<Blob> {
  return this.http.get(
    `${API_BASE}/api/reports/customer/${customerId}/excel`,
    { responseType: 'blob' }
  );
}


  updateRecommendation(historyId: string, payload: Partial<RecommendationHistory>): Observable<RecommendationHistory> {
    return this.http.put<RecommendationHistory>(`${API_BASE}/api/recommended-history/${historyId}`, payload);
  }

  deleteRecommendation(historyId: string): Observable<string> {
    return this.http.delete(`${API_BASE}/api/recommended-history/${historyId}`, { responseType: 'text' as const });
  }

  getRecommendations(): Observable<RecommendationHistory[]> {
    return this.http.get<RecommendationHistory[]>(`${API_BASE}/api/recommended-history`);
  }

  getRecommendationsByTicker(ticker: string): Observable<RecommendationHistory[]> {
    return this.http.get<RecommendationHistory[]>(`${API_BASE}/api/recommended-history/ticker/${ticker}`);
  }

  getRecommendationsByDate(date: string): Observable<RecommendationHistory[]> {
    return this.http.get<RecommendationHistory[]>(`${API_BASE}/api/recommended-history/date/${date}`);
  }

  getRecommendationsByStatus(status: string): Observable<RecommendationHistory[]> {
    return this.http.get<RecommendationHistory[]>(`${API_BASE}/api/recommended-history/status/${status}`);
  }

  // Sold stocks
  sellStock(payload: {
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
  }): Observable<SoldStock> {
    return this.http.post<SoldStock>(`${API_BASE}/sold/create`, payload);
  }

  // Portfolio / stock manager
  getPortfolioAll(): Observable<PortfolioEntry[]> {
    return this.http.get<PortfolioEntry[]>(`${API_BASE}/portfolio/all`);
  }

  // Can return single object or array, so allow union at type level
  getPortfolioByStock(stockId: string): Observable<PortfolioEntry | PortfolioEntry[]> {
    return this.http.get<PortfolioEntry | PortfolioEntry[]>(
      `${API_BASE}/portfolio/stock/${stockId}`
    );
  }

  getPortfolioByCustomer(customerId: string): Observable<PortfolioEntry[]> {
    // Use dedicated customer-based portfolio endpoint if available
    return this.http.get<PortfolioEntry[]>(`${API_BASE}/portfolio/customer/${customerId}`);
  }

  getStockManagerAll(): Observable<StockManagerEntry[]> {
    return this.http.get<StockManagerEntry[]>(`${API_BASE}/stock-manager/all`);
  }

  getStockManagerByStock(stockId: string): Observable<StockManagerEntry[]> {
    return this.http.get<StockManagerEntry[]>(`${API_BASE}/stock-manager/stock/${stockId}`);
  }
  
}

