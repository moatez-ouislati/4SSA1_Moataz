package tn.esprit.backend.mapper;

import org.mapstruct.Builder;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import tn.esprit.backend.dto.EquipeRequest;
import tn.esprit.backend.entity.Entreprise;
import tn.esprit.backend.entity.Equipe;

@Mapper(componentModel = "spring", builder = @Builder(disableBuilder = true))
public interface EquipeMapper {

    @Mapping(target = "projets", ignore = true)
    Equipe toEntity(EquipeRequest request);

    // Used automatically for the nested "entreprise": { "id": ... } reference
    @Mapping(target = "nom", ignore = true)
    @Mapping(target = "adresse", ignore = true)
    @Mapping(target = "equipes", ignore = true)
    Entreprise toEntreprise(EquipeRequest.EntrepriseRef ref);
}