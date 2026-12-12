import { postParams } from './post-params';

describe('postParams', () => {
  it('BLOG-POST-01: a page for every post, by its slug', () => {
    const content = { posts: { en: { items: [{ slug: 'b' }, { slug: 'a' }] } } };
    expect(postParams(content)).toEqual([{ slug: 'b' }, { slug: 'a' }]);
  });
});
