package tn.esprit.backend.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.time.LocalDate;

@JsonIgnoreProperties(ignoreUnknown = true)
public record ProjetDetailleRequest(
        Long id,
        String description,
        String technologie,
        Double coutProvisoire,
        LocalDate dateDebut,
        ProjetRef projet) {

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record ProjetRef(Long id) {
    }
}