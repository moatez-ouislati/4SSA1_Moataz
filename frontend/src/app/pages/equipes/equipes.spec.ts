import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { EquipesComponent } from './equipes';
import { EquipeService } from '../../services/equipe.service';
import { EntrepriseService } from '../../services/entreprise.service';

describe('EquipesComponent', () => {
  const withEntreprise = {
    id: 1,
    nom: 'Devs',
    specialite: 'Backend',
    entreprise: { id: 5, nom: 'Acme' },
  };
  const withoutEntreprise = { id: 2, nom: 'Ops', specialite: 'DevOps' };
  const entreprises = [{ id: 5, nom: 'Acme', adresse: 'Tunis' }];

  let service: {
    getAll: ReturnType<typeof vi.fn>;
    add: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };
  let component: EquipesComponent;

  beforeEach(async () => {
    service = {
      getAll: vi.fn(() => of([withEntreprise, withoutEntreprise])),
      add: vi.fn(() => of(withEntreprise)),
      update: vi.fn(() => of(withEntreprise)),
      delete: vi.fn(() => of(undefined)),
    };
    await TestBed.configureTestingModule({
      imports: [EquipesComponent],
      providers: [
        { provide: EquipeService, useValue: service },
        { provide: EntrepriseService, useValue: { getAll: vi.fn(() => of(entreprises)) } },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(EquipesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => vi.restoreAllMocks());

  it('loads equipes and entreprises on init', () => {
    expect(component.equipes().length).toBe(2);
    expect(component.entreprises()).toEqual(entreprises);
  });

  it('openAdd() opens an empty form in add mode', () => {
    component.openAdd();
    expect(component.showForm()).toBe(true);
    expect(component.editMode()).toBe(false);
    expect(component.selectedEntrepriseId()).toBeNull();
  });

  it('edit() keeps the entreprise of the equipe', () => {
    component.edit(withEntreprise);
    expect(component.editMode()).toBe(true);
    expect(component.selectedEntrepriseId()).toBe(5);
  });

  it('edit() handles an equipe without entreprise', () => {
    component.edit(withoutEntreprise);
    expect(component.selectedEntrepriseId()).toBeNull();
  });

  it('update() changes one field', () => {
    component.update('nom', 'New name');
    expect(component.current().nom).toBe('New name');
  });

  it('save() adds with the selected entreprise', () => {
    component.openAdd();
    component.selectedEntrepriseId.set(5);
    component.save();
    expect(service.add).toHaveBeenCalledWith(expect.objectContaining({ entreprise: { id: 5 } }));
    expect(component.showForm()).toBe(false);
  });

  it('save() adds without entreprise when none is selected', () => {
    component.openAdd();
    component.save();
    expect(service.add).toHaveBeenCalledWith(expect.objectContaining({ entreprise: undefined }));
  });

  it('save() updates in edit mode', () => {
    component.edit(withEntreprise);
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
