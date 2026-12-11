package tn.esprit.backend.mapper;

import org.mapstruct.Builder;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import tn.esprit.backend.dto.ProjetDetailleRequest;
import tn.esprit.backend.entity.Projet;
import tn.esprit.backend.entity.ProjetDetaille;

@Mapper(componentModel = "spring", builder = @Builder(disableBuilder = true))
public interface ProjetDetailleMapper {

    ProjetDetaille toEntity(ProjetDetailleRequest request);

    // Used automatically for the nested "projet": { "id": ... } reference
    @Mapping(target = "sujet", ignore = true)
    @Mapping(target = "equipes", ignore = true)
    @Mapping(target = "projetsDetailles", ignore = true)
    Projet toProjet(ProjetDetailleRequest.ProjetRef ref);
}