import { StatusChip } from '../../../../shared/components/StatusChip.jsx';

export function FallbackCard({ fallbacks = [], onClose }) {
  return (
    <div className="pp-card flex flex-col gap-4 border-[#12141C] bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="pp-eyebrow">Fallback chain</span>
          <h3 className="pp-disp text-xl">Repair, fabricate, or cannibalize</h3>
        </div>
        {onClose && (
          <button type="button" className="pp-btn min-h-[38px] px-4 text-xs" onClick={onClose}>
            Hide fallbacks
          </button>
        )}
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {fallbacks.map((fb) => (
          <div key={fb.id} className="flex flex-col gap-2 rounded-2xl border border-[#E3E6EC] bg-[#F4F5F8] p-4">
            <StatusChip variant="b" className="self-start">
              {fb.kind}
            </StatusChip>
            <b className="text-sm">{fb.name}</b>
            <span className="pp-mono text-xs text-[#4A5060]">{fb.area}</span>
            <p className="text-xs leading-relaxed text-[#4A5060]">{fb.detail}</p>
            <div className="mt-auto flex items-center justify-between border-t border-[#E3E6EC] pt-2 text-xs font-semibold">
              <span>{fb.etaText}</span>
              <span className="pp-mono">{fb.phone}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
