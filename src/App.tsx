import { useEffect } from 'react';
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom';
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

function ScrollAndHashRedirect() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (window.location.hash.startsWith('#/')) {
        const cleanPath = window.location.hash.slice(1);
        navigate(cleanPath, { replace: true });
        return;
      }
      window.scrollTo(0, 0);
    }
  }, [pathname, navigate]);

  return null;
}

export function App() {
  return (
    <>
      <ScrollAndHashRedirect />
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
    </>
  );
}
