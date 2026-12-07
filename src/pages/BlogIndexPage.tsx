import { Link } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { SeoHead } from '../components/SeoHead';
import { BLOG_POSTS } from '../data/blogPosts';
import { getSeoForPath } from '../data/routes';

export function BlogIndexPage() {
  return (
    <div className="min-h-screen bg-white text-zinc-900 font-sans">
      <SeoHead seo={getSeoForPath('/blog/')} />
      <Navbar />

      <main className="max-w-5xl mx-auto px-6 py-20">
        <p className="text-brand font-mono text-xs font-bold uppercase tracking-widest mb-4">
          The Journal
        </p>
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tighter mb-12">
          Notes on images,
          <br />
          <span className="text-zinc-400">optimization, and AI.</span>
        </h1>

        <div className="space-y-6">
          {BLOG_POSTS.map((post) => (
            <Link
              key={post.slug}
              to={`/blog/${post.slug}/`}
              className="block p-8 bg-zinc-50 border border-zinc-100 rounded-3xl hover:border-brand/30 transition-colors group"
            >
              <div className="flex items-center gap-3 mb-4">
                <span className="text-[10px] font-mono uppercase tracking-widest text-brand">
                  {post.category}
                </span>
                <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">
                  {post.readTime}
                </span>
              </div>
              <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight mb-3 group-hover:text-brand transition-colors">
                {post.title}
              </h2>
              <p className="text-zinc-500 leading-relaxed">{post.excerpt}</p>
            </Link>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
