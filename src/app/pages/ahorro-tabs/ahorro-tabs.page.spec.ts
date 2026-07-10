import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AhorroTabsPage } from './ahorro-tabs.page';

describe('AhorroTabsPage', () => {
  let component: AhorroTabsPage;
  let fixture: ComponentFixture<AhorroTabsPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(AhorroTabsPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
