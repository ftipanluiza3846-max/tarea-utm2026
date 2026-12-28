import { TestBed } from '@angular/core/testing';
import { Rescates } from './rescates';

describe('Rescates', () => {
  let service: Rescates;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Rescates);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
