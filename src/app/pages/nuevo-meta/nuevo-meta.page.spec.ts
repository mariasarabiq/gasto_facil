import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NuevoMetaPage } from './nuevo-meta.page';

describe('NuevoMetaPage', () => {
  let component: NuevoMetaPage;
  let fixture: ComponentFixture<NuevoMetaPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(NuevoMetaPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
