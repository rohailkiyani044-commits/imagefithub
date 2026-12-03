import { Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { ScrollAndHashRedirect } from './components/ScrollAndHashRedirect';
import { BlogIndexPage } from './pages/BlogIndexPage';
import { BlogPostPage } from './pages/BlogPostPage';
import { HomePage } from './pages/HomePage';
import { ImageToolPage } from './pages/ImageToolPage';
import { PdfIndexPage } from './pages/PdfIndexPage';
import { PdfToolPage } from './pages/PdfToolPage';
import {
  AboutPage,
  ContactPage,
  NotFoundPage,
  PrivacyPage,
  TermsPage,
} from './pages/StaticPages';
import { ToolsIndexPage } from './pages/ToolsIndexPage';

export function AppServer() {
  return (
    <>
      <ScrollAndHashRedirect />
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/tools" element={<ToolsIndexPage />} />
          <Route path="/tools/:slug" element={<ImageToolPage />} />
          <Route path="/pdf" element={<PdfIndexPage />} />
          <Route path="/pdf/:slug" element={<PdfToolPage />} />
          <Route path="/blog" element={<BlogIndexPage />} />
          <Route path="/blog/:slug" element={<BlogPostPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </>
  );
}
