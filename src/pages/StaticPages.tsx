import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { SeoHead } from '../components/SeoHead';
import { getSeoForPath } from '../data/routes';

export function AboutPage() {
  return (
    <div className="min-h-screen bg-white text-zinc-900 font-sans">
      <SeoHead seo={getSeoForPath('/about')} />
      <Navbar />
      <main className="max-w-3xl mx-auto px-6 py-20">
        <p className="text-brand font-mono text-xs font-bold uppercase tracking-widest mb-4">
          Our Mission
        </p>
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tighter mb-8">
          Professional tools,
          <br />
          <span className="text-zinc-400">for everyone.</span>
        </h1>
        <div className="prose prose-lg text-zinc-600 space-y-6">
          <p>
            ImageFitHub exists because good tools should not be locked behind
            expensive subscriptions. We build fast, reliable, browser-based image
            and PDF utilities and give them away for free — no signup, no
            watermarks, no artificial limits.
          </p>
          <p>
            Every tool runs directly in your browser. Your files stay on your
            device. There is no server-side processing for the operations that do
            not need it, which means faster results and better privacy.
          </p>
          <p>
            We are a small team obsessed with performance, thoughtful design, and
            the idea that professional-grade software should be accessible to
            anyone with an internet connection.
          </p>
          <h2 className="text-2xl font-extrabold text-zinc-900 mt-12 mb-4">
            What we believe
          </h2>
          <ul className="space-y-3">
            <li>
              <strong className="text-zinc-900">Free means free.</strong> No trials
              that expire. No hidden premium tiers. No credit cards.
            </li>
            <li>
              <strong className="text-zinc-900">Privacy first.</strong> We do not
              upload your files to servers unless the tool absolutely requires it.
            </li>
            <li>
              <strong className="text-zinc-900">Speed matters.</strong> Every tool
              should feel instant. Waiting is friction.
            </li>
            <li>
              <strong className="text-zinc-900">Design counts.</strong> Free does
              not mean ugly. Every interface should feel considered.
            </li>
          </ul>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="min-h-screen bg-white text-zinc-900 font-sans">
      <SeoHead seo={getSeoForPath('/contact')} />
      <Navbar />
      <main className="max-w-3xl mx-auto px-6 py-20">
        <p className="text-brand font-mono text-xs font-bold uppercase tracking-widest mb-4">
          Get in touch
        </p>
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tighter mb-8">
          Let&apos;s talk.
        </h1>
        <p className="text-lg text-zinc-500 mb-12 max-w-xl">
          Feature requests, bugs, partnerships, or press — we would love to hear
          from you.
        </p>
        {submitted ? (
          <div className="p-8 bg-zinc-50 border border-zinc-100 rounded-3xl">
            <h2 className="text-2xl font-bold mb-2">Message received</h2>
            <p className="text-zinc-500">
              Thanks for reaching out. We will be in touch shortly.
            </p>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSubmitted(true);
            }}
            className="space-y-5"
          >
            <div className="grid md:grid-cols-2 gap-4">
              <label className="block">
                <span className="text-xs font-mono uppercase tracking-widest text-zinc-400 block mb-2">
                  Name
                </span>
                <input
                  required
                  className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:border-brand"
                />
              </label>
              <label className="block">
                <span className="text-xs font-mono uppercase tracking-widest text-zinc-400 block mb-2">
                  Email
                </span>
                <input
                  type="email"
                  required
                  className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:border-brand"
                />
              </label>
            </div>
            <label className="block">
              <span className="text-xs font-mono uppercase tracking-widest text-zinc-400 block mb-2">
                Message
              </span>
              <textarea
                required
                rows={6}
                className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:border-brand resize-none"
              />
            </label>
            <button
              type="submit"
              className="px-6 py-3 bg-zinc-900 text-white text-sm font-semibold rounded-full hover:bg-zinc-800 transition-all"
            >
              Send message
            </button>
          </form>
        )}
      </main>
      <Footer />
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="min-h-screen bg-white text-zinc-900 font-sans">
      <SeoHead seo={getSeoForPath('/privacy')} />
      <Navbar />
      <main className="max-w-3xl mx-auto px-6 py-20">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tighter mb-8">
          Privacy Policy
        </h1>
        <p className="text-sm text-zinc-400 font-mono mb-12">
          Last updated: January 2026
        </p>
        <div className="prose prose-lg text-zinc-600 space-y-6">
          <h2 className="text-2xl font-extrabold text-zinc-900">
            Your files stay on your device
          </h2>
          <p>
            ImageFitHub client-side tools (resize, compress, convert, crop, PDF
            editing, and format conversion) process your files entirely in your
            browser. Your images and PDFs never leave your device and are never
            uploaded to our servers.
          </p>
          <h2 className="text-2xl font-extrabold text-zinc-900">
            AI-powered tools
          </h2>
          <p>
            Our browser-based AI tools (such as Background Removal) run neural
            models directly inside your browser via WebAssembly or WebGPU. Files
            stay strictly on your device and are never used to train models.
          </p>
          <h2 className="text-2xl font-extrabold text-zinc-900">Analytics</h2>
          <p>
            We use privacy-friendly analytics to understand aggregate usage
            patterns. We do not collect personally identifiable information, and we
            do not sell data to third parties.
          </p>
          <h2 className="text-2xl font-extrabold text-zinc-900">Cookies</h2>
          <p>
            We use essential cookies only when needed for site functionality. We do
            not use tracking cookies or cross-site trackers.
          </p>
          <h2 className="text-2xl font-extrabold text-zinc-900">Contact</h2>
          <p>
            Questions about privacy? Reach us via the{' '}
            <Link to="/contact" className="text-brand hover:underline">
              contact page
            </Link>
            .
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="min-h-screen bg-white text-zinc-900 font-sans">
      <SeoHead seo={getSeoForPath('/terms')} />
      <Navbar />
      <main className="max-w-3xl mx-auto px-6 py-20">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tighter mb-8">
          Terms of Service
        </h1>
        <p className="text-sm text-zinc-400 font-mono mb-12">
          Last updated: January 2026
        </p>
        <div className="prose prose-lg text-zinc-600 space-y-6">
          <h2 className="text-2xl font-extrabold text-zinc-900">Free to use</h2>
          <p>
            ImageFitHub is provided free of charge for personal and commercial use.
            You retain all rights to files you process using our tools.
          </p>
          <h2 className="text-2xl font-extrabold text-zinc-900">
            Acceptable use
          </h2>
          <p>
            You agree not to use ImageFitHub to process illegal content, infringe
            on others&apos; rights, or attempt to disrupt the service.
          </p>
          <h2 className="text-2xl font-extrabold text-zinc-900">No warranty</h2>
          <p>
            The service is provided &quot;as is&quot; without warranties of any
            kind. We are not liable for data loss, processing errors, or downtime.
          </p>
          <h2 className="text-2xl font-extrabold text-zinc-900">Changes</h2>
          <p>
            We may update these terms from time to time. Continued use after
            changes constitutes acceptance.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-white text-zinc-900 font-sans flex flex-col">
      <SeoHead seo={getSeoForPath('/404')} />
      <Navbar />
      <main className="flex-1 grid place-items-center px-6 py-24 text-center">
        <div>
          <p className="text-brand font-mono text-xs font-bold uppercase tracking-widest mb-3">
            404
          </p>
          <h1 className="text-4xl font-extrabold tracking-tight mb-4">
            Page not found
          </h1>
          <p className="text-zinc-500 mb-8 max-w-md mx-auto">
            The page you are looking for does not exist or may have moved.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              to="/tools"
              className="btn-3d px-6 py-3 bg-brand text-white text-sm font-semibold rounded-full"
            >
              Browse image tools
            </Link>
            <Link
              to="/pdf"
              className="px-6 py-3 border border-zinc-200 text-sm font-semibold rounded-full hover:border-brand"
            >
              Browse PDF tools
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
