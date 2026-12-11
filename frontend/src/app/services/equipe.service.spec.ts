import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { EquipeService } from './equipe.service';

describe('EquipeService', () => {
  let service: EquipeService;
  let http: HttpTestingController;
  const base = 'http://localhost:8080/equipe';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(EquipeService);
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
    const body = { nom: 'Devs', specialite: 'Backend' };
    service.add(body).subscribe();
    const req = http.expectOne(`${base}/add`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(body);
    req.flush(body);
  });

  it('update() sends PUT /update with the body', () => {
    const body = { id: 1, ...{ nom: 'Devs', specialite: 'Backend' } };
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

  it('assignToEntreprise() sends PUT /assign-entreprise/{equipe}/{entreprise}', () => {
    service.assignToEntreprise(1, 2).subscribe();
    const req = http.expectOne(`${base}/assign-entreprise/1/2`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({});
    req.flush({});
  });
});
