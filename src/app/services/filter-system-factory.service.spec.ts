import { TestBed } from '@angular/core/testing';

import { FilterSystemFactoryService } from './filter-system-factory.service';

describe('FilterSystemFactoryService', () => {
  let service: FilterSystemFactoryService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(FilterSystemFactoryService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
