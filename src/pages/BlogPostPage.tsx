import { Link, useParams } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { SeoHead } from '../components/SeoHead';
import { BLOG_POSTS, getBlogPost } from '../data/blogPosts';
import { getSeoForPath } from '../data/routes';

export function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const post = getBlogPost(slug);

  if (!post) {
    return (
      <div className="min-h-screen bg-white text-zinc-900 font-sans flex flex-col">
        <SeoHead seo={getSeoForPath(`/blog/${slug ?? ''}`)} />
        <Navbar />
        <div className="flex-1 grid place-items-center px-6 py-24">
          <div className="text-center">
            <h1 className="text-3xl font-extrabold mb-2">Post not found</h1>
            <Link to="/blog" className="text-brand hover:underline">
              Back to blog →
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const more = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 3);

  return (
    <div className="min-h-screen bg-white text-zinc-900 font-sans">
      <SeoHead seo={getSeoForPath(`/blog/${post.slug}`)} />
      <Navbar />

      <main className="max-w-3xl mx-auto px-6 py-20">
        <div className="flex items-center gap-3 mb-6">
          <span className="text-[10px] font-mono uppercase tracking-widest text-brand">
            {post.category}
          </span>
          <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">
            {post.readTime} · {post.date}
          </span>
        </div>

        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tighter mb-6 leading-tight">
          {post.title}
        </h1>
        <p className="text-xl text-zinc-500 mb-12 leading-relaxed">
          {post.excerpt}
        </p>

        <article className="space-y-6 text-lg text-zinc-700 leading-relaxed">
          {post.content.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </article>

        <section className="mt-20 pt-12 border-t border-zinc-100">
          <h2 className="text-2xl font-extrabold tracking-tight mb-8">
            Keep reading
          </h2>
          <div className="space-y-4">
            {more.map((item) => (
              <Link
                key={item.slug}
                to={`/blog/${item.slug}`}
                className="block p-6 bg-zinc-50 border border-zinc-100 rounded-2xl hover:border-brand/30 transition-colors"
              >
                <h3 className="font-bold mb-1">{item.title}</h3>
                <p className="text-sm text-zinc-500">{item.excerpt}</p>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
