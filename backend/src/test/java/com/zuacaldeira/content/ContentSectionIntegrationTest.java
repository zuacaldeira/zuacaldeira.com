package com.zuacaldeira.content;

import static org.assertj.core.api.Assertions.assertThat;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.Map;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.mysql.MySQLContainer;

import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

/** The generic sections of `content_section` (D11 in docs/examples/software.md). */
@Testcontainers
@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class ContentSectionIntegrationTest {

    @Container
    @ServiceConnection
    static final MySQLContainer MYSQL = new MySQLContainer("mysql:8.4");

    private static final String DE_HEAD = """
            {"eyebrow": "Ausgewählte Arbeiten", "heading": "Software", "intro": "Software, die ich gebaut habe, \
            und wie ich sie an ihr Protokoll binde: zuerst aufgeschrieben, geprüft, dann testgetrieben gebaut."}""";

    @LocalServerPort
    int port;

    @Autowired
    JdbcClient jdbc;

    @BeforeEach
    void startWithNoRows() {
        jdbc.sql("DELETE FROM content_section").update();
    }

    @Test
    @DisplayName("SW-HEAD-04 answers the stored German head of the Software page as it is")
    void answersTheStoredSection() throws Exception {
        store("software", "head", "de", DE_HEAD);

        HttpResponse<String> response = get("/api/content/software/head?lang=de");

        assertThat(response.statusCode()).isEqualTo(200);
        assertThat(json(response.body())).isEqualTo(json(DE_HEAD));
    }

    @Test
    @DisplayName("SW-HEAD-P-03 answers 404 for a language the site does not have, even with a stray row for it")
    void refusesAnUnsupportedLanguageEvenWithAStrayRow() throws Exception {
        store("software", "head", "fr", DE_HEAD);

        assertMissing(get("/api/content/software/head?lang=fr"));
    }

    @Test
    @DisplayName("SW-HEAD-P-03 answers 404 for a section of the Software page that is not stored")
    void treatsAnUnknownSectionAsMissing() throws Exception {
        store("software", "head", "en", DE_HEAD);

        assertMissing(get("/api/content/software/nope?lang=en"));
    }

    private static final String DE_WRITING_HEAD = """
            {"eyebrow": "Veröffentlichungen", "heading": "Texte", "intro": "Paper über Session-Typen und über \
            Werkzeuge, die Code gegen seine Spezifikation prüfen, die neuesten zuerst. Jeder Eintrag führt dorthin, \
            wo der Text liegt."}""";

    @Test
    @DisplayName("WR-HEAD-04 answers the stored German head of the Publications page as it is")
    void answersTheStoredWritingHead() throws Exception {
        store("publications", "head", "de", DE_WRITING_HEAD);

        HttpResponse<String> response = get("/api/content/publications/head?lang=de");

        assertThat(response.statusCode()).isEqualTo(200);
        assertThat(json(response.body())).isEqualTo(json(DE_WRITING_HEAD));
    }

    @Test
    @DisplayName("WR-HEAD-P-02 answers 404 for the Publications head in a language the site does not have, even with a stray row")
    void refusesTheWritingHeadInAnUnsupportedLanguage() throws Exception {
        store("publications", "head", "fr", DE_WRITING_HEAD);

        assertMissing(get("/api/content/publications/head?lang=fr"));
    }

    @Test
    @DisplayName("WR-HEAD-P-02 answers 404 for a section of the Publications page that is not stored")
    void treatsAnUnknownWritingSectionAsMissing() throws Exception {
        store("publications", "head", "en", DE_WRITING_HEAD);

        assertMissing(get("/api/content/publications/nope?lang=en"));
    }

    private static final String DE_RESEARCH_HEAD = """
            {"eyebrow": "Ein Paper · ICE 2026", "heading": "Forschung", "intro": "Der Zustandsraum jedes \
            wohlgeformten Session-Typs bildet einen Verband. Diese Seite stellt das Paper vor, das es beweist: was \
            es zeigt, wie es geprüft wurde und das Werkzeug dahinter."}""";

    @Test
    @DisplayName("RS-HEAD-04 answers the stored German head of the Research page as it is")
    void answersTheStoredResearchHead() throws Exception {
        store("research", "head", "de", DE_RESEARCH_HEAD);
        store("research", "head", "en", DE_WRITING_HEAD);

        HttpResponse<String> response = get("/api/content/research/head?lang=de");

        assertThat(response.statusCode()).isEqualTo(200);
        assertThat(json(response.body())).isEqualTo(json(DE_RESEARCH_HEAD));
    }

    private static final String DE_ABOUT_HEAD = """
            {"eyebrow": "Piri → Estremoz → Lissabon → Berlin", "heading": "Über mich", "intro": "Mein \
            Lebenslauf als Geschichte: vier Orte, was ich an jedem gelernt und getan habe, und warum ich \
            weitergezogen bin."}""";

    @Test
    @DisplayName("ABOUT-10 answers the stored German head of the About page as it is")
    void answersTheStoredAboutHead() throws Exception {
        store("about", "head", "de", DE_ABOUT_HEAD);
        store("about", "head", "en", DE_RESEARCH_HEAD);

        HttpResponse<String> response = get("/api/content/about/head?lang=de");

        assertThat(response.statusCode()).isEqualTo(200);
        assertThat(json(response.body())).isEqualTo(json(DE_ABOUT_HEAD));
    }

    private static String researchPaper(String kind, String abstractLabel) {
        return """
                {"kind": "%s", "note": "Versão final · a publicar na EPTCS", "inEnglish": "Em inglês",
                 "abstractLabel": "%s", "author": "Alexandre Zua Caldeira",
                 "venue": "ICE 2026 · International Workshop on Interaction and Concurrency Experience",
                 "abstract": "We prove that the state space of every well-formed session type … forms a bounded lattice."}\
                """.formatted(kind, abstractLabel);
    }

    @Test
    @DisplayName("RS-PAPER-06 answers the stored Portuguese card of the Research page as it is")
    void answersTheStoredResearchPaper() throws Exception {
        String ptPaper = researchPaper("Artigo de workshop", "Resumo");
        store("research", "paper", "pt", ptPaper);
        store("research", "paper", "en", researchPaper("Workshop paper", "Abstract"));

        HttpResponse<String> response = get("/api/content/research/paper?lang=pt");

        assertThat(response.statusCode()).isEqualTo(200);
        assertThat(json(response.body())).isEqualTo(json(ptPaper));
    }

    /** D11's shape, one text: nested objects, an array, a number and booleans, stored as they are. */
    private static String writingTexts(String read, String kind) {
        return """
                {"inEnglish": "Em inglês", "read": "%s", "newTab": "abre num novo separador",
                 "kinds": {"workshop": "%s", "conference": "Artigo de conferência", "report": "Relatório técnico"},
                 "items": [{"id": "ice2026", "year": 2026, "kind": "workshop",
                            "title": "Session Type State Spaces Form Lattices",
                            "authors": [{"name": "Alexandre Zua Caldeira", "self": true}],
                            "venue": "ICE 2026 · International Workshop on Interaction and Concurrency Experience",
                            "note": "Versão final · a publicar na EPTCS",
                            "href": "/assets/pdfs/SessionTypeStateSpacesFormLattices-CameraReady.pdf",
                            "external": false}]}""".formatted(read, kind);
    }

    @Test
    @DisplayName("WR-LIST-12 answers the stored Portuguese list of the Publications page as it is")
    void answersTheStoredWritingTexts() throws Exception {
        String ptTexts = writingTexts("Ler (PDF)", "Artigo de workshop");
        store("publications", "texts", "pt", ptTexts);
        store("publications", "texts", "en", writingTexts("Read (PDF)", "Workshop paper"));

        HttpResponse<String> response = get("/api/content/publications/texts?lang=pt");

        assertThat(response.statusCode()).isEqualTo(200);
        assertThat(json(response.body())).isEqualTo(json(ptTexts));
    }

    private static void assertMissing(HttpResponse<String> response) {
        assertThat(response.statusCode()).isEqualTo(404);
        assertThat(response.body()).isEmpty();
    }

    private static Map<String, Object> json(String body) {
        return JsonMapper.builder().build().readValue(body, new TypeReference<Map<String, Object>>() {});
    }

    private void store(String page, String section, String lang, String body) {
        jdbc.sql("INSERT INTO content_section (page, section, lang, body) VALUES (:page, :section, :lang, :body)")
                .param("page", page)
                .param("section", section)
                .param("lang", lang)
                .param("body", body)
                .update();
    }

    private HttpResponse<String> get(String path) throws Exception {
        HttpRequest request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + path)).build();
        try (HttpClient client = HttpClient.newHttpClient()) {
            return client.send(request, HttpResponse.BodyHandlers.ofString());
        }
    }
}
