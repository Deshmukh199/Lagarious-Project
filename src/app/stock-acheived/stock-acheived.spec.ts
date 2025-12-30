import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StockAcheived } from './stock-acheived';

describe('StockAcheived', () => {
  let component: StockAcheived;
  let fixture: ComponentFixture<StockAcheived>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StockAcheived]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StockAcheived);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
