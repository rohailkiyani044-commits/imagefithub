import { Link } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { SeoHead } from '../components/SeoHead';
import { IMAGE_TOOLS } from '../data/imageTools';
import { getSeoForPath } from '../data/routes';
import { IMAGE_TOOL_ICONS } from '../data/toolIcons';

export function ToolsIndexPage() {
  const categories = Array.from(new Set(IMAGE_TOOLS.map((t) => t.category)));

  return (
    <div className="min-h-screen bg-white text-zinc-900 font-sans">
      <SeoHead seo={getSeoForPath('/tools/')} />
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
        <header className="hero-enter mb-12 text-center max-w-2xl mx-auto">
          <h1 className="text-3d text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
            All image tools
          </h1>
          <p className="text-lg text-zinc-500">
            {IMAGE_TOOLS.length} free tools, grouped by what they do. Pick one and
            get started — no signup required.
          </p>
        </header>

        {categories.map((category) => (
          <section key={category} className="mb-14">
            <h2 className="text-sm font-bold uppercase tracking-widest text-zinc-500 mb-5">
              {category}
            </h2>
            <div className="scene-3d grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
              {IMAGE_TOOLS.filter((t) => t.category === category).map((tool) => {
                const Icon = IMAGE_TOOL_ICONS[tool.slug];
                return (
                  <Link
                    key={tool.slug}
                    to={`/tools/${tool.slug}/`}
                    className="tile-3d group relative bg-white border border-zinc-200 rounded-2xl p-4 sm:p-6 flex flex-col items-center text-center hover:border-transparent"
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
          Need to edit documents?{' '}
          <Link to="/pdf/" className="text-brand font-semibold hover:underline">
            Browse all PDF tools →
          </Link>
        </p>
      </main>

      <Footer />
    </div>
  );
}
