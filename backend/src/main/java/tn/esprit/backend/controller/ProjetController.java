package tn.esprit.backend.controller;

import lombok.AllArgsConstructor;
import org.springframework.web.bind.annotation.*;
import tn.esprit.backend.dto.ProjetRequest;
import tn.esprit.backend.entity.Projet;
import tn.esprit.backend.mapper.ProjetMapper;
import tn.esprit.backend.service.IProjetService;

import java.util.List;

@RestController
@RequestMapping("/projet")
@AllArgsConstructor
public class ProjetController {

    IProjetService projetService;
    ProjetMapper projetMapper;

    @PostMapping("/add")
    public Projet addProjet(@RequestBody ProjetRequest request) {
        return projetService.addProjet(projetMapper.toEntity(request));
    }

    @PutMapping("/update")
    public Projet updateProjet(@RequestBody ProjetRequest request) {
        return projetService.updateProjet(projetMapper.toEntity(request));
    }

    @DeleteMapping("/delete/{id}")
    public void deleteProjet(@PathVariable Long id) {
        projetService.deleteProjet(id);
    }

    @GetMapping("/get/{id}")
    public Projet getProjetById(@PathVariable Long id) {
        return projetService.getProjetById(id);
    }

    @GetMapping("/all")
    public List<Projet> getAllProjets() {
        return projetService.getAllProjets();
    }
}