import { TestBed } from '@angular/core/testing';

import { DesignerExamplesService } from './designer-examples.service';

describe('DesignerExamplesService', () => {
  let service: DesignerExamplesService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DesignerExamplesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
