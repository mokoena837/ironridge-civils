import { useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, MessageCircle, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';

const WHATSAPP_NUMBER = (import.meta.env.VITE_WHATSAPP_NUMBER || '27826419032').replace(/\D/g, '');

export function SiteLayout({ children }: { children: ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { firebaseUser } = useAuth();
  const isHome = location.pathname === '/';

  const navLinks = [
    { label: 'Services', to: '/services' },
    { label: 'Projects', to: '/projects' },
    { label: 'Safety', to: '/safety' },
    { label: 'Careers', to: '/careers' },
    { label: firebaseUser ? 'Admin' : 'Login', to: firebaseUser ? '/admin' : '/login' },
  ];

  const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    'Hello Ironridge Civils, I would like to discuss a civil construction project.',
  )}`;

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1C1E21]">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-40 h-16 bg-white/95 backdrop-blur-sm border-b border-[#E5E7EB]">
        <div className="max-w-[1240px] mx-auto h-full px-5 md:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <Link
            to="/"
            className="font-display text-lg font-bold tracking-tight text-[#1C1E21] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EA580C]"
          >
            Ironridge Civils
          </Link>

          {/* Zone 2: 5 concise single-line nav links including Login/Admin */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5E6670]"
          >
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
                    isActive
                      ? 'text-[#1C1E21] border-[#EA580C]'
                      : 'border-transparent hover:text-[#1C1E21] hover:border-[#E5E7EB]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: 1 primary action (+ mobile menu trigger on small screens) */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/quote"
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA580C]"
            >
              Request Quote
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 text-[#1C1E21] border border-[#E5E7EB] rounded-md hover:bg-[#F4F5F6] transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-[#E5E7EB] px-5 py-4 shadow-sm">
            <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
              {[
                { label: 'Home', to: '/' },
                { label: 'About', to: '/about' },
                { label: 'Services', to: '/services' },
                { label: 'Projects', to: '/projects' },
                { label: 'Safety', to: '/safety' },
                { label: 'Careers', to: '/careers' },
                { label: 'News', to: '/news' },
                { label: 'Contact', to: '/contact' },
                { label: firebaseUser ? 'Admin Dashboard' : 'Login / Admin', to: firebaseUser ? '/admin' : '/login' },
              ].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 px-2 text-base font-medium text-[#1C1E21] hover:bg-[#F4F5F6] rounded-md"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                to="/quote"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-2 inline-flex items-center justify-center px-4 py-3 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-md"
              >
                Request Quote
              </Link>
            </nav>
          </div>
        )}
      </header>

      <main className={`flex-1 ${isHome ? '' : 'bg-white'}`}>{children}</main>

      {/* Quiet Charcoal Footer */}
      <footer className="bg-[#141619] text-white border-t border-white/10">
        <div className="max-w-[1240px] mx-auto px-5 md:px-8 py-14 md:py-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-4 space-y-4">
              <div className="font-display text-xl font-bold tracking-tight">
                Ironridge Civils
              </div>
              <p className="text-sm text-white/70 leading-relaxed max-w-xs">
                Heavy civil engineering and infrastructure contractor delivering roads, bridges,
                bulk earthworks, municipal water systems, and industrial builds across South Africa.
              </p>
              <div className="text-xs text-white/55 pt-1 leading-relaxed">
                ISO 9001 · ISO 45001 · ISO 14001 · CIDB 9CE / 8GB
                <br />
                B-BBEE Level 1 Contributor
              </div>
            </div>

            <div className="md:col-span-2 space-y-3">
              <h3 className="text-sm font-semibold text-white">Company</h3>
              <ul className="space-y-2 text-sm text-white/70">
                <li>
                  <Link to="/about" className="hover:text-white transition-colors">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link to="/safety" className="hover:text-white transition-colors">
                    Safety & HSE
                  </Link>
                </li>
                <li>
                  <Link to="/news" className="hover:text-white transition-colors">
                    News & Updates
                  </Link>
                </li>
                <li>
                  <Link to="/careers" className="hover:text-white transition-colors">
                    Careers
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h3 className="text-sm font-semibold text-white">Capabilities</h3>
              <ul className="space-y-2 text-sm text-white/70">
                <li>
                  <Link to="/services" className="hover:text-white transition-colors">
                    All Services
                  </Link>
                </li>
                <li>
                  <Link to="/projects" className="hover:text-white transition-colors">
                    Project Portfolio
                  </Link>
                </li>
                <li>
                  <Link to="/quote" className="hover:text-white transition-colors">
                    Request a Quote
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-white transition-colors">
                    Contact Office
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h3 className="text-sm font-semibold text-white">Head Office (SA)</h3>
              <div className="text-sm text-white/70 leading-relaxed space-y-1">
                <p>42 Foundry Road, Halfway House</p>
                <p>Midrand, Gauteng 1685, South Africa</p>
                <p className="font-mono text-xs pt-2 text-white/80 tabular-nums">
                  Tel: +27 11 462 8140
                </p>
                <p className="font-mono text-xs text-white/80 tabular-nums">
                  WhatsApp: +27 82 641 9032
                </p>
                <p className="text-xs text-white/80">tenders@ironridgecivils.co.za</p>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/55">
            <p>
              © {new Date().getFullYear()} Ironridge Civils (Pty) Ltd · Reg. No. 2004/018421/07
            </p>
            <div className="flex items-center gap-6">
              <Link to="/contact" className="hover:text-white transition-colors">
                Privacy & Tenders
              </Link>
              <Link to={firebaseUser ? '/admin' : '/login'} className="hover:text-white transition-colors">
                {firebaseUser ? 'Admin Dashboard' : 'Login'}
              </Link>
            </div>
          </div>
        </div>
      </footer>

      {/* Compact WhatsApp Quick-Contact Button */}
      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Ironridge Civils on WhatsApp"
        className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 px-4 py-3 rounded-md bg-[#1C1E21] text-white border border-white/15 shadow-lg hover:bg-[#EA580C] hover:border-[#EA580C] transition-colors text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA580C]"
      >
        <MessageCircle className="w-4 h-4 shrink-0" />
        <span className="hidden sm:inline whitespace-nowrap">WhatsApp</span>
      </a>
    </div>
  );
}
