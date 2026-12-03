import { Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ScrollAndHashRedirect } from './components/ScrollAndHashRedirect';
import {
  AboutPageLazy,
  BlogIndexPageLazy,
  BlogPostPageLazy,
  ContactPageLazy,
  HomePageLazy,
  ImageToolPageLazy,
  NotFoundPageLazy,
  PdfIndexPageLazy,
  PdfToolPageLazy,
  PrivacyPageLazy,
  TermsPageLazy,
  ToolsIndexPageLazy,
} from './routeLoaders';

function PageLoadingFallback() {
  return (
    <div className="min-h-screen bg-white text-zinc-900 font-sans flex flex-col">
      <Navbar />
      <main className="flex-1 grid place-items-center px-6 py-24">
        <div
          className="flex flex-col items-center gap-3 text-zinc-500"
          role="status"
          aria-live="polite"
        >
          <div className="size-8 rounded-full border-2 border-zinc-200 border-t-brand animate-spin" />
          <span className="text-xs font-mono uppercase tracking-widest">
            Loading tool…
          </span>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export function App() {
  return (
    <>
      <ScrollAndHashRedirect />
      <Suspense fallback={<PageLoadingFallback />}>
        <Routes>
          <Route path="/" element={<HomePageLazy />} />
          <Route path="/tools" element={<ToolsIndexPageLazy />} />
          <Route path="/tools/:slug" element={<ImageToolPageLazy />} />
          <Route path="/pdf" element={<PdfIndexPageLazy />} />
          <Route path="/pdf/:slug" element={<PdfToolPageLazy />} />
          <Route path="/blog" element={<BlogIndexPageLazy />} />
          <Route path="/blog/:slug" element={<BlogPostPageLazy />} />
          <Route path="/about" element={<AboutPageLazy />} />
          <Route path="/contact" element={<ContactPageLazy />} />
          <Route path="/privacy" element={<PrivacyPageLazy />} />
          <Route path="/terms" element={<TermsPageLazy />} />
          <Route path="*" element={<NotFoundPageLazy />} />
        </Routes>
      </Suspense>
    </>
  );
}
