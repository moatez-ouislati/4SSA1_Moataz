import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EquipeService } from '../../services/equipe.service';
import { EntrepriseService } from '../../services/entreprise.service';
import { Equipe } from '../../models/equipe.model';
import { Entreprise } from '../../models/entreprise.model';
import { CrudPage } from '../../shared/crud-page';

@Component({
  selector: 'app-equipes',
  imports: [FormsModule],
  templateUrl: './equipes.html',
  styleUrl: './equipes.css',
})
export class EquipesComponent extends CrudPage<Equipe> {
  protected readonly service = inject(EquipeService);
  private entrepriseService = inject(EntrepriseService);
  protected readonly deleteMessage = 'Supprimer cette équipe ?';

  equipes = this.items;
  entreprises = signal<Entreprise[]>([]);
  selectedEntrepriseId = signal<number | null>(null);

  override ngOnInit() {
    super.ngOnInit();
    this.loadEntreprises();
  }

  loadEntreprises() {
    this.entrepriseService.getAll().subscribe((data) => this.entreprises.set(data));
  }

  protected emptyItem(): Equipe {
    return { nom: '', specialite: '' };
  }

  protected override onOpenAdd() {
    this.selectedEntrepriseId.set(null);
  }

  protected override onEdit(e: Equipe) {
    this.selectedEntrepriseId.set(e.entreprise?.id ?? null);
  }

  protected override buildPayload(e: Equipe): Equipe {
    const id = this.selectedEntrepriseId();
    return { ...e, entreprise: id ? { id } : undefined };
  }
}
