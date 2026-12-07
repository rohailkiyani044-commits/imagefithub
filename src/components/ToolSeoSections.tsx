import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import type {
  ImageToolDef,
  SupportedFormats,
  ToolFaq,
  ToolTroubleshootingItem,
  ToolUseCase,
} from '../data/imageTools';
import type { PdfToolDef } from '../data/pdfTools';

interface ToolSeoSectionsProps {
  name: string;
  overview: string;
  howItWorks?: string;
  features: string[];
  supportedFormats: SupportedFormats;
  steps: string[];
  useCases?: ToolUseCase[];
  limitations?: string[];
  troubleshooting?: ToolTroubleshootingItem[];
  guides?: Array<{ title: string; body: string }>;
  faq: ToolFaq[];
  relatedTitle: string;
  relatedItems: Array<{
    slug: string;
    name: string;
    tagline: string;
    to: string;
  }>;
  crossLinkItems?: Array<{
    name: string;
    tagline: string;
    to: string;
  }>;
  allToolsLink: {
    to: string;
    label: string;
  };
}

export function ToolSeoSections({
  name,
  overview,
  howItWorks,
  features,
  supportedFormats,
  steps,
  useCases,
  limitations,
  troubleshooting,
  guides,
  faq,
  relatedTitle,
  relatedItems,
  crossLinkItems,
  allToolsLink,
}: ToolSeoSectionsProps) {
  return (
    <>
      <section className="mt-20 max-w-4xl mx-auto">
        <h2 className="text-2xl font-extrabold tracking-tight mb-4">
          About {name}
        </h2>
        <p className="text-zinc-600 leading-relaxed mb-6">{overview}</p>

        {howItWorks && (
          <div className="mb-8 p-5 sm:p-6 bg-zinc-50 border border-zinc-200/80 rounded-2xl">
            <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-600 mb-2">
              How it works &amp; file privacy
            </h3>
            <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
              {howItWorks}
            </p>
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-6">
          <div className="p-6 bg-zinc-50 border border-zinc-100 rounded-2xl">
            <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-500 mb-4">
              Key features
            </h3>
            <ul className="space-y-3">
              {features.map((feat) => (
                <li key={feat} className="flex items-start gap-2.5 text-sm text-zinc-700">
                  <Check className="size-4 text-brand shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-6 bg-zinc-50 border border-zinc-100 rounded-2xl">
            <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-500 mb-4">
              Supported formats
            </h3>
            <div className="space-y-3 text-sm">
              <div>
                <span className="font-semibold text-zinc-900 block mb-1">
                  Input formats:
                </span>
                <p className="text-zinc-600">{supportedFormats.input.join(', ')}</p>
              </div>
              <div>
                <span className="font-semibold text-zinc-900 block mb-1">
                  Output format:
                </span>
                <p className="text-zinc-600">{supportedFormats.output.join(', ')}</p>
              </div>
              <p className="text-xs text-zinc-500 pt-1">{supportedFormats.note}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-16 max-w-4xl mx-auto">
        <h2 className="text-2xl font-extrabold tracking-tight mb-8">
          How to use {name}
        </h2>
        <ol className="space-y-4">
          {steps.map((step, idx) => (
            <li
              key={step}
              className="group flex gap-4 transition-transform duration-300 hover:translate-x-1"
            >
              <div className="size-8 rounded-full bg-zinc-900 flex-shrink-0 flex items-center justify-center text-white text-xs font-bold transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">
                {idx + 1}
              </div>
              <p className="text-zinc-700 pt-1">{step}</p>
            </li>
          ))}
        </ol>
      </section>

      {guides && guides.length > 0 && (
        <section className="mt-16 max-w-4xl mx-auto">
          <h2 className="text-2xl font-extrabold tracking-tight mb-6">
            Detailed guide &amp; technical notes
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {guides.map((g) => (
              <div
                key={g.title}
                className="p-5 bg-zinc-50 border border-zinc-200/80 rounded-2xl"
              >
                <h3 className="font-bold text-zinc-900 text-base mb-1.5">
                  {g.title}
                </h3>
                <p className="text-sm text-zinc-600 leading-relaxed">{g.body}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {useCases && useCases.length > 0 && (
        <section className="mt-16 max-w-4xl mx-auto">
          <h2 className="text-2xl font-extrabold tracking-tight mb-6">
            Practical examples &amp; use cases
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {useCases.map((uc) => (
              <div
                key={uc.title}
                className="p-5 bg-white border border-zinc-200/80 rounded-2xl"
              >
                <h3 className="font-bold text-zinc-900 text-base mb-1.5">
                  {uc.title}
                </h3>
                <p className="text-sm text-zinc-600 leading-relaxed">{uc.detail}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {limitations && limitations.length > 0 && (
        <section className="mt-16 max-w-4xl mx-auto">
          <h2 className="text-2xl font-extrabold tracking-tight mb-4">
            Limitations &amp; file-size notes
          </h2>
          <ul className="space-y-2.5 p-6 bg-zinc-50 border border-zinc-200/80 rounded-2xl list-disc pl-10 text-sm sm:text-base text-zinc-600">
            {limitations.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      )}

      {troubleshooting && troubleshooting.length > 0 && (
        <section className="mt-16 max-w-4xl mx-auto">
          <h2 className="text-2xl font-extrabold tracking-tight mb-6">
            Common problems &amp; solutions
          </h2>
          <div className="space-y-3">
            {troubleshooting.map((item) => (
              <div
                key={item.problem}
                className="p-5 bg-white border border-zinc-200/80 rounded-2xl"
              >
                <h3 className="font-bold text-zinc-900 text-sm sm:text-base mb-1">
                  {item.problem}
                </h3>
                <p className="text-sm text-zinc-600 leading-relaxed">
                  {item.solution}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mt-16 max-w-4xl mx-auto">
        <h2 className="text-2xl font-extrabold tracking-tight mb-8">
          Frequently asked questions
        </h2>
        <div className="space-y-4">
          {faq.map((item) => (
            <details
              key={item.q}
              className="p-6 bg-zinc-50 border border-zinc-100 rounded-2xl group"
            >
              <summary className="font-semibold cursor-pointer list-none flex justify-between items-center gap-4">
                <span>{item.q}</span>
                <span className="text-brand text-xl group-open:rotate-45 transition-transform">
                  +
                </span>
              </summary>
              <p className="mt-4 text-zinc-600 leading-relaxed">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="mt-16 max-w-4xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <h2 className="text-2xl font-extrabold tracking-tight">
            {relatedTitle}
          </h2>
          <Link
            to={allToolsLink.to}
            className="text-sm font-semibold text-brand hover:underline"
          >
            {allToolsLink.label} →
          </Link>
        </div>

        <div className="scene-3d grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          {relatedItems.map((item) => (
            <Link
              key={item.slug}
              to={item.to}
              className="tile-3d p-5 bg-white border border-zinc-100 rounded-2xl hover:border-brand/30"
            >
              <h3 className="font-bold text-sm mb-1">{item.name}</h3>
              <p className="text-xs text-zinc-500">{item.tagline}</p>
            </Link>
          ))}
        </div>

        {crossLinkItems && crossLinkItems.length > 0 && (
          <div className="mt-8 pt-8 border-t border-zinc-100">
            <p className="text-xs font-mono uppercase tracking-widest text-zinc-400 mb-4">
              You might also need
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {crossLinkItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="p-4 bg-zinc-50 border border-zinc-100 rounded-2xl hover:border-brand/30 transition-colors"
                >
                  <span className="font-bold text-sm block mb-0.5 text-zinc-900">
                    {item.name}
                  </span>
                  <span className="text-xs text-zinc-500">{item.tagline}</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>
    </>
  );
}

export function mapImageRelated(tools: ImageToolDef[]) {
  return tools.map((t) => ({
    slug: t.slug,
    name: t.name,
    tagline: t.tagline,
    to: `/tools/${t.slug}/`,
  }));
}

export function mapPdfRelated(tools: PdfToolDef[]) {
  return tools.map((t) => ({
    slug: t.slug,
    name: t.name,
    tagline: t.tagline,
    to: `/pdf/${t.slug}/`,
  }));
}
