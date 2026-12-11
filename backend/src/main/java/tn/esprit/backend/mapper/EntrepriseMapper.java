package tn.esprit.backend.mapper;

import org.mapstruct.Builder;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import tn.esprit.backend.dto.EntrepriseRequest;
import tn.esprit.backend.entity.Entreprise;

@Mapper(componentModel = "spring", builder = @Builder(disableBuilder = true))
public interface EntrepriseMapper {

    @Mapping(target = "equipes", ignore = true)
    Entreprise toEntity(EntrepriseRequest request);
}