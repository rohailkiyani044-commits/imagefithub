import { lazy, Suspense } from 'react';
import { Upload } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { PdfToolWorkspace } from '../components/PdfToolWorkspace';
import { SeoHead } from '../components/SeoHead';
import { mapPdfRelated, ToolSeoSections } from '../components/ToolSeoSections';
import { getImageTool } from '../data/imageTools';
import { getPdfTool, getRelatedPdfTools, PDF_TOOLS } from '../data/pdfTools';
import { getSeoForPath } from '../data/routes';

const LazyEditPdfWorkspace = lazy(() =>
  import('../components/EditPdfWorkspace').then((m) => ({
    default: m.EditPdfWorkspace,
  }))
);

function EditPdfUploadFallback() {
  return (
    <div className="panel-3d bg-white border border-zinc-200 rounded-3xl p-4 sm:p-8 max-w-4xl mx-auto">
      <div className="w-full border-2 border-dashed border-zinc-300 rounded-2xl py-14 sm:py-20 px-6 flex flex-col items-center text-center gap-3">
        <span className="icon-3d size-16 rounded-2xl bg-brand/10 text-brand grid place-items-center">
          <Upload className="size-8" />
        </span>
        <span className="text-lg font-bold text-zinc-900">
          Drop PDF here or browse file
        </span>
        <span className="text-sm text-zinc-500 max-w-md">
          Add text overlays, signatures, images, highlights, shapes, and reorder or
          rotate pages — 100% locally in your browser with zero uploads.
        </span>
        <span className="btn-3d mt-2 inline-flex items-center gap-2 bg-brand text-white text-sm font-semibold rounded-full px-7 py-3">
          Select PDF File
        </span>
      </div>
    </div>
  );
}

export function PdfToolPage() {
  const { slug } = useParams<{ slug: string }>();
  const tool = getPdfTool(slug);

  if (!tool) {
    return (
      <div className="min-h-screen bg-white text-zinc-900 font-sans flex flex-col">
        <SeoHead seo={getSeoForPath(`/pdf/${slug ?? ''}`)} />
        <Navbar />
        <div className="flex-1 grid place-items-center px-6 py-24">
          <div className="text-center">
            <h1 className="text-3xl font-extrabold mb-2">PDF tool not found</h1>
            <p className="text-zinc-500 mb-6">
              The requested PDF tool does not exist.
            </p>
            <Link to="/pdf" className="text-brand font-semibold hover:underline">
              Back to all PDF tools →
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const related = getRelatedPdfTools(tool.slug, 4);
  const crossLinks = (tool.relatedImageSlugs ?? [])
    .map((imgSlug) => getImageTool(imgSlug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .map((item) => ({
      name: item.name,
      tagline: item.tagline,
      to: `/tools/${item.slug}`,
    }));

  const isEditor = tool.slug === 'edit-pdf';

  return (
    <div className="min-h-screen bg-white text-zinc-900 font-sans">
      <SeoHead seo={getSeoForPath(`/pdf/${tool.slug}`)} />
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
          <Link to="/pdf" className="hover:text-brand">
            PDF Tools
          </Link>
          <span>/</span>
          <span className="text-zinc-900 font-medium">{tool.name}</span>
        </nav>

        <div className="hero-enter max-w-4xl mx-auto text-center mb-12">
          <p className="text-brand font-mono text-xs font-bold uppercase tracking-widest mb-3">
            PDF · {tool.category}
          </p>
          <h1 className="text-3d text-4xl md:text-5xl font-extrabold tracking-tighter mb-4">
            {tool.h1}
          </h1>
          <p className="text-lg text-zinc-500 max-w-2xl mx-auto">
            {tool.description}
          </p>
        </div>

        <div className={isEditor ? 'w-full mx-auto' : 'max-w-4xl mx-auto'}>
          {isEditor ? (
            <Suspense fallback={<EditPdfUploadFallback />}>
              <LazyEditPdfWorkspace />
            </Suspense>
          ) : (
            <PdfToolWorkspace tool={tool} />
          )}
        </div>

        <ToolSeoSections
          name={tool.name}
          overview={tool.overview}
          features={tool.features}
          supportedFormats={tool.supportedFormats}
          steps={tool.steps}
          faq={tool.faq}
          relatedTitle="Related PDF tools"
          relatedItems={mapPdfRelated(related)}
          crossLinkItems={crossLinks}
          allToolsLink={{ to: '/pdf', label: `See all ${PDF_TOOLS.length} PDF tools` }}
        />
      </main>

      <Footer />
    </div>
  );
}
