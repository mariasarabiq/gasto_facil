import { TestBed } from '@angular/core/testing';

import { CategoríaService } from './categoría.service';

describe('CategoríaService', () => {
  let service: CategoríaService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CategoríaService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
