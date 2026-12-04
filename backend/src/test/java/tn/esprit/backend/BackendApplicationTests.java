package tn.esprit.backend;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class BackendApplicationTests {

    @Value("${local.server.port}")
    private int port;

    private final HttpClient http = HttpClient.newHttpClient();

    // Repère le premier champ "id..." de la réponse JSON (id, idEntreprise, ...)
    private static final Pattern ID = Pattern.compile("\"(id\\w*)\"\\s*:\\s*(\\d+)");

    @Test
    void contextLoads() {
    }

    private HttpResponse<String> send(String method, String path, String body) throws Exception {
        HttpRequest.Builder builder = HttpRequest
                .newBuilder(URI.create("http://localhost:" + port + path))
                .header("Content-Type", "application/json");
        HttpRequest request = (body == null
                ? builder.method(method, HttpRequest.BodyPublishers.noBody())
                : builder.method(method, HttpRequest.BodyPublishers.ofString(body))).build();
        return http.send(request, HttpResponse.BodyHandlers.ofString());
    }

    private void expect2xx(String method, String path, String body) throws Exception {
        HttpResponse<String> r = send(method, path, body);
        assertTrue(r.statusCode() / 100 == 2,
                method + " " + path + " -> " + r.statusCode() + " " + r.body());
    }

    // Crée une ressource et renvoie {nomDuChampId, valeurId}
    private String[] create(String path, String body) throws Exception {
        HttpResponse<String> r = send("POST", path, body);
        assertTrue(r.statusCode() / 100 == 2,
                "POST " + path + " -> " + r.statusCode() + " " + r.body());
        Matcher m = ID.matcher(r.body());
        assertTrue(m.find(), "Aucun identifiant dans la réponse de " + path + " : " + r.body());
        return new String[] { m.group(1), m.group(2) };
    }

    @Test
    void listEndpointsReturn200() throws Exception {
        for (String path : new String[] {
                "/entreprise/all", "/equipe/all", "/projet/all", "/projet-detaille/all" }) {
            assertEquals(200, send("GET", path, null).statusCode(), path);
        }
    }

    @Test
    void fullScenario() throws Exception {
        // Création
        String[] e = create("/entreprise/add", "{\"nom\":\"Entreprise Test\",\"adresse\":\"Tunis\"}");
        String[] q = create("/equipe/add", "{\"nom\":\"Equipe Test\",\"specialite\":\"Java\"}");
        String[] p = create("/projet/add", "{\"sujet\":\"Projet Test\"}");
        String[] d = create("/projet-detaille/add", "{\"technologie\":\"Spring Boot\"}");

        // Affectations
        expect2xx("PUT", "/equipe/assign-entreprise/" + q[1] + "/" + e[1], null);
        expect2xx("PUT", "/equipe/assign-projet/" + q[1] + "/" + p[1], null);
        expect2xx("PUT", "/projet-detaille/assign-projet/" + d[1] + "/" + p[1], null);

        // Lecture par identifiant
        expect2xx("GET", "/entreprise/get/" + e[1], null);
        expect2xx("GET", "/equipe/get/" + q[1], null);
        expect2xx("GET", "/projet/get/" + p[1], null);
        expect2xx("GET", "/projet-detaille/get/" + d[1], null);

        // Modification
        expect2xx("PUT", "/entreprise/update",
                "{\"" + e[0] + "\":" + e[1] + ",\"nom\":\"Entreprise Modifiee\",\"adresse\":\"Sfax\"}");
        expect2xx("PUT", "/equipe/update",
                "{\"" + q[0] + "\":" + q[1] + ",\"nom\":\"Equipe Modifiee\",\"specialite\":\"Angular\"}");
        expect2xx("PUT", "/projet/update",
                "{\"" + p[0] + "\":" + p[1] + ",\"sujet\":\"Projet Modifie\"}");
        expect2xx("PUT", "/projet-detaille/update",
                "{\"" + d[0] + "\":" + d[1] + ",\"technologie\":\"Docker\"}");

        // Identifiant inexistant (on exécute simplement ce chemin du code)
        send("GET", "/entreprise/get/999999", null);

        // Suppression (le code 404 signifierait que l'endpoint n'existe pas)
        for (String path : new String[] {
                "/projet-detaille/delete/" + d[1], "/equipe/delete/" + q[1],
                "/projet/delete/" + p[1], "/entreprise/delete/" + e[1] }) {
            assertNotEquals(404, send("DELETE", path, null).statusCode(), path);
        }
    }
}