import { Link } from 'react-router';
import { PageShell } from '../shared/components/PageShell.jsx';

export function NotFoundPage() {
  return (
    <PageShell>
      <div className="pp-card mx-auto flex max-w-lg flex-col items-start gap-4 p-8">
        <span className="pp-eyebrow">404 · Not found</span>
        <h1 className="pp-disp text-3xl">Page not found</h1>
        <p className="text-sm text-[#4A5060]">
          The route you requested does not exist on PartPulse.
        </p>
        <Link to="/" className="pp-btn acc no-underline">
          Return to overview
        </Link>
      </div>
    </PageShell>
  );
}
