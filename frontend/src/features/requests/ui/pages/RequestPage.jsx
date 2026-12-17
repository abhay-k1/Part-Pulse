import { useState } from 'react';
import { Camera, RefreshCw, Sparkles } from 'lucide-react';
import { PageShell } from '../../../../shared/components/PageShell.jsx';
import { ErrorMessage, Spinner } from '../../../../shared/components/Feedback.jsx';
import { PartTag } from '../../../../shared/components/PartTag.jsx';
import { StatusChip } from '../../../../shared/components/StatusChip.jsx';
import { useEmergencyRequest } from '../../hooks/useEmergencyRequest.js';
import { RippleMap } from '../components/RippleMap.jsx';
import { AcceptPanel } from '../components/AcceptPanel.jsx';
import { FallbackCard } from '../components/FallbackCard.jsx';

export function RequestPage() {
  const {
    overview,
    currentRequest,
    status,
    submitting,
    error,
    photoResult,
    selectedOfferKey,
    setSelectedOfferKey,
    loadInitial,
    dispatchRequest,
    widenSearch,
    acceptOffer,
    confirmDelivery,
    identifyPartPhoto,
    refreshActiveRequest,
  } = useEmergencyRequest();

  const [partQuery, setPartQuery] = useState('6204-2RS');
  const [quantity, setQuantity] = useState(4);
  const [urgency, setUrgency] = useState('critical');
  const [factoryId, setFactoryId] = useState('fac-bhosale');
  const [lineNote, setLineNote] = useState('Conveyor drive, Line 3. Stopped.');
  const [showFallbacks, setShowFallbacks] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await dispatchRequest({ partQuery, quantity, urgency, factoryId, lineNote });
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    const hint = file?.name || 'bearing 6204-2RS';
    let imageBase64 = '';
    if (file) {
      imageBase64 = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.readAsDataURL(file);
      });
    }
    const identified = await identifyPartPhoto({ imageBase64, hint });
    if (identified?.partNumber) {
      setPartQuery(identified.partNumber);
    }
  };

  const handleDemoPhoto = async () => {
    const identified = await identifyPartPhoto({ hint: 'broken bearing 6204-2rs nameplate' });
    if (identified?.partNumber) {
      setPartQuery(identified.partNumber);
    }
  };

  const offers = currentRequest?.offers || [];
  const selectedOffer =
    offers.find((o) => `${o.supplierId}:${o.listingId}` === selectedOfferKey) ||
    offers.find((o) => o.supplierId === currentRequest?.acceptedSupplierId) ||
    offers[0] ||
    null;

  return (
    <PageShell
      rightSlot={
        <div className="flex items-center gap-2.5">
          <StatusChip variant="n">
            {currentRequest?.factory?.name || 'Bhosale Auto Components · Plant 2'}
          </StatusChip>
          <StatusChip variant="r">● Line down</StatusChip>
        </div>
      }
    >
      <div className="flex flex-col gap-6">
        <ErrorMessage message={error} onRetry={loadInitial} />

        {/* REQUEST DISPATCH FORM */}
        <section className="pp-card p-6">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="pp-eyebrow">Emergency spare-part dispatch</span>
                <h1 className="pp-disp mt-1 text-2xl md:text-3xl">
                  {currentRequest
                    ? `${currentRequest.canonicalPartNumber}, qty ${currentRequest.quantity}`
                    : 'Start a 5 / 15 / 30 km ripple search'}
                </h1>
              </div>
              <div className="flex flex-wrap gap-2">
                <label className="pp-btn min-h-[42px] cursor-pointer px-4 text-sm">
                  <Camera className="h-4 w-4" aria-hidden="true" />
                  <span>Photograph part</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={handlePhotoUpload}
                  />
                </label>
                <button
                  type="button"
                  className="pp-btn min-h-[42px] px-4 text-sm"
                  onClick={handleDemoPhoto}
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Sample photo AI
                </button>
              </div>
            </div>

            {photoResult && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#FFF8CC] px-4 py-2.5 text-xs">
                <span>
                  <b>Photo-to-part ({photoResult.source}):</b> {photoResult.partName} (
                  <span className="pp-mono">{photoResult.partNumber}</span>) ·{' '}
                  {photoResult.specSummary}
                </span>
                <StatusChip variant="g">
                  {Math.round((photoResult.confidence || 0.95) * 100)}% match
                </StatusChip>
              </div>
            )}

            <div className="grid gap-3 md:grid-cols-12">
              <div className="md:col-span-4">
                <label htmlFor="pp-part" className="pp-eyebrow mb-1.5 block">
                  Part number or name
                </label>
                <input
                  id="pp-part"
                  className="pp-input"
                  value={partQuery}
                  onChange={(e) => setPartQuery(e.target.value)}
                  placeholder="e.g. 6204-2RS, B-52 belt, M12 sensor"
                  required
                />
              </div>
              <div className="md:col-span-2">
                <label htmlFor="pp-qty" className="pp-eyebrow mb-1.5 block">
                  Quantity
                </label>
                <input
                  id="pp-qty"
                  type="number"
                  min={1}
                  max={1000}
                  className="pp-input"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  required
                />
              </div>
              <div className="md:col-span-3">
                <label htmlFor="pp-factory" className="pp-eyebrow mb-1.5 block">
                  Plant
                </label>
                <select
                  id="pp-factory"
                  className="pp-input"
                  value={factoryId}
                  onChange={(e) => setFactoryId(e.target.value)}
                >
                  {(overview?.factories || [
                    { id: 'fac-bhosale', name: 'Bhosale Auto Components · Plant 2' },
                  ]).map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-3">
                <label htmlFor="pp-urgency" className="pp-eyebrow mb-1.5 block">
                  Urgency
                </label>
                <select
                  id="pp-urgency"
                  className="pp-input"
                  value={urgency}
                  onChange={(e) => setUrgency(e.target.value)}
                >
                  <option value="critical">Critical — Line stopped</option>
                  <option value="high">High — Standby failing</option>
                  <option value="normal">Normal — Same-day</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <input
                aria-label="Line note"
                className="pp-input min-w-[240px] flex-1"
                value={lineNote}
                onChange={(e) => setLineNote(e.target.value)}
                placeholder="Machine / line context (kept anonymous until accepted)"
              />
              <button type="submit" disabled={submitting} className="pp-btn acc">
                {submitting ? 'Dispatching...' : 'Send anonymous ripple request'}
              </button>
            </div>
          </form>
        </section>

        {status === 'loading' && !currentRequest ? (
          <div className="pp-card flex justify-center p-10">
            <Spinner label="Loading Pune MIDC cluster..." />
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* LEFT: RIPPLE MAP */}
            <div className="flex flex-col gap-5 lg:col-span-5">
              <RippleMap request={currentRequest} onSelectRing={widenSearch} />

              {currentRequest && (
                <div className="pp-card flex items-center justify-between gap-4 bg-[#12141C] p-5 text-white">
                  <div>
                    <span className="pp-eyebrow text-[#C8CDD8]">Estimated downtime saved</span>
                    <div className="pp-disp mt-1 text-2xl text-[#FFD100]">
                      {currentRequest.downtimeSavings.hoursSaved} hrs · ₹
                      {currentRequest.downtimeSavings.rupeesSaved.toLocaleString('en-IN')}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={refreshActiveRequest}
                    className="pp-btn min-h-[40px] border-white px-4 text-xs text-white"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    Refresh
                  </button>
                </div>
              )}
            </div>

            {/* RIGHT: RANKED OFFERS + ACCEPT PANEL */}
            <div className="flex flex-col gap-4 lg:col-span-7">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="pp-disp text-xl">Offers, fastest restart first</h2>
                <span className="pp-eyebrow">
                  {currentRequest
                    ? `${offers.length} match(es) in Ring 1–${currentRequest.activeRing}`
                    : 'Submit a request to see ranked offers'}
                </span>
              </div>

              {!currentRequest ? (
                <div className="pp-card flex flex-col items-start gap-3 p-6 text-sm text-[#4A5060]">
                  <p>
                    Click <b>Send anonymous ripple request</b> above to run the seeded Bhosari MIDC
                    scenario (e.g. <span className="pp-mono">6204-2RS</span>).
                  </p>
                  <p>
                    Notice how a fresh <b>Safe equivalent</b> 3 km away (Trust 91) ranks ahead of a
                    stale 31-day-old <b>Exact match</b> 6 km away (Trust 38).
                  </p>
                </div>
              ) : offers.length === 0 ? (
                <div className="pp-card flex flex-col items-start gap-3 p-6">
                  <b className="text-base">No suppliers matched in Ring {currentRequest.activeRing} yet.</b>
                  {currentRequest.activeRing < 3 && (
                    <button
                      type="button"
                      className="pp-btn acc"
                      onClick={() => widenSearch(currentRequest.activeRing + 1)}
                    >
                      Widen search to Ring {currentRequest.activeRing + 1}
                    </button>
                  )}
                </div>
              ) : (
                offers.map((offer, idx) => {
                  const key = `${offer.supplierId}:${offer.listingId}`;
                  return (
                    <PartTag
                      key={key}
                      offer={offer}
                      rank={idx + 1}
                      selected={
                        selectedOffer?.supplierId === offer.supplierId &&
                        selectedOffer?.listingId === offer.listingId
                      }
                      onSelect={(picked) =>
                        setSelectedOfferKey(`${picked.supplierId}:${picked.listingId}`)
                      }
                    />
                  );
                })
              )}

              {selectedOffer && (
                <AcceptPanel
                  request={currentRequest}
                  offer={selectedOffer}
                  submitting={submitting}
                  onAccept={acceptOffer}
                  onConfirmDelivery={confirmDelivery}
                  onClear={() => setSelectedOfferKey(null)}
                />
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 rounded-[22px] bg-[#12141C] px-5 py-4 text-white">
                <div className="min-w-[240px] flex-1">
                  <b className="block text-sm">Nothing close enough?</b>
                  <span className="text-xs text-[#C8CDD8]">
                    See repair shops, machine shops that can fabricate it, and idle machines nearby.
                  </span>
                </div>
                <button
                  type="button"
                  className="pp-btn acc min-h-[42px] px-4 text-sm"
                  onClick={() => setShowFallbacks((prev) => !prev)}
                >
                  {showFallbacks ? 'Hide fallbacks' : 'Show fallbacks'}
                </button>
              </div>

              {showFallbacks && (
                <FallbackCard
                  fallbacks={currentRequest?.fallbacks || []}
                  onClose={() => setShowFallbacks(false)}
                />
              )}
            </div>
          </div>
        )}
      </div>
    </PageShell>
  );
}
