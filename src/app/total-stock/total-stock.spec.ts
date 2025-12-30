import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TotalStock } from './total-stock';

describe('TotalStock', () => {
  let component: TotalStock;
  let fixture: ComponentFixture<TotalStock>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TotalStock]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TotalStock);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
