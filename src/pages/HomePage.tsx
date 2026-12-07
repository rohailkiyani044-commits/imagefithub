import { Link } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { SeoHead } from '../components/SeoHead';
import { IMAGE_TOOLS } from '../data/imageTools';
import { PDF_TOOLS } from '../data/pdfTools';
import { getSeoForPath } from '../data/routes';
import { IMAGE_TOOL_ICONS, PDF_TOOL_ICONS } from '../data/toolIcons';

export function HomePage() {
  return (
    <div className="min-h-screen bg-white text-zinc-900 font-sans">
      <SeoHead seo={getSeoForPath('/')} />
      <Navbar />

      <section className="pt-10 sm:pt-16 pb-8 sm:pb-10 px-4 sm:px-6 max-w-5xl mx-auto text-center">
        <h1 className="hero-enter text-3d text-4xl md:text-6xl font-extrabold tracking-tight mb-5 text-zinc-900">
          Free Online <span className="brand-float inline-block text-brand">Image</span> &amp; PDF Tools
        </h1>
        <p className="hero-enter-delay text-lg md:text-xl text-zinc-500 max-w-3xl mx-auto leading-relaxed">
          Resize, compress, convert, crop, and enhance photos with our{' '}
          <Link to="/tools/" className="text-zinc-900 font-semibold underline decoration-zinc-300 hover:text-brand hover:decoration-brand">
            online image tools
          </Link>
          , or merge, split, annotate, and manage documents using our{' '}
          <Link to="/pdf/" className="text-zinc-900 font-semibold underline decoration-zinc-300 hover:text-brand hover:decoration-brand">
            browser-based PDF tools
          </Link>
          — fast, free, and with no signup required.
        </p>
      </section>

      <section className="pb-16 sm:pb-24 px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="scene-3d grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {IMAGE_TOOLS.map((tool) => {
            const Icon = IMAGE_TOOL_ICONS[tool.slug];
            return (
              <Link
                key={tool.slug}
                to={`/tools/${tool.slug}/`}
                className="tile-3d group relative bg-white border border-zinc-200 rounded-2xl p-4 sm:p-6 flex flex-col items-center text-center hover:border-transparent"
              >
                <div
                  className={`icon-3d size-12 sm:size-16 rounded-2xl ${tool.bg} ${tool.color} flex items-center justify-center mb-4`}
                >
                  {Icon && <Icon className="size-6 sm:size-8" strokeWidth={1.75} />}
                </div>
                <h3 className="font-bold text-zinc-900 text-[15px] leading-snug mb-1">
                  {tool.name}
                </h3>
                <p className="text-xs text-zinc-500 leading-snug">{tool.tagline}</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="border-t border-zinc-100 bg-white px-4 sm:px-6 py-14 sm:py-20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-8">
            <p className="text-brand font-mono text-xs font-bold uppercase tracking-widest mb-3">
              New — PDF Section
            </p>
            <h2 className="text-3d text-3xl md:text-4xl font-extrabold tracking-tight mb-3">
              Free PDF tools
            </h2>
            <p className="text-zinc-500 max-w-xl mx-auto">
              Edit, merge, split, rotate, compress, watermark and convert PDFs —
              all running privately in your browser.
            </p>
          </div>

          <div className="scene-3d grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            {PDF_TOOLS.map((tool) => {
              const Icon = PDF_TOOL_ICONS[tool.slug];
              return (
                <Link
                  key={tool.slug}
                  to={`/pdf/${tool.slug}/`}
                  className="tile-3d bg-white border border-zinc-200 rounded-2xl p-4 sm:p-6 flex flex-col items-center text-center hover:border-transparent"
                >
                  <div
                    className={`icon-3d size-14 rounded-2xl ${tool.bg} ${tool.color} flex items-center justify-center mb-3`}
                  >
                    {Icon && <Icon className="size-7" strokeWidth={1.75} />}
                  </div>
                  <h3 className="font-bold text-[15px] leading-snug mb-1">
                    {tool.name}
                  </h3>
                  <p className="text-xs text-zinc-500 leading-snug">
                    {tool.tagline}
                  </p>
                </Link>
              );
            })}
          </div>

          <div className="text-center mt-8">
            <Link
              to="/pdf/"
              className="btn-3d inline-flex px-6 py-3 bg-zinc-900 text-white text-sm font-semibold rounded-full"
            >
              See all PDF tools
            </Link>
          </div>
        </div>
      </section>

      <section className="border-t border-zinc-100 bg-zinc-50/60">
        <div className="max-w-7xl mx-auto px-6 py-16 grid md:grid-cols-3 gap-10 text-center">
          {[
            {
              title: 'Free to use',
              body: 'Every image and PDF utility is free to use with no watermarks and no account or signup required.',
            },
            {
              title: 'Private & secure',
              body: 'Files are processed directly in your browser whenever possible — your images and PDFs stay on your device.',
            },
            {
              title: 'Fast browser workflow',
              body: 'Local browser processing with real-time previews directly on your device — no server queues for standard edits.',
            },
          ].map((item) => (
            <div key={item.title} className="tile-3d rounded-2xl p-5">
              <h3 className="font-bold text-lg mb-2">{item.title}</h3>
              <p className="text-zinc-500 leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
}
