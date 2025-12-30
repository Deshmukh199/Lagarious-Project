import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AllClientData } from './all-client-data';

describe('AllClientData', () => {
  let component: AllClientData;
  let fixture: ComponentFixture<AllClientData>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AllClientData]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AllClientData);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
