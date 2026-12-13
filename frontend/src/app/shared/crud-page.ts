import { Directive, OnInit, signal } from '@angular/core';
import { Observable } from 'rxjs';

/** Minimal contract shared by the four HTTP services (getAll / add / update / delete). */
export interface CrudService<T> {
  getAll(): Observable<T[]>;
  add(item: T): Observable<T>;
  update(item: T): Observable<T>;
  delete(id: number): Observable<void>;
}

/**
 * Common list + form behaviour of every CRUD page.
 * A page only provides its service, its empty item and its delete message,
 * and can customise the form with the optional hooks below.
 */
@Directive()
export abstract class CrudPage<T extends { id?: number }> implements OnInit {
  protected abstract readonly service: CrudService<T>;
  protected abstract readonly deleteMessage: string;
  protected abstract emptyItem(): T;

  readonly items = signal<T[]>([]);
  showForm = signal(false);
  editMode = signal(false);
  current = signal<T>(this.emptyItem());

  ngOnInit() {
    this.load();
  }

  load() {
    this.service.getAll().subscribe((data) => this.items.set(data));
  }

  openAdd() {
    this.current.set(this.emptyItem());
    this.onOpenAdd();
    this.editMode.set(false);
    this.showForm.set(true);
  }

  edit(item: T) {
    this.current.set({ ...item });
    this.onEdit(item);
    this.editMode.set(true);
    this.showForm.set(true);
  }

  save() {
    const payload = this.buildPayload(this.current());
    const obs = this.editMode() ? this.service.update(payload) : this.service.add(payload);
    obs.subscribe(() => {
      this.load();
      this.cancel();
    });
  }

  delete(id: number) {
    if (confirm(this.deleteMessage)) this.service.delete(id).subscribe(() => this.load());
  }

  cancel() {
    this.showForm.set(false);
  }

  update(field: keyof T, value: string | number) {
    this.current.update((c) => ({ ...c, [field]: value }));
  }

  // Optional hooks, overridden by pages that have a relation to another entity
  protected onOpenAdd(): void {
    /* nothing by default */
  }
  protected onEdit(_item: T): void {
    /* nothing by default */
  }
  protected buildPayload(item: T): T {
    return item;
  }
}
