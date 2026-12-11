package tn.esprit.backend.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties(ignoreUnknown = true)
public record EquipeRequest(Long id, String nom, String specialite, EntrepriseRef entreprise) {

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record EntrepriseRef(Long id) {
    }
}