-- The Blog page in en, de and pt (docs/examples/blog.md; copy in docs/mockups/blog/blog-spec.md,
-- option A). Slice 1: the head and the empty state; slice 2: the posts, newest first. Posts are written
-- by Zua; until the first, the list holds one sample post, marked `sample`, which the snapshot refuses
-- outside the preview build (S1, S2 in docs/examples/blog.md). Replace it with Zua's first post.
-- Repeatable and only in the seed profile: the build's database is thrown away after each build.
DELETE FROM content_section WHERE page = 'blog';

INSERT INTO content_section (page, section, lang, body) VALUES
    ('blog', 'head', 'en', JSON_OBJECT(
        'eyebrow', 'Notes, about once a week',
        'heading', 'Blog',
        'intro', 'What I am learning, and what the lab is trying out. Shorter and less finished than the papers, which are under Publications.')),
    ('blog', 'head', 'de', JSON_OBJECT(
        'eyebrow', 'Notizen, etwa einmal pro Woche',
        'heading', 'Blog',
        'intro', 'Was ich gerade lerne und was im Labor ausprobiert wird. Kürzer und weniger fertig als die Paper unter Publikationen.')),
    ('blog', 'head', 'pt', JSON_OBJECT(
        'eyebrow', 'Notas, mais ou menos uma por semana',
        'heading', 'Blog',
        'intro', 'O que estou a aprender e o que o laboratório anda a experimentar. Mais curtos e menos acabados do que os artigos, que estão em Publicações.')),
    ('blog', 'empty', 'en', JSON_OBJECT(
        'heading', 'No posts yet',
        'text', 'The first one is on its way. After that, about one a week: what I am learning, and what the lab is trying out.',
        'when', 'Weekly, from December 2026',
        'papers', 'Read the papers',
        'follow', 'Follow on LinkedIn',
        'newTab', 'opens in a new tab',
        'tiles', 'One tile per post')),
    ('blog', 'empty', 'de', JSON_OBJECT(
        'heading', 'Noch keine Beiträge',
        'text', 'Der erste ist unterwegs. Danach etwa einer pro Woche: was ich gerade lerne und was im Labor ausprobiert wird.',
        'when', 'Wöchentlich, ab Dezember 2026',
        'papers', 'Die Paper lesen',
        'follow', 'Auf LinkedIn folgen',
        'newTab', 'öffnet in einem neuen Tab',
        'tiles', 'Eine Kachel pro Beitrag')),
    ('blog', 'empty', 'pt', JSON_OBJECT(
        'heading', 'Ainda não há posts',
        'text', 'O primeiro está a caminho. Depois, mais ou menos um por semana: o que estou a aprender e o que o laboratório anda a experimentar.',
        'when', 'Semanal, a partir de dezembro de 2026',
        'papers', 'Ler os artigos',
        'follow', 'Seguir no LinkedIn',
        'newTab', 'abre num novo separador',
        'tiles', 'Um azulejo por post'));

-- The posts, English in every language, newest first; the labels per language (S4). A user variable
-- keeps JSON as text, so it is cast back where it is used.
SET @posts = JSON_ARRAY(
    JSON_OBJECT('slug', 'sample-post', 'date', '2026-12-11', 'topic', 'lab',
        'title', 'Sample post: how a post will look here',
        'summary', 'A placeholder on the preview only: it shows a post''s row and tile until the first real post replaces it.',
        'minutes', 1, 'linkedin', 'https://linkedin.com/in/zuacaldeira',
        'sample', CAST('true' AS JSON),
        'body', JSON_ARRAY(
            JSON_OBJECT('type', 'p', 'text', 'This is a sample post. It is here so that the post page can be seen on the preview before the first real post, which replaces it.'),
            JSON_OBJECT('type', 'h2', 'id', 'what-a-post-page-holds', 'text', 'What a post page holds'),
            JSON_OBJECT('type', 'p', 'text', 'A head with the date, the topic and the reading time; the text, with its sections listed beside it on a wide screen; at the end, a link to comment on LinkedIn and links to the other posts.'),
            JSON_OBJECT('type', 'quote', 'text', 'Shorter and less finished than the papers.', 'source', 'The Blog page'),
            JSON_OBJECT('type', 'code', 'text', 'body:\n  - p\n  - h2\n  - quote\n  - code\n  - figure'),
            JSON_OBJECT('type', 'figure', 'src', '/blog/sample-post/post-page.svg',
                'alt', 'A sketch of a post page: the head, the text in a column, and its sections listed beside it.',
                'width', 640, 'height', 400, 'caption', 'A post page on a wide screen.'),
            JSON_OBJECT('type', 'h2', 'id', 'where-posts-come-from', 'text', 'Where the posts come from'),
            JSON_OBJECT('type', 'p', 'text', 'Each post is written by Zua, about once a week: what is being learned, or what the lab is trying out.'))));

INSERT INTO content_section (page, section, lang, body) VALUES
    ('blog', 'posts', 'en', JSON_OBJECT(
        'topics', JSON_OBJECT('learn', 'Learning', 'lab', 'Lab'),
        'post', JSON_OBJECT('back', 'All posts', 'toc', 'On this page', 'by', 'By', 'discuss', 'Comment on LinkedIn', 'older', 'Older', 'newer', 'Newer'),
        'minutes', '{n} min read',
        'inEnglish', 'In English',
        'linkedin', 'Also on LinkedIn',
        'newTab', 'opens in a new tab',
        'sample', 'Sample',
        'panelOne', '{n} post, one tile',
        'panelMany', '{n} posts, one tile each',
        'items', CAST(@posts AS JSON))),
    ('blog', 'posts', 'de', JSON_OBJECT(
        'topics', JSON_OBJECT('learn', 'Lernen', 'lab', 'Labor'),
        'post', JSON_OBJECT('back', 'Alle Beiträge', 'toc', 'Auf dieser Seite', 'by', 'Von', 'discuss', 'Auf LinkedIn kommentieren', 'older', 'Älter', 'newer', 'Neuer'),
        'minutes', '{n} Min. Lesezeit',
        'inEnglish', 'Auf Englisch',
        'linkedin', 'Auch auf LinkedIn',
        'newTab', 'öffnet in einem neuen Tab',
        'sample', 'Beispiel',
        'panelOne', '{n} Beitrag, eine Kachel',
        'panelMany', '{n} Beiträge, je eine Kachel',
        'items', CAST(@posts AS JSON))),
    ('blog', 'posts', 'pt', JSON_OBJECT(
        'topics', JSON_OBJECT('learn', 'Aprendizagem', 'lab', 'Laboratório'),
        'post', JSON_OBJECT('back', 'Todos os posts', 'toc', 'Nesta página', 'by', 'Por', 'discuss', 'Comentar no LinkedIn', 'older', 'Anterior', 'newer', 'Seguinte'),
        'minutes', '{n} min de leitura',
        'inEnglish', 'Em inglês',
        'linkedin', 'Também no LinkedIn',
        'newTab', 'abre num novo separador',
        'sample', 'Exemplo',
        'panelOne', '{n} post, um azulejo',
        'panelMany', '{n} posts, um azulejo cada',
        'items', CAST(@posts AS JSON)));
