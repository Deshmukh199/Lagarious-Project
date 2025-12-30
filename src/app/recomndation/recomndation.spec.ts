import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Recomndation } from './recomndation';

describe('Recomndation', () => {
  let component: Recomndation;
  let fixture: ComponentFixture<Recomndation>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Recomndation]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Recomndation);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
