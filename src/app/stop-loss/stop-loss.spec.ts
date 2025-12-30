import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StopLoss } from './stop-loss';

describe('StopLoss', () => {
  let component: StopLoss;
  let fixture: ComponentFixture<StopLoss>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StopLoss]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StopLoss);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
