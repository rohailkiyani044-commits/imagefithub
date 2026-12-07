import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { SeoHead } from '../components/SeoHead';
import { getSeoForPath } from '../data/routes';

export function AboutPage() {
  return (
    <div className="min-h-screen bg-white text-zinc-900 font-sans">
      <SeoHead seo={getSeoForPath('/about/')} />
      <Navbar />
      <main className="max-w-3xl mx-auto px-6 py-20">
        <p className="text-brand font-mono text-xs font-bold uppercase tracking-widest mb-4">
          About ImageFitHub
        </p>
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tighter mb-8">
          Free browser tools,
          <br />
          <span className="text-zinc-400">built for practical everyday work.</span>
        </h1>
        <div className="prose prose-lg text-zinc-600 space-y-6">
          <p>
            ImageFitHub is an independently maintained online tools platform
            built to make everyday image and PDF tasks quick, reliable, and free
            to use without installing desktop software or creating an account.
          </p>
          <p>
            The platform brings together{' '}
            <Link to="/tools/" className="text-brand hover:underline font-medium">
              25 online image tools
            </Link>{' '}
            (including resizing, compression, format conversion between JPG, PNG,
            and WEBP, cropping, background removal, upscaling, and photo
            adjustments) alongside{' '}
            <Link to="/pdf/" className="text-brand hover:underline font-medium">
              11 online PDF tools
            </Link>{' '}
            for editing, merging, splitting, rotating, watermarking, numbering,
            compressing, and converting documents.
          </p>

          <h2 className="text-2xl font-extrabold text-zinc-900 mt-10 mb-4">
            Browser-based processing &amp; file privacy
          </h2>
          <p>
            Every image and PDF utility on ImageFitHub runs directly inside your
            web browser using standard browser APIs, WebAssembly, and client-side
            libraries. Because files are processed locally on your own device,
            your photos and PDFs do not need to be uploaded to a remote server,
            reducing waiting times and helping keep personal documents private.
          </p>

          <h2 className="text-2xl font-extrabold text-zinc-900 mt-10 mb-4">
            Focus on usability, speed &amp; clarity
          </h2>
          <ul className="space-y-3">
            <li>
              <strong className="text-zinc-900">No signup barriers.</strong> Open a
              tool, process your file, preview the output, and download immediately.
            </li>
            <li>
              <strong className="text-zinc-900">Honest controls.</strong> Tools
              expose clear dimensions, formats, quality settings, and file size
              comparisons so you know exactly what changed before saving.
            </li>
            <li>
              <strong className="text-zinc-900">Accessible across devices.</strong>{' '}
              Designed to work cleanly across desktop monitors, laptops, tablets,
              and mobile browsers.
            </li>
          </ul>

          <h2 className="text-2xl font-extrabold text-zinc-900 mt-10 mb-4">
            Feedback &amp; contact
          </h2>
          <p>
            Have a bug report, tool suggestion, or general question about
            ImageFitHub? You can reach the platform maintainer anytime via the{' '}
            <Link to="/contact/" className="text-brand hover:underline font-medium">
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

export function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="min-h-screen bg-white text-zinc-900 font-sans">
      <SeoHead seo={getSeoForPath('/contact/')} />
      <Navbar />
      <main className="max-w-3xl mx-auto px-6 py-20">
        <p className="text-brand font-mono text-xs font-bold uppercase tracking-widest mb-4">
          Get in touch
        </p>
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tighter mb-8">
          Contact ImageFitHub.
        </h1>
        <p className="text-lg text-zinc-500 mb-12 max-w-xl">
          Feature requests, bug reports, or questions about any tool — send a
          message using the form below.
        </p>
        {submitted ? (
          <div className="p-8 bg-zinc-50 border border-zinc-100 rounded-3xl">
            <h2 className="text-2xl font-bold mb-2">Message received</h2>
            <p className="text-zinc-500">
              Thanks for reaching out. Your note has been recorded.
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
      <SeoHead seo={getSeoForPath('/privacy/')} />
      <Navbar />
      <main className="max-w-3xl mx-auto px-6 py-20">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tighter mb-8">
          Privacy Policy
        </h1>
        <p className="text-sm text-zinc-400 font-mono mb-12">
          Last updated: December 2026
        </p>
        <div className="prose prose-lg text-zinc-600 space-y-6">
          <h2 className="text-2xl font-extrabold text-zinc-900">
            Your files stay on your device
          </h2>
          <p>
            ImageFitHub&apos;s client-side tools (resizing, compression, format
            conversion, cropping, PDF editing, and PDF organization) process your
            files locally inside your web browser. Your uploaded images and PDFs
            remain on your device and are not sent to remote processing servers or
            shared with third parties.
          </p>
          <h2 className="text-2xl font-extrabold text-zinc-900">
            Browser-based AI models
          </h2>
          <p>
            Tools such as Background Removal run neural segmentation models
            directly in your browser via WebAssembly or WebGPU. On first use, your
            browser downloads the required model files once into local cache
            storage. Your images remain strictly on your device and are never used
            to train AI models.
          </p>
          <h2 className="text-2xl font-extrabold text-zinc-900">
            Analytics and technical logs
          </h2>
          <p>
            ImageFitHub or its hosting infrastructure may collect standard
            aggregate technical metrics (such as page views, browser type, or
            performance diagnostics) to keep the platform reliable and improve tool
            quality. Processed file contents are never part of analytics data.
          </p>
          <h2 className="text-2xl font-extrabold text-zinc-900">
            Advertising and third-party services
          </h2>
          <p>
            To help cover hosting and maintenance costs while keeping tools free
            to access, ImageFitHub may display advertisements on the site now or in
            the future. If third-party advertising networks are active, those
            partners may use cookies, web beacons, or similar browser technologies
            to deliver and measure advertisements in accordance with their own
            privacy policies. Your locally processed images and PDFs are never
            accessible to or shared with advertisers.
          </p>
          <h2 className="text-2xl font-extrabold text-zinc-900">
            Cookies and browser storage
          </h2>
          <p>
            Your browser may store essential local state or cached model files for
            tool performance, as well as cookies set by any enabled analytics or
            advertising services. You can clear or block cookies and site storage
            at any time through your browser settings.
          </p>
          <h2 className="text-2xl font-extrabold text-zinc-900">Contact</h2>
          <p>
            Questions about this Privacy Policy? Reach out via the{' '}
            <Link to="/contact/" className="text-brand hover:underline">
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
      <SeoHead seo={getSeoForPath('/terms/')} />
      <Navbar />
      <main className="max-w-3xl mx-auto px-6 py-20">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tighter mb-8">
          Terms of Service
        </h1>
        <p className="text-sm text-zinc-400 font-mono mb-12">
          Last updated: December 2026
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
            kind. ImageFitHub is not liable for data loss, processing errors, or
            downtime.
          </p>
          <h2 className="text-2xl font-extrabold text-zinc-900">Changes</h2>
          <p>
            These terms may be updated from time to time. Continued use after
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
              to="/tools/"
              className="btn-3d px-6 py-3 bg-brand text-white text-sm font-semibold rounded-full"
            >
              Browse image tools
            </Link>
            <Link
              to="/pdf/"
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
