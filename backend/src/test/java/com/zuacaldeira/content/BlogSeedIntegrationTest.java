package com.zuacaldeira.content;

import static org.assertj.core.api.Assertions.assertThat;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.List;
import java.util.Map;
import java.util.stream.Stream;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.test.context.ActiveProfiles;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.mysql.MySQLContainer;

import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

/** The Blog page's content in the build's database, from db/seed (docs/examples/blog.md). */
@Testcontainers
@ActiveProfiles("seed")
@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class BlogSeedIntegrationTest {

    @Container
    @ServiceConnection
    static final MySQLContainer MYSQL = new MySQLContainer("mysql:8.4");

    @LocalServerPort
    int port;

    static Stream<Arguments> heads() {
        return Stream.of(
                Arguments.of("en", Map.of(
                        "eyebrow", "Notes, about once a week",
                        "heading", "Blog",
                        "intro", "What I am learning, and what the lab is trying out. Shorter and less finished than"
                                + " the papers, which are under Publications.")),
                Arguments.of("de", Map.of(
                        "eyebrow", "Notizen, etwa einmal pro Woche",
                        "heading", "Blog",
                        "intro", "Was ich gerade lerne und was im Labor ausprobiert wird. Kürzer und weniger fertig"
                                + " als die Paper unter Publikationen.")),
                Arguments.of("pt", Map.of(
                        "eyebrow", "Notas, mais ou menos uma por semana",
                        "heading", "Blog",
                        "intro", "O que estou a aprender e o que o laboratório anda a experimentar. Mais curtos e menos"
                                + " acabados do que os artigos, que estão em Publicações.")));
    }

    static Stream<Arguments> empties() {
        return Stream.of(
                Arguments.of("en", Map.of(
                        "heading", "No posts yet",
                        "text", "The first one is on its way. After that, about one a week: what I am learning, and"
                                + " what the lab is trying out.",
                        "when", "Weekly, from December 2026",
                        "papers", "Read the papers",
                        "follow", "Follow on LinkedIn",
                        "newTab", "opens in a new tab",
                        "tiles", "One tile per post")),
                Arguments.of("de", Map.of(
                        "heading", "Noch keine Beiträge",
                        "text", "Der erste ist unterwegs. Danach etwa einer pro Woche: was ich gerade lerne und was im"
                                + " Labor ausprobiert wird.",
                        "when", "Wöchentlich, ab Dezember 2026",
                        "papers", "Die Paper lesen",
                        "follow", "Auf LinkedIn folgen",
                        "newTab", "öffnet in einem neuen Tab",
                        "tiles", "Eine Kachel pro Beitrag")),
                Arguments.of("pt", Map.of(
                        "heading", "Ainda não há posts",
                        "text", "O primeiro está a caminho. Depois, mais ou menos um por semana: o que estou a"
                                + " aprender e o que o laboratório anda a experimentar.",
                        "when", "Semanal, a partir de dezembro de 2026",
                        "papers", "Ler os artigos",
                        "follow", "Seguir no LinkedIn",
                        "newTab", "abre num novo separador",
                        "tiles", "Um azulejo por post")));
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("heads")
    @DisplayName("BLOG-HEAD-04 the seed answers the Blog page's head in every language")
    void answersTheSeededHead(String lang, Map<String, String> expected) throws Exception {
        assertSeeded("/api/content/blog/head?lang=" + lang, expected);
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("empties")
    @DisplayName("BLOG-HEAD-04 the seed answers the Blog page's empty state in every language")
    void answersTheSeededEmptyState(String lang, Map<String, String> expected) throws Exception {
        assertSeeded("/api/content/blog/empty?lang=" + lang, expected);
    }

    /** The one post in the seed: the sample, on the preview only (BLOG-SAMPLE-01 to 05, S1, S2). */
    private static final Map<String, Object> SAMPLE = Map.of(
            "slug", "sample-post",
            "date", "2026-12-11",
            "topic", "lab",
            "title", "Sample post: how a post will look here",
            "summary", "A placeholder on the preview only: it shows a post's row and tile until the first real"
                    + " post replaces it.",
            "minutes", 1,
            "linkedin", "https://linkedin.com/in/zuacaldeira",
            "sample", true,
            "body", List.of(
                    Map.of("type", "p", "text", "This is a sample post. It is here so that the post page can be"
                            + " seen on the preview before the first real post, which replaces it."),
                    Map.of("type", "h2", "id", "what-a-post-page-holds", "text", "What a post page holds"),
                    Map.of("type", "p", "text", "A head with the date, the topic and the reading time; the text,"
                            + " with its sections listed beside it on a wide screen; at the end, a link to comment"
                            + " on LinkedIn and links to the other posts."),
                    // Slice 4 (S8): one quote, one code block and one figure, so the preview shows them.
                    Map.of("type", "quote", "text", "Shorter and less finished than the papers.",
                            "source", "The Blog page"),
                    Map.of("type", "code", "text", "body:\n  - p\n  - h2\n  - quote\n  - code\n  - figure"),
                    Map.of("type", "figure", "src", "/blog/sample-post/post-page.svg",
                            "alt", "A sketch of a post page: the head, the text in a column, and its sections listed"
                                    + " beside it.",
                            "width", 640, "height", 400, "caption", "A post page on a wide screen."),
                    Map.of("type", "h2", "id", "where-posts-come-from", "text", "Where the posts come from"),
                    Map.of("type", "p", "text", "Each post is written by Zua, about once a week: what is being"
                            + " learned, or what the lab is trying out.")));

    static Stream<Arguments> posts() {
        return Stream.of(
                Arguments.of("en", Map.of(
                        "topics", Map.of("learn", "Learning", "lab", "Lab"),
                        "post", Map.of("back", "All posts", "toc", "On this page", "by", "By", "discuss", "Comment on LinkedIn",
                                "older", "Older", "newer", "Newer"),
                        "minutes", "{n} min read",
                        "inEnglish", "In English",
                        "linkedin", "Also on LinkedIn",
                        "newTab", "opens in a new tab",
                        "sample", "Sample",
                        "panelOne", "{n} post, one tile",
                        "panelMany", "{n} posts, one tile each",
                        "items", List.of(SAMPLE))),
                Arguments.of("de", Map.of(
                        "topics", Map.of("learn", "Lernen", "lab", "Labor"),
                        "post", Map.of("back", "Alle Beiträge", "toc", "Auf dieser Seite", "by", "Von", "discuss", "Auf LinkedIn kommentieren",
                                "older", "Älter", "newer", "Neuer"),
                        "minutes", "{n} Min. Lesezeit",
                        "inEnglish", "Auf Englisch",
                        "linkedin", "Auch auf LinkedIn",
                        "newTab", "öffnet in einem neuen Tab",
                        "sample", "Beispiel",
                        "panelOne", "{n} Beitrag, eine Kachel",
                        "panelMany", "{n} Beiträge, je eine Kachel",
                        "items", List.of(SAMPLE))),
                Arguments.of("pt", Map.of(
                        "topics", Map.of("learn", "Aprendizagem", "lab", "Laboratório"),
                        "post", Map.of("back", "Todos os posts", "toc", "Nesta página", "by", "Por", "discuss", "Comentar no LinkedIn",
                                "older", "Anterior", "newer", "Seguinte"),
                        "minutes", "{n} min de leitura",
                        "inEnglish", "Em inglês",
                        "linkedin", "Também no LinkedIn",
                        "newTab", "abre num novo separador",
                        "sample", "Exemplo",
                        "panelOne", "{n} post, um azulejo",
                        "panelMany", "{n} posts, um azulejo cada",
                        "items", List.of(SAMPLE))));
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("posts")
    @DisplayName("BLOG-LIST-08 the seed answers the posts with the labels in every language, the posts in English")
    void answersTheSeededPosts(String lang, Map<String, Object> expected) throws Exception {
        HttpResponse<String> response = get("/api/content/blog/posts?lang=" + lang);

        assertThat(response.statusCode()).isEqualTo(200);
        Map<String, Object> body = JsonMapper.builder().build().readValue(response.body(),
                new TypeReference<Map<String, Object>>() {});
        assertThat(body).isEqualTo(expected);
    }

    private void assertSeeded(String path, Map<String, String> expected) throws Exception {
        HttpResponse<String> response = get(path);

        assertThat(response.statusCode()).isEqualTo(200);
        Map<String, String> body = JsonMapper.builder().build().readValue(response.body(),
                new TypeReference<Map<String, String>>() {});
        assertThat(body).isEqualTo(expected);
        assertThat(body.values()).allSatisfy(text -> assertThat(text).isNotBlank());
    }

    private HttpResponse<String> get(String path) throws Exception {
        HttpRequest request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + path)).build();
        try (HttpClient client = HttpClient.newHttpClient()) {
            return client.send(request, HttpResponse.BodyHandlers.ofString());
        }
    }
}
