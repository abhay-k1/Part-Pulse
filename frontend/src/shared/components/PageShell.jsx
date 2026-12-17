import { Link, useLocation } from 'react-router';
import { Brand } from './Brand.jsx';
import { StatusChip } from './StatusChip.jsx';

export function PageShell({ children, rightSlot = null }) {
  const location = useLocation();
  const navLinks = [
    { to: '/', label: 'Overview' },
    { to: '/request', label: 'Emergency Request' },
    { to: '/supplier', label: 'Supplier Portal' },
    { to: '/whatsapp', label: 'WhatsApp Bot' },
  ];

  return (
    <div className="min-h-dvh bg-[#F4F5F8] text-[#12141C]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[#FFD100] focus:px-4 focus:py-2 focus:font-semibold"
      >
        Skip to main content
      </a>

      <header className="border-b border-[#E3E6EC] bg-white">
        <div className="mx-auto flex min-h-[72px] max-w-[1240px] flex-wrap items-center justify-between gap-4 px-5 py-3 md:px-7">
          <div className="flex items-center gap-6">
            <Link to="/" aria-label="PartPulse home" className="no-underline">
              <Brand size={34} />
            </Link>
            <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
              {navLinks.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={location.pathname === item.to ? 'page' : undefined}
                  className="pp-nav-a"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {rightSlot || (
              <>
                <StatusChip variant="n">MIDC Pune Pilot</StatusChip>
                <Link to="/request" className="pp-btn acc min-h-[42px] px-4 text-sm no-underline">
                  Send urgent request
                </Link>
              </>
            )}
          </div>
        </div>
        <nav
          aria-label="Mobile navigation"
          className="flex gap-4 overflow-x-auto border-t border-[#E3E6EC] px-5 py-2 md:hidden"
        >
          {navLinks.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              aria-current={location.pathname === item.to ? 'page' : undefined}
              className="pp-nav-a shrink-0 text-sm"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>

      <main id="main" className="mx-auto max-w-[1240px] px-5 py-7 md:px-7">
        {children}
      </main>
    </div>
  );
}
