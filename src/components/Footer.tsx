import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="py-12 px-6 max-w-7xl mx-auto">
      <div className="grid md:grid-cols-4 gap-12 border-t border-zinc-100 pt-12">
        <div className="col-span-2">
          <div className="flex items-center gap-2 mb-6">
            <img
              src="/logo.png"
              alt="ImageFitHub logo"
              className="size-7 rounded-lg object-contain"
              width={28}
              height={28}
            />
            <span className="font-extrabold text-lg tracking-tight uppercase">
              ImageFitHub
            </span>
          </div>
          <p className="text-zinc-500 text-sm max-w-xs leading-relaxed">
            Empowering creatives with free, high-performance image and PDF tools
            driven by modern browser technology. No subscriptions, no fluff.
          </p>
        </div>

        <div>
          <h6 className="font-bold text-sm mb-4">Product</h6>
          <ul className="text-sm text-zinc-500 space-y-3">
            <li>
              <Link to="/tools/" className="hover:text-brand">
                All Image Tools
              </Link>
            </li>
            <li>
              <Link to="/pdf/" className="hover:text-brand">
                All PDF Tools
              </Link>
            </li>
            <li>
              <Link to="/blog/" className="hover:text-brand">
                Blog
              </Link>
            </li>
            <li>
              <Link to="/about/" className="hover:text-brand">
                About
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h6 className="font-bold text-sm mb-4">Legal</h6>
          <ul className="text-sm text-zinc-500 space-y-3">
            <li>
              <Link to="/privacy/" className="hover:text-brand">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link to="/terms/" className="hover:text-brand">
                Terms of Service
              </Link>
            </li>
            <li>
              <Link to="/contact/" className="hover:text-brand">
                Contact
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="mt-20 pt-8 border-t border-zinc-100 flex flex-wrap gap-4 justify-between items-center text-[10px] font-mono text-zinc-400 uppercase tracking-widest">
        <span>© 2026 ImageFitHub</span>
        <span className="text-zinc-400">Free Client-Side Image &amp; PDF Suite</span>
      </div>
    </footer>
  );
}
