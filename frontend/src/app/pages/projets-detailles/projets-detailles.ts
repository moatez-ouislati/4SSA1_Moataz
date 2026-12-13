import { Component, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProjetDetailleService } from '../../services/projet-detaille.service';
import { ProjetService } from '../../services/projet.service';
import { ProjetDetaille } from '../../models/projet-detaille.model';
import { Projet } from '../../models/projet.model';
import { CrudPage } from '../../shared/crud-page';

@Component({
  selector: 'app-projets-detailles',
  imports: [FormsModule, DecimalPipe],
  templateUrl: './projets-detailles.html',
  styleUrl: './projets-detailles.css',
})
export class ProjetsDetaillesComponent extends CrudPage<ProjetDetaille> {
  protected readonly service = inject(ProjetDetailleService);
  private projetService = inject(ProjetService);
  protected readonly deleteMessage = 'Supprimer ce projet détaillé ?';

  projetsDetailles = this.items;
  projets = signal<Projet[]>([]);
  selectedProjetId = signal<number | null>(null);

  override ngOnInit() {
    super.ngOnInit();
    this.loadProjets();
  }

  loadProjets() {
    this.projetService.getAll().subscribe((data) => this.projets.set(data));
  }

  protected emptyItem(): ProjetDetaille {
    return { description: '', technologie: '', coutProvisoire: 0, dateDebut: '' };
  }

  protected override onOpenAdd() {
    this.selectedProjetId.set(null);
  }

  protected override onEdit(pd: ProjetDetaille) {
    this.selectedProjetId.set(pd.projet?.id ?? null);
  }

  protected override buildPayload(pd: ProjetDetaille): ProjetDetaille {
    const id = this.selectedProjetId();
    return { ...pd, projet: id ? { id } : undefined };
  }
}
