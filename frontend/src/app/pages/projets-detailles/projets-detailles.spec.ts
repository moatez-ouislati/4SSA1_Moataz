import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ProjetsDetaillesComponent } from './projets-detailles';
import { ProjetDetailleService } from '../../services/projet-detaille.service';
import { ProjetService } from '../../services/projet.service';

describe('ProjetsDetaillesComponent', () => {
  const withProjet = {
    id: 1,
    description: 'd',
    technologie: 'Angular',
    coutProvisoire: 1500,
    dateDebut: '2026-01-01',
    projet: { id: 9 },
  };
  const withoutProjet = {
    id: 2,
    description: 'x',
    technologie: 'Java',
    coutProvisoire: 10,
    dateDebut: '2026-02-01',
  };
  const projets = [{ id: 9, sujet: 'Portail RH' }];

  let service: {
    getAll: ReturnType<typeof vi.fn>;
    add: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };
  let component: ProjetsDetaillesComponent;

  beforeEach(async () => {
    service = {
      getAll: vi.fn(() => of([withProjet, withoutProjet])),
      add: vi.fn(() => of(withProjet)),
      update: vi.fn(() => of(withProjet)),
      delete: vi.fn(() => of(undefined)),
    };
    await TestBed.configureTestingModule({
      imports: [ProjetsDetaillesComponent],
      providers: [
        { provide: ProjetDetailleService, useValue: service },
        { provide: ProjetService, useValue: { getAll: vi.fn(() => of(projets)) } },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(ProjetsDetaillesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => vi.restoreAllMocks());

  it('loads projets detailles and projets on init', () => {
    expect(component.projetsDetailles().length).toBe(2);
    expect(component.projets()).toEqual(projets);
  });

  it('openAdd() opens an empty form in add mode', () => {
    component.openAdd();
    expect(component.showForm()).toBe(true);
    expect(component.editMode()).toBe(false);
    expect(component.selectedProjetId()).toBeNull();
  });

  it('edit() keeps the projet, or null when there is none', () => {
    component.edit(withProjet);
    expect(component.selectedProjetId()).toBe(9);
    component.edit(withoutProjet);
    expect(component.selectedProjetId()).toBeNull();
    expect(component.editMode()).toBe(true);
  });

  it('update() accepts text and numeric values', () => {
    component.update('description', 'new');
    component.update('coutProvisoire', 42);
    expect(component.current().description).toBe('new');
    expect(component.current().coutProvisoire).toBe(42);
  });

  it('save() adds with and without the selected projet', () => {
    component.openAdd();
    component.selectedProjetId.set(9);
    component.save();
    expect(service.add).toHaveBeenCalledWith(expect.objectContaining({ projet: { id: 9 } }));

    component.openAdd();
    component.save();
    expect(service.add).toHaveBeenLastCalledWith(expect.objectContaining({ projet: undefined }));
    expect(component.showForm()).toBe(false);
  });

  it('save() updates in edit mode', () => {
    component.edit(withProjet);
    component.save();
    expect(service.update).toHaveBeenCalled();
    expect(service.add).not.toHaveBeenCalled();
  });

  it('delete() deletes only when confirmed', () => {
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);
    component.delete(1);
    expect(service.delete).toHaveBeenCalledWith(1);

    confirmSpy.mockReturnValue(false);
    service.delete.mockClear();
    component.delete(1);
    expect(service.delete).not.toHaveBeenCalled();
  });

  it('cancel() hides the form', () => {
    component.openAdd();
    component.cancel();
    expect(component.showForm()).toBe(false);
  });
});
