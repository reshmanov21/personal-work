import { TestBed } from '@angular/core/testing';

import { CodeframesService } from './codeframes.service';

describe('CodeframesService', () => {
  let service: CodeframesService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CodeframesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
