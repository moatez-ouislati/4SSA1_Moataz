import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ProjetsComponent } from './projets';
import { ProjetService } from '../../services/projet.service';

describe('ProjetsComponent', () => {
  const item = { id: 1, sujet: 'Portail RH' };
  let service: {
    getAll: ReturnType<typeof vi.fn>;
    add: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };
  let component: ProjetsComponent;

  beforeEach(async () => {
    service = {
      getAll: vi.fn(() => of([item])),
      add: vi.fn(() => of(item)),
      update: vi.fn(() => of(item)),
      delete: vi.fn(() => of(undefined)),
    };
    await TestBed.configureTestingModule({
      imports: [ProjetsComponent],
      providers: [{ provide: ProjetService, useValue: service }],
    }).compileComponents();

    const fixture = TestBed.createComponent(ProjetsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => vi.restoreAllMocks());

  it('loads the list on init', () => {
    expect(service.getAll).toHaveBeenCalled();
    expect(component.projets()).toEqual([item]);
  });

  it('openAdd() opens an empty form in add mode', () => {
    component.openAdd();
    expect(component.showForm()).toBe(true);
    expect(component.editMode()).toBe(false);
  });

  it('edit() opens the form in edit mode with a copy of the item', () => {
    component.edit(item);
    expect(component.showForm()).toBe(true);
    expect(component.editMode()).toBe(true);
    expect(component.current()).toEqual(item);
  });

  it('update() changes one field of the current item', () => {
    component.update('sujet', 'new value');
    expect(component.current().sujet).toBe('new value');
  });

  it('save() calls add() in add mode, reloads and closes the form', () => {
    component.openAdd();
    component.save();
    expect(service.add).toHaveBeenCalled();
    expect(service.update).not.toHaveBeenCalled();
    expect(service.getAll).toHaveBeenCalledTimes(2);
    expect(component.showForm()).toBe(false);
  });

  it('save() calls update() in edit mode', () => {
    component.edit(item);
    component.save();
    expect(service.update).toHaveBeenCalledWith(item);
    expect(service.add).not.toHaveBeenCalled();
  });

  it('delete() deletes when the user confirms', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    component.delete(1);
    expect(service.delete).toHaveBeenCalledWith(1);
    expect(service.getAll).toHaveBeenCalledTimes(2);
  });

  it('delete() does nothing when the user cancels', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    component.delete(1);
    expect(service.delete).not.toHaveBeenCalled();
  });

  it('cancel() hides the form', () => {
    component.openAdd();
    component.cancel();
    expect(component.showForm()).toBe(false);
  });
});
