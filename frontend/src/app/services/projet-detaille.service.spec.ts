import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { ProjetDetailleService } from './projet-detaille.service';

describe('ProjetDetailleService', () => {
  let service: ProjetDetailleService;
  let http: HttpTestingController;
  const base = 'http://localhost:8080/projet-detaille';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ProjetDetailleService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('getAll() sends GET /all', () => {
    service.getAll().subscribe();
    const req = http.expectOne(`${base}/all`);
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('getById() sends GET /get/{id}', () => {
    service.getById(7).subscribe();
    const req = http.expectOne(`${base}/get/7`);
    expect(req.request.method).toBe('GET');
    req.flush({});
  });

  it('add() sends POST /add with the body', () => {
    const body = {
      description: 'd',
      technologie: 'Angular',
      coutProvisoire: 100,
      dateDebut: '2026-01-01',
    };
    service.add(body).subscribe();
    const req = http.expectOne(`${base}/add`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(body);
    req.flush(body);
  });

  it('update() sends PUT /update with the body', () => {
    const body = {
      id: 1,
      ...{ description: 'd', technologie: 'Angular', coutProvisoire: 100, dateDebut: '2026-01-01' },
    };
    service.update(body).subscribe();
    const req = http.expectOne(`${base}/update`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(body);
    req.flush(body);
  });

  it('delete() sends DELETE /delete/{id}', () => {
    service.delete(3).subscribe();
    const req = http.expectOne(`${base}/delete/3`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });

  it('assignToProjet() sends PUT /assign-projet/{pd}/{projet}', () => {
    service.assignToProjet(1, 2).subscribe();
    const req = http.expectOne(`${base}/assign-projet/1/2`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({});
    req.flush({});
  });
});
