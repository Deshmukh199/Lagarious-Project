import { CommonModule } from '@angular/common';
import { Component, OnInit ,HostListener } from '@angular/core';
import { AllClientData } from "../all-client-data/all-client-data"
import { ThemeService } from '../theme.service';
import { Router, RouterLink, RouterOutlet } from "@angular/router";
import { FormsModule } from '@angular/forms';
import { ApiService, RecommendationHistory, StockManagerEntry } from '../api.service';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-header',
  imports: [CommonModule, RouterOutlet, RouterLink, FormsModule],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header implements OnInit {
  // Dynamic counts for buttons
  stocksAchievedCount = 0;
  stocksToBeSoldCount = 0;
  customerDataCount = 0;
  heldStocksCount = 0;

  isNotificationOpen = false;

 achievedTargets: {
  stockName: string;
  target: number;
}[] = [];


  todaysStopLosses: {
    stockName: string;
    stopLoss: number;
  }[] = [];

  constructor(public themeService: ThemeService, private apiService: ApiService , private router: Router ,  private authService: AuthService) {

  }

  ngOnInit(): void {
    this.loadCounts();
    this.loadNotifications();
  }

  loadCounts(): void {
    // Load Stocks Achieved Target count
    this.apiService.getPortfolioAll().subscribe({
      next: (data) => {
        this.stocksAchievedCount = data.filter((d) => (d.targetAmountAchieved || '').toLowerCase() === 'yes').length;
      },
      error: () => {
        this.stocksAchievedCount = 0;
      }
    });

    // Load Stocks to Be Sold and Held Stocks counts from same API call
    this.apiService.getStockManagerAll().subscribe({
      next: (data) => {
        this.stocksToBeSoldCount = data.filter((d) => d.stopLossHitFlag || !!d.stopLossHitDate).length;
       this.heldStocksCount = data.filter(
              (d) => (d.finalStatus || '').toUpperCase() === 'HOLD'
            ).length;

      },
      error: () => {
        this.stocksToBeSoldCount = 0;
        this.heldStocksCount = 0;
      }
    });

    this.apiService.getPortfolioAll().subscribe({
      next: (data) => {
        this.heldStocksCount = data.filter(
          (d) => (d.finalStatus || '').toUpperCase() === 'HOLD'
        ).length;
      },
      error: () => {
        this.heldStocksCount = 0;
      }
    });
    

    // Load Customer Data count
    this.apiService.getCustomers().subscribe({
      next: (data) => {
        this.customerDataCount = data.length;
      },
      error: () => {
        this.customerDataCount = 0;
      }
    });
  }
  
  isAddStockOpen = false;
  isAddCustomerOpen = false;
  isUserMenuOpen = false;

  stockEntry = {
    customer: '',
    ticker: '',
    companyName: '',
    purchaseDate: '',
    purchasePrice: null as number | null,
    quantity: null as number | null,
    targetPrice: null as number | null,
    targetDays: null as number | null,
    stopLoss: null as number | null
  };

  recommend = {
    stockName: '',
    ticker: '',
    companyName: '',
    date: '',
    targetPrice: null as number | null,
    marketPrice: null as number | null,
    periodicity: 'Short Term',
    targetDays: null as number | null,
    stopLoss: null as number | null
  };



  customer = {
    customerName: '',
    dob: '',
    gender: '',
    contactNumber: '',
    email: '',
    country: '',
    state: ''
  };

  savingCustomer = false;
  customerError = '';
  customerSuccess = '';

  states: string[] = ['Maharashtra', 'Gujarat', 'Karnataka', 'Delhi']; // example

  // STOCK MODAL
  openAddStockModal() {
    this.isAddStockOpen = true;
    document.body.style.overflow = 'hidden';
  }

  closeAddStockModal() {
    this.isAddStockOpen = false;
    document.body.style.overflow = 'auto';
  }

  isAddRecommendationOpen = false;

  submitStockEntry() {
    console.log('Stock submitted:', this.stockEntry);
    this.closeAddStockModal();
    this.stockEntry = {
      customer: '',
      ticker: '',
      companyName: '',
      purchaseDate: '',
      purchasePrice: null,
      quantity: null,
      targetPrice: null,
      targetDays: null,
      stopLoss: null
    };
  }

toggleUserMenu() {
  this.isUserMenuOpen = !this.isUserMenuOpen;
}

logout() {
  this.authService.clearToken();

  // Navigate to login & clear history
  this.router.navigateByUrl('/login', { replaceUrl: true });
}

  // CUSTOMER MODAL
  openAddCustomerModal() {
    this.isAddCustomerOpen = true;
    document.body.style.overflow = 'hidden';
  }

  closeAddCustomerModal() {
    this.isAddCustomerOpen = false;
    document.body.style.overflow = 'auto';
    this.customerError = '';
    this.customerSuccess = '';
  }

  submitCustomer() {
    if (this.savingCustomer) return;

    // Clear previous messages
    this.customerError = '';
    this.customerSuccess = '';

    // Validate required fields
    if (!this.customer.customerName || !this.customer.customerName.trim()) {
      this.customerError = 'Customer name is required.';
      return;
    }
    if (!this.customer.dob) {
      this.customerError = 'Date of birth is required.';
      return;
    }
    if (!this.customer.gender || this.customer.gender === '') {
      this.customerError = 'Gender is required.';
      return;
    }
    if (!this.customer.contactNumber || !this.customer.contactNumber.trim()) {
      this.customerError = 'Contact number is required.';
      return;
    }
    if (!this.customer.email || !this.customer.email.trim()) {
      this.customerError = 'Email is required.';
      return;
    }
    if (!this.customer.country || !this.customer.country.trim()) {
      this.customerError = 'Country is required.';
      return;
    }
    if (!this.customer.state || this.customer.state === '') {
      this.customerError = 'State is required.';
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const trimmedEmail = this.customer.email.trim();
    if (!emailRegex.test(trimmedEmail)) {
      this.customerError = 'Please enter a valid email address.';
      return;
    }

    this.savingCustomer = true;

    // Prepare payload with trimmed values - ensure no empty strings are sent
    const payload = {
      customerName: this.customer.customerName.trim(),
      dob: this.customer.dob,
      gender: this.customer.gender,
      contactNumber: this.customer.contactNumber.trim(),
      email: trimmedEmail,
      country: this.customer.country.trim(),
      state: this.customer.state
    };

    console.log('Submitting customer data:', payload);

    this.apiService.addCustomer(payload).subscribe({
      next: () => {
        this.customerSuccess = 'Customer added successfully.';
        this.savingCustomer = false;
        // Reset form
        this.customer = {
          customerName: '',
          dob: '',
          gender: '',
          contactNumber: '',
          email: '',
          country: '',
          state: ''
        };
        // Close modal and refresh after a short delay
        setTimeout(() => {
          this.closeAddCustomerModal();
          this.loadCounts(); // Refresh counts after adding customer
        }, 1500);
      },
      error: (error) => {
        console.error('Error adding customer:', error);
        this.savingCustomer = false;

        // Extract error message from different possible error formats
        let errorMessage = 'Failed to add customer. Please check all fields and try again.';

        if (error.error) {
          if (error.error.message) {
            errorMessage = error.error.message;
          } else if (typeof error.error === 'string') {
            errorMessage = error.error;
          } else if (error.error.error) {
            errorMessage = error.error.error;
          } else if (Array.isArray(error.error) && error.error.length > 0) {
            errorMessage = error.error[0];
          }
        } else if (error.message) {
          errorMessage = error.message;
        }

        this.customerError = errorMessage;
      }
    });
  }



private updateNotificationCount() {
  this.notificationCount =
    (this.achievedTargets?.length || 0) +
    (this.todaysStopLosses?.length || 0);
}



  openAddRecommendationModal() {
    this.isAddRecommendationOpen = true;
    document.body.style.overflow = 'hidden';
  }

  closeAddRecommendationModal() {
    this.isAddRecommendationOpen = false;
    document.body.style.overflow = 'auto';
  }

  // Notifications
  
  /*
  toggleNotification() {
    this.isNotificationOpen = !this.isNotificationOpen;
    if (this.isNotificationOpen) {
      this.loadNotifications();
    }
  }

  */

  toggleNotification() {
  this.isNotificationOpen = !this.isNotificationOpen;

  if (this.isNotificationOpen) {
    this.loadNotifications();

    // ✅ Clear badge count once user opens notifications
    this.notificationCount = 0;
  }
}

  closeNotification() {
    this.isNotificationOpen = false;
    this.notificationCount = 0;
  }
  
  // 🔥 Main loader
loadNotifications() {
  this.loadAchievedTargets();
  this.loadTodaysStopLosses(); // keep as is
}
loadAchievedTargets() {
  this.apiService.getPortfolioAll().subscribe({
    next: (data) => {
      console.log('Portfolio API:', data);

      const achieved = data.filter(p =>
        (p.targetAmountAchieved || '').toLowerCase() === 'yes'
      );

      this.achievedTargets = achieved
        .sort((a, b) => {
          const d1 = new Date(a.purchaseDate).getTime();
          const d2 = new Date(b.purchaseDate).getTime();
          return d2 - d1;
        })
        .slice(0, 3)
        .map(p => ({
          stockName: p.ticker,
          target: p.targetPrice
        }));

      console.log('Achieved Targets:', this.achievedTargets);
      this.updateNotificationCount();
    },
    error: err => {
      console.error('Portfolio achieved error', err);
      this.achievedTargets = [];
      this.updateNotificationCount();
    }
  });
}

onLogoClick() {
  // Navigate first (optional)
  this.router.navigateByUrl('/recomndation').then(() => {
    // Full page reload
    window.location.reload();
  });
}




  // ✅ Latest 3 stop loss triggered today
 loadTodaysStopLosses() {
  const today = new Date().toISOString().split('T')[0];

  this.apiService.getStockManagerAll().subscribe({
    next: (data: StockManagerEntry[]) => {
      this.todaysStopLosses = data
        .filter(s =>
          s.stopLossHitFlag === true &&
          s.stopLossHitDate?.startsWith(today)
        )
        .sort((a, b) =>
          new Date(b.stopLossHitDate!).getTime() -
          new Date(a.stopLossHitDate!).getTime()
        )
        .slice(0, 3)
        .map(s => ({
          stockName: s.ticker,
          stopLoss: s.stopLoss
        }));

      this.updateNotificationCount(); // ✅
    },
    error: err => {
      console.error('StopLoss error', err);
      this.todaysStopLosses = [];
      this.updateNotificationCount();
    }
  });
}


  notificationCount = 0;

    // Randomize

  getRandomSubset(array: any[], min: number, max: number) {
    const shuffled = [...array].sort(() => 0.5 - Math.random());
    const count = Math.floor(Math.random() * (max - min + 1)) + min;
    return shuffled.slice(0, count);
  }
  loginSuccess(token: string) {
    this.authService.setToken(token);
    this.router.navigateByUrl('/', { replaceUrl: true });
  }
  
@HostListener('document:click', ['$event'])
onDocumentClick(event: MouseEvent) {
  const target = event.target as HTMLElement;

  // Close only if click is outside notification & bell
  if (
    this.isNotificationOpen &&
    !target.closest('.icon') &&
    !target.closest('.notification-dropdown')
  ) {
    this.closeNotification();
  }
}


  

  submitRecommendation() {
    console.log("Recommendation Submitted:", this.recommend);

    // Close modal
    this.closeAddRecommendationModal();

    // Reset form
    this.recommend = {
      stockName: '',
      ticker: '',
      companyName: '',
      date: '',
      targetPrice: null,
      marketPrice: null,
      periodicity: 'Short Term',
      targetDays: null,
      stopLoss: null
    };
  }
}