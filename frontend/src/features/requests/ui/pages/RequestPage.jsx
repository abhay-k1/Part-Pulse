import { useEffect, useState } from 'react';
import { ArrowLeft, Camera, Plus, RefreshCw, Sparkles } from 'lucide-react';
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
    catalog,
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
  const [step, setStep] = useState(() => (currentRequest ? 'results' : 'idle')); // 'idle' | 'photo' | 'details' | 'results'
  // TODO(db-integration): Persist lockedOfferKey (or `selectedOfferId`) on the backend request record
  // so locking an offer survives across devices/sessions instead of sessionStorage.
  const [lockedOfferKey, setLockedOfferKey] = useState(() => {
    if (!currentRequest?.id) return null;
    return sessionStorage.getItem(`pp_locked_${currentRequest.id}`) || null;
  });

  useEffect(() => {
    if (currentRequest?.id) {
      refreshActiveRequest();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentRequest?.id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLockedOfferKey(null);
    await dispatchRequest({ partQuery, quantity, urgency, factoryId, lineNote });
    setStep('results');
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
    setStep('details');
  };

  const handleDemoPhoto = async () => {
    const identified = await identifyPartPhoto({ hint: 'broken bearing 6204-2rs nameplate' });
    if (identified?.partNumber) {
      setPartQuery(identified.partNumber);
    }
    setStep('details');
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

        {/* STEP 0: IDLE — ONLY + ICON */}
        {step === 'idle' && (
          <section className="pp-card flex flex-col items-center justify-center gap-4 p-12 text-center">
            <button
              type="button"
              onClick={() => setStep('photo')}
              aria-label="New spare-part request"
              className="flex h-16 w-16 items-center justify-center rounded-full bg-[#12141C] text-[#FFD100] shadow-md transition hover:scale-105"
            >
              <Plus className="h-8 w-8" aria-hidden="true" />
            </button>
            <div>
              <h1 className="pp-disp text-2xl">New spare-part request</h1>
              <p className="mt-1 text-sm text-[#4A5060]">
                Click + to snap a photo of the part and start a 5 / 15 / 30 km ripple search.
              </p>
            </div>
          </section>
        )}

        {/* STEP 1: PHOTO FIRST */}
        {step === 'photo' && (
          <section className="pp-card flex flex-col gap-5 p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <span className="pp-eyebrow">Step 1 of 2 · Part photo</span>
                <h1 className="pp-disp mt-1 text-2xl">Photograph or upload the broken part</h1>
              </div>
              <button
                type="button"
                onClick={() => setStep('idle')}
                className="pp-btn min-h-[38px] px-3 text-xs"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Cancel
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="pp-btn acc min-h-[44px] cursor-pointer px-5 text-sm">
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
                className="pp-btn min-h-[44px] px-5 text-sm"
                onClick={handleDemoPhoto}
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Sample photo AI
              </button>
              <button
                type="button"
                className="pp-btn min-h-[44px] px-5 text-sm"
                onClick={() => setStep('details')}
              >
                Skip photo →
              </button>
            </div>
          </section>
        )}

        {/* STEP 2: PART NUMBER & DETAILS */}
        {step === 'details' && (
          <section className="pp-card p-6">
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="pp-eyebrow">Step 2 of 2 · Part &amp; line details</span>
                  <h1 className="pp-disp mt-1 text-2xl md:text-3xl">
                    Start a 5 / 15 / 30 km ripple search
                  </h1>
                </div>
                <button
                  type="button"
                  onClick={() => setStep('photo')}
                  className="pp-btn min-h-[38px] px-3 text-xs"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Back to photo
                </button>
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
                <select
                  id="pp-part"
                  className="pp-input"
                  value={partQuery}
                  onChange={(e) => setPartQuery(e.target.value)}
                  required
                >
                  {(catalog && catalog.length > 0
                    ? catalog
                    : [
                        { partNumber: '6204-2RS', category: 'Bearing' },
                        { partNumber: '6204-ZZ', category: 'Bearing' },
                        { partNumber: '6004-2RS', category: 'Bearing' },
                        { partNumber: '6205-2RS', category: 'Bearing' },
                      ]
                  ).map((part) => (
                    <option key={part.partNumber} value={part.partNumber}>
                      {part.category} · {part.partNumber}
                    </option>
                  ))}
                </select>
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
        )}

        {/* STEP 3: TWO-PART SPLIT RESULTS */}
        {step === 'results' && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="pp-eyebrow">Active ripple request</span>
                <h1 className="pp-disp text-2xl">
                  {currentRequest
                    ? `${currentRequest.canonicalPartNumber}, qty ${currentRequest.quantity}`
                    : 'Searching...'}
                </h1>
              </div>
              <button
                type="button"
                onClick={() => setStep('photo')}
                className="pp-btn min-h-[40px] px-4 text-sm"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                New request
              </button>
            </div>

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
                (lockedOfferKey
                  ? offers.filter((o) => `${o.supplierId}:${o.listingId}` === lockedOfferKey)
                  : offers
                ).map((offer, idx) => {
                  const key = `${offer.supplierId}:${offer.listingId}`;
                  return (
                    <div key={key} className="flex flex-col gap-2">
                      <PartTag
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
                      {!lockedOfferKey && (
                        <button
                          type="button"
                          className="pp-btn acc self-end min-h-[38px] px-4 text-xs"
                          onClick={() => {
                            if (currentRequest?.id) {
                              sessionStorage.setItem(`pp_locked_${currentRequest.id}`, key);
                            }
                            setLockedOfferKey(key);
                            setSelectedOfferKey(key);
                          }}
                        >
                          Accept offer
                        </button>
                      )}
                    </div>
                  );
                })
              )}

              {(lockedOfferKey || currentRequest?.acceptedSupplierId) && selectedOffer && (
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
          </>
        )}
      </div>
    </PageShell>
  );
}
