import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NuevoAhorroPage } from './nuevo-ahorro.page';

describe('NuevoAhorroPage', () => {
  let component: NuevoAhorroPage;
  let fixture: ComponentFixture<NuevoAhorroPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(NuevoAhorroPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
