import { Routes } from '@angular/router';
import { Header } from "./header/header";
import { AllClientData } from './all-client-data/all-client-data';
import { CustomerData } from './customer-data/customer-data';
import { CustomerPortfolio } from './customer-portfolio/customer-portfolio';
import { StocksinHold } from './stocksin-hold/stocksin-hold';
import { StopLoss } from './stop-loss/stop-loss';
import { TotalStock } from './total-stock/total-stock';
import { Recomndation } from './recomndation/recomndation';
import { Login } from './login/login';
import { StockAcheived } from './stock-acheived/stock-acheived';
import { authGuard } from './auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    component: Login
  },
  {
    path: '',
    component: Header,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'recomndation', pathMatch: 'full' }, // default to recommendation page
      { path: 'all-data', component: AllClientData },
      { path: 'cutomerdata', component: CustomerData },
      { path: 'customer-portfolio/:customerId', component: CustomerPortfolio },
      { path: 'hold-stock', component: StocksinHold },
      { path: 'stop-loss', component: StopLoss },
      { path: 'total-stock', component: TotalStock },
      { path: 'recomndation', component: Recomndation },
      { path: 'stock-acheived', component: StockAcheived }
    ]
  },
   { path: '**', redirectTo: 'login' }
];
