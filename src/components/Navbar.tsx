import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

const NAV_LINKS = [
  { to: '/tools/', label: 'Image tools' },
  { to: '/pdf/', label: 'PDF tools' },
  { to: '/blog/', label: 'Blog' },
  { to: '/about/', label: 'About' },
  { to: '/contact/', label: 'Contact' },
];

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-zinc-100">
      <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 max-w-7xl mx-auto">
        <Link
          to="/"
          className="flex items-center gap-2"
          onClick={() => setOpen(false)}
        >
          <img
            src="/logo.png"
            alt="ImageFitHub logo"
            className="brand-float size-9 rounded-xl object-contain shadow-sm"
            width={36}
            height={36}
          />
          <span className="font-extrabold text-lg tracking-tight">
            ImageFitHub<span className="text-brand">.</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-600">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="hover:text-brand transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </div>

        <Link
          to="/tools/"
          className="btn-3d hidden md:inline-flex px-5 py-2 bg-brand text-white text-sm font-semibold rounded-full hover:bg-brand-dark"
        >
          Get started
        </Link>

        <button
          type="button"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen((prev) => !prev)}
          className="md:hidden size-11 -mr-2 grid place-items-center rounded-xl text-zinc-700 hover:bg-zinc-100"
        >
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>

      {open && (
        <div className="nav-enter md:hidden border-t border-zinc-100 bg-white px-4 py-3">
          <div className="flex flex-col">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className="py-3 text-base font-medium text-zinc-700 border-b border-zinc-100 last:border-0"
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/tools/"
              onClick={() => setOpen(false)}
              className="mt-3 py-3 text-center bg-brand text-white text-sm font-semibold rounded-full"
            >
              Get started
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
