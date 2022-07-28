import { TestBed } from '@angular/core/testing';

import { SpektrumService } from './spektrum.service';

describe('SpektrumService', () => {
  let service: SpektrumService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SpektrumService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
