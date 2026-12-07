-- The Blog page in en, de and pt (docs/examples/blog.md; copy in docs/mockups/blog/blog-spec.md,
-- option A). Slice 1: the head and the empty state; posts come with slice 2, written by Zua.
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
