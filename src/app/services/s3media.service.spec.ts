import { TestBed } from '@angular/core/testing';

import { S3mediaService } from './s3media.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('S3mediaService', () => {
  let service: S3mediaService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: 'BASE_URL', useValue: 'test123' }],
      imports: [HttpClientTestingModule],
    });
    service = TestBed.inject(S3mediaService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
