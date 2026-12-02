import { Link, useParams } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { ImageToolWorkspace } from '../components/ImageToolWorkspace';
import { Navbar } from '../components/Navbar';
import { SeoHead } from '../components/SeoHead';
import { mapImageRelated, ToolSeoSections } from '../components/ToolSeoSections';
import { getImageTool, getRelatedImageTools } from '../data/imageTools';
import { getPdfTool } from '../data/pdfTools';
import { getSeoForPath } from '../data/routes';

export function ImageToolPage() {
  const { slug } = useParams<{ slug: string }>();
  const tool = getImageTool(slug);

  if (!tool) {
    return (
      <div className="min-h-screen bg-white text-zinc-900 font-sans flex flex-col">
        <SeoHead seo={getSeoForPath(`/tools/${slug ?? ''}`)} />
        <Navbar />
        <div className="flex-1 grid place-items-center px-6 py-24">
          <div className="text-center">
            <h1 className="text-3xl font-extrabold mb-2">Tool not found</h1>
            <p className="text-zinc-500 mb-6">
              The requested image tool does not exist.
            </p>
            <Link to="/tools" className="text-brand font-semibold hover:underline">
              Back to all image tools →
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const related = getRelatedImageTools(tool.slug, 4);
  const crossLinks = (tool.relatedPdfSlugs ?? [])
    .map((pdfSlug) => getPdfTool(pdfSlug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .map((p) => ({
      name: p.name,
      tagline: p.tagline,
      to: `/pdf/${p.slug}`,
    }));

  return (
    <div className="min-h-screen bg-white text-zinc-900 font-sans">
      <SeoHead seo={getSeoForPath(`/tools/${tool.slug}`)} />
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
        <nav
          aria-label="Breadcrumb"
          className="max-w-4xl mx-auto mb-6 flex items-center justify-center gap-2 text-xs text-zinc-500"
        >
          <Link to="/" className="hover:text-brand">
            Home
          </Link>
          <span>/</span>
          <Link to="/tools" className="hover:text-brand">
            Image Tools
          </Link>
          <span>/</span>
          <span className="text-zinc-900 font-medium">{tool.name}</span>
        </nav>

        <div className="hero-enter max-w-4xl mx-auto text-center mb-12">
          <p className="text-brand font-mono text-xs font-bold uppercase tracking-widest mb-3">
            {tool.category}
          </p>
          <h1 className="text-3d text-4xl md:text-5xl font-extrabold tracking-tighter mb-4">
            {tool.h1}
          </h1>
          <p className="text-lg text-zinc-500 max-w-2xl mx-auto">
            {tool.description}
          </p>
        </div>

        <ImageToolWorkspace tool={tool} />

        <ToolSeoSections
          name={tool.name}
          overview={tool.overview}
          features={tool.features}
          supportedFormats={tool.supportedFormats}
          steps={tool.steps}
          faq={tool.faq}
          relatedTitle="Related image tools"
          relatedItems={mapImageRelated(related)}
          crossLinkItems={crossLinks}
          allToolsLink={{ to: '/tools', label: 'See all 25 image tools' }}
        />
      </main>

      <Footer />
    </div>
  );
}
