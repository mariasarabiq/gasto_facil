import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AhorroInicioPage } from './ahorro-inicio.page';

describe('AhorroInicioPage', () => {
  let component: AhorroInicioPage;
  let fixture: ComponentFixture<AhorroInicioPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(AhorroInicioPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
