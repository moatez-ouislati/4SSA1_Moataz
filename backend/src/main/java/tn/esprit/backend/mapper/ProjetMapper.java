package tn.esprit.backend.mapper;

import org.mapstruct.Builder;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import tn.esprit.backend.dto.ProjetRequest;
import tn.esprit.backend.entity.Projet;

@Mapper(componentModel = "spring", builder = @Builder(disableBuilder = true))
public interface ProjetMapper {

    @Mapping(target = "equipes", ignore = true)
    @Mapping(target = "projetsDetailles", ignore = true)
    Projet toEntity(ProjetRequest request);
}