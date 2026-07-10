import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AhorroResumenPage } from './ahorro-resumen.page';

describe('AhorroResumenPage', () => {
  let component: AhorroResumenPage;
  let fixture: ComponentFixture<AhorroResumenPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(AhorroResumenPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
