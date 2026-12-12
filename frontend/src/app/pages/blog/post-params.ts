/**
 * The prerender's parameters for the post pages: one per post, by its slug (BLOG-POST-01). The
 * posts are the same in every language, so the English list names them.
 */
export function postParams(content: { posts: { en: { items: readonly { slug: string }[] } } }): { slug: string }[] {
  return content.posts.en.items.map(({ slug }) => ({ slug }));
}
