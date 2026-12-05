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
  const tocItems = [
    ...(post.sections?.map((sec) => ({ id: sec.id, label: sec.heading })) ?? []),
    ...(post.faqs?.length ? [{ id: 'faq', label: 'Frequently Asked Questions' }] : []),
    ...(post.conclusion ? [{ id: 'conclusion', label: post.conclusion.heading }] : []),
  ];

  return (
    <div className="min-h-screen bg-white text-zinc-900 font-sans">
      <SeoHead seo={getSeoForPath(`/blog/${post.slug}`)} />
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <nav aria-label="Breadcrumb" className="mb-6 text-xs font-mono text-zinc-500">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link to="/" className="hover:text-brand">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link to="/blog" className="hover:text-brand">
                Blog
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-zinc-900 truncate max-w-xs sm:max-w-md">{post.title}</li>
          </ol>
        </nav>

        <div className="flex items-center gap-3 mb-5">
          <span className="text-[10px] font-mono uppercase tracking-widest text-brand font-bold">
            {post.category}
          </span>
          <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500">
            {post.readTime} · {post.date}
          </span>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight mb-5 leading-tight text-zinc-900">
          {post.title}
        </h1>
        <p className="text-lg sm:text-xl text-zinc-600 mb-10 leading-relaxed">
          {post.excerpt}
        </p>

        {tocItems.length > 0 && (
          <nav
            aria-label="Table of contents"
            className="mb-12 p-5 sm:p-6 bg-zinc-50 border border-zinc-200 rounded-2xl"
          >
            <p className="text-xs font-mono uppercase tracking-widest text-zinc-500 font-bold mb-3">
              Table of contents
            </p>
            <ol className="grid sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
              {tocItems.map((item, idx) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className="text-zinc-700 hover:text-brand hover:underline transition-colors inline-flex items-baseline gap-2"
                  >
                    <span className="font-mono text-xs text-zinc-400">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <span>{item.label}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        <article className="space-y-8 text-base sm:text-lg text-zinc-700 leading-relaxed">
          <div className="space-y-5">
            {post.content.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>

          {post.sections?.map((section) => (
            <section
              key={section.id}
              id={section.id}
              className="scroll-mt-24 pt-6 border-t border-zinc-100 space-y-5"
            >
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900">
                {section.heading}
              </h2>

              {section.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}

              {section.specs && section.specs.length > 0 && (
                <div className="overflow-x-auto rounded-2xl border border-zinc-200 bg-white">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-zinc-50 border-b border-zinc-200 text-zinc-700 font-bold">
                        <th className="py-3 px-4">Placement</th>
                        <th className="py-3 px-4">Recommended Size</th>
                        <th className="py-3 px-4">Aspect Ratio</th>
                        <th className="py-3 px-4">Minimum &amp; Safe Zone Notes</th>
                        <th className="py-3 px-4">Format</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {section.specs.map((row) => (
                        <tr key={row.placement} className="align-top">
                          <td className="py-3 px-4 font-semibold text-zinc-900">
                            {row.placement}
                          </td>
                          <td className="py-3 px-4 font-mono text-xs sm:text-sm text-zinc-800 whitespace-nowrap">
                            {row.recommended}
                          </td>
                          <td className="py-3 px-4 font-mono text-xs text-zinc-600 whitespace-nowrap">
                            {row.aspectRatio}
                          </td>
                          <td className="py-3 px-4 text-zinc-600">{row.minimumOrNotes}</td>
                          <td className="py-3 px-4 text-zinc-600">{row.format}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {section.mistakes && section.mistakes.length > 0 && (
                <ul className="space-y-2.5 list-disc pl-6 text-zinc-700">
                  {section.mistakes.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}

              {section.subSections?.map((sub) => (
                <div key={sub.id} id={sub.id} className="scroll-mt-24 space-y-3 pt-2">
                  <h3 className="text-xl font-bold text-zinc-900">{sub.heading}</h3>
                  {sub.paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                  {sub.bullets && sub.bullets.length > 0 && (
                    <ul className="space-y-2 list-disc pl-6 text-zinc-700">
                      {sub.bullets.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}

              {section.toolLinks && section.toolLinks.length > 0 && (
                <div className="flex flex-wrap gap-2.5 pt-1">
                  {section.toolLinks.map((tl) => (
                    <Link
                      key={tl.to}
                      to={tl.to}
                      className="inline-flex items-center px-3.5 py-2 text-xs sm:text-sm font-semibold text-zinc-800 bg-zinc-50 border border-zinc-200 rounded-xl hover:border-brand hover:text-brand transition-colors"
                    >
                      {tl.label} →
                    </Link>
                  ))}
                </div>
              )}
            </section>
          ))}

          {post.faqs && post.faqs.length > 0 && (
            <section
              id="faq"
              className="scroll-mt-24 pt-6 border-t border-zinc-100 space-y-4"
            >
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900">
                Frequently Asked Questions
              </h2>
              <div className="space-y-3">
                {post.faqs.map((item) => (
                  <details
                    key={item.q}
                    className="group rounded-2xl border border-zinc-200 bg-zinc-50/70 p-5"
                  >
                    <summary className="font-bold text-zinc-900 cursor-pointer list-none flex items-center justify-between gap-4 text-base sm:text-lg">
                      <span>{item.q}</span>
                      <span className="text-zinc-400 text-xs font-mono shrink-0 group-open:rotate-45 transition-transform">
                        +
                      </span>
                    </summary>
                    <p className="mt-3 text-base text-zinc-600 leading-relaxed">{item.a}</p>
                  </details>
                ))}
              </div>
            </section>
          )}

          {post.conclusion && (
            <section
              id="conclusion"
              className="scroll-mt-24 p-6 sm:p-8 bg-zinc-50 border border-zinc-200 rounded-2xl space-y-4"
            >
              <h2 className="text-2xl font-extrabold tracking-tight text-zinc-900">
                {post.conclusion.heading}
              </h2>
              {post.conclusion.paragraphs.map((p, idx) => (
                <p key={idx} className="text-base text-zinc-600">
                  {p}
                </p>
              ))}
              <div className="flex flex-wrap gap-3 pt-2">
                {post.conclusion.links.map((l) => (
                  <Link
                    key={l.to}
                    to={l.to}
                    className="px-4 py-2.5 bg-zinc-900 text-white text-sm font-semibold rounded-full hover:bg-brand transition-colors"
                  >
                    {l.label}
                  </Link>
                ))}
              </div>
            </section>
          )}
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
