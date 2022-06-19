import { TestBed } from '@angular/core/testing';

import { CodeframeValidatorService } from './codeframe-validator.service';

describe('CodeframeValidatorService', () => {
  let service: CodeframeValidatorService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CodeframeValidatorService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
