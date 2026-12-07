import { Link } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { SeoHead } from '../components/SeoHead';
import { PDF_TOOLS } from '../data/pdfTools';
import { getSeoForPath } from '../data/routes';
import { PDF_TOOL_ICONS } from '../data/toolIcons';

export function PdfIndexPage() {
  const categories = Array.from(new Set(PDF_TOOLS.map((t) => t.category)));

  return (
    <div className="min-h-screen bg-white text-zinc-900 font-sans">
      <SeoHead seo={getSeoForPath('/pdf/')} />
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
        <header className="hero-enter mb-12 text-center max-w-2xl mx-auto">
          <p className="text-brand font-mono text-xs font-bold uppercase tracking-widest mb-3">
            PDF Section
          </p>
          <h1 className="text-3d text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
            Every PDF tool you need
          </h1>
          <p className="text-lg text-zinc-500">
            {PDF_TOOLS.length} free PDF tools that run locally in your browser.
            No server uploads and no account signup required.
          </p>
        </header>

        {categories.map((category) => (
          <section key={category} className="mb-14">
            <h2 className="text-sm font-bold uppercase tracking-widest text-zinc-500 mb-5">
              {category}
            </h2>
            <div className="scene-3d grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
              {PDF_TOOLS.filter((t) => t.category === category).map((tool) => {
                const Icon = PDF_TOOL_ICONS[tool.slug];
                return (
                  <Link
                    key={tool.slug}
                    to={`/pdf/${tool.slug}/`}
                    className="tile-3d group bg-white border border-zinc-200 rounded-2xl p-4 sm:p-6 flex flex-col items-center text-center hover:border-transparent"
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
          </section>
        ))}

        <p className="text-center text-sm text-zinc-500">
          Looking for image editing?{' '}
          <Link to="/tools/" className="text-brand font-semibold hover:underline">
            Browse all image tools →
          </Link>
        </p>
      </main>

      <Footer />
    </div>
  );
}
