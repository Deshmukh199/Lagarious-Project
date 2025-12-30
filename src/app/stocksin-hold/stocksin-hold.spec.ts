import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StocksinHold } from './stocksin-hold';

describe('StocksinHold', () => {
  let component: StocksinHold;
  let fixture: ComponentFixture<StocksinHold>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StocksinHold]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StocksinHold);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
