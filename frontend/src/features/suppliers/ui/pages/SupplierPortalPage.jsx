import { useState } from 'react';
import { CheckCircle2, FileSpreadsheet, NotebookPen, Plus } from 'lucide-react';
import { PageShell } from '../../../../shared/components/PageShell.jsx';
import { ErrorMessage, Spinner } from '../../../../shared/components/Feedback.jsx';
import { StatusChip } from '../../../../shared/components/StatusChip.jsx';
import { useSupplierPortal } from '../../hooks/useSupplierPortal.js';

export function SupplierPortalPage() {
  const {
    suppliers,
    selectedSupplierId,
    portal,
    draftRows,
    status,
    busy,
    error,
    loadPortal,
    changeSupplier,
    confirmStock,
    addListing,
    uploadCsv,
    respondToPing,
    digitizeRegister,
    publishDraftRows,
  } = useSupplierPortal();

  const [partNumber, setPartNumber] = useState('6205-2RS');
  const [displayName, setDisplayName] = useState('SKF 6205-2RS Bearing');
  const [quantity, setQuantity] = useState(5);
  const [condition, setCondition] = useState('New');
  const [priceInr, setPriceInr] = useState(390);
  const [csvText, setCsvText] = useState(
    'partNumber,displayName,quantity,condition,priceInr\nA-42,Fenner A-42 Belt,8,New,290\nM18-PNP-NO,M18 Proximity Sensor,3,Refurbished,750',
  );

  const handleManualAdd = async (e) => {
    e.preventDefault();
    await addListing({
      partNumber,
      displayName,
      quantity: Number(quantity),
      condition,
      priceInr: Number(priceInr),
    });
  };

  const handleCsvSubmit = async (e) => {
    e.preventDefault();
    await uploadCsv(csvText);
  };

  const supplier = portal?.supplier;
  const listings = portal?.listings || [];
  const inbox = portal?.inbox || [];

  return (
    <PageShell
      rightSlot={
        <div className="flex flex-wrap items-center gap-2.5">
          <label htmlFor="sup-select" className="pp-eyebrow">
            Active supplier
          </label>
          <select
            id="sup-select"
            className="pp-input min-h-[40px] w-auto py-1 text-sm"
            value={selectedSupplierId}
            onChange={(e) => changeSupplier(e.target.value)}
          >
            {suppliers.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} (Trust {s.trust.score})
              </option>
            ))}
          </select>
        </div>
      }
    >
      <div className="flex flex-col gap-6">
        <ErrorMessage message={error} onRetry={() => loadPortal(selectedSupplierId)} />

        {status === 'loading' && !portal ? (
          <div className="pp-card flex justify-center p-10">
            <Spinner label="Loading supplier portal..." />
          </div>
        ) : (
          <>
            {/* SUPPLIER TRUST HEADER */}
            {supplier && (
              <section className="pp-card flex flex-wrap items-center justify-between gap-5 p-6">
                <div>
                  <span className="pp-eyebrow">Supplier portal · {supplier.area}</span>
                  <h1 className="pp-disp mt-1 text-2xl md:text-3xl">{supplier.name}</h1>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <StatusChip variant="n">{supplier.type}</StatusChip>
                    {supplier.isNew && <StatusChip variant="b">New supplier (neutral 50)</StatusChip>}
                    {supplier.trust.isStale && (
                      <StatusChip variant="r">Stale stock detected</StatusChip>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-6 rounded-2xl bg-[#F4F5F8] px-5 py-4">
                  <div>
                    <span className="pp-eyebrow">Trust score</span>
                    <div className="pp-disp text-4xl">{supplier.trust.score}</div>
                  </div>
                  <div className="pp-mono flex flex-col gap-1 text-xs text-[#4A5060]">
                    <span>Freshness (40%): {supplier.trust.freshness}</span>
                    <span>Reply speed (30%): {supplier.trust.responsiveness}</span>
                    <span>Accuracy (30%): {supplier.trust.accuracy}</span>
                  </div>
                </div>
              </section>
            )}

            {/* ANONYMOUS PING INBOX */}
            <section className="pp-card flex flex-col gap-4 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="pp-disp text-xl">Incoming anonymous pings</h2>
                <StatusChip variant="n">{inbox.length} ping(s)</StatusChip>
              </div>

              {inbox.length === 0 ? (
                <p className="text-sm text-[#4A5060]">
                  No active pings for {supplier?.name}. Dispatch an emergency request on the Request
                  screen to see anonymous pings appear here.
                </p>
              ) : (
                <div className="grid gap-3 md:grid-cols-2">
                  {inbox.map((ping) => (
                    <div
                      key={ping.requestId}
                      className="flex flex-col gap-3 rounded-2xl border border-[#E3E6EC] p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="pp-mono text-sm font-semibold">
                          {ping.canonicalPartNumber} · qty {ping.quantity}
                        </span>
                        <StatusChip
                          variant={
                            ping.pingStatus === 'accepted'
                              ? 'g'
                              : ping.pingStatus === 'pending'
                                ? 'b'
                                : 'r'
                          }
                        >
                          {ping.pingStatus}
                        </StatusChip>
                      </div>
                      <div className="text-xs text-[#4A5060]">
                        Ring {ping.ring} · {ping.roughDistance} · Urgency: {ping.urgency}
                      </div>
                      <div
                        className={`rounded-xl px-3 py-2 text-xs ${
                          ping.requester.revealed ? 'bg-[#FFF1A8]' : 'bg-[#F4F5F8]'
                        }`}
                      >
                        <b>Requester:</b> {ping.requester.name}
                        {ping.requester.revealed && (
                          <div className="pp-mono mt-1">
                            {ping.requester.contactName} · {ping.requester.phone}
                          </div>
                        )}
                      </div>
                      {ping.pingStatus === 'pending' && (
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            disabled={busy}
                            className="pp-btn acc min-h-[38px] px-4 text-xs"
                            onClick={() => respondToPing(ping.requestId, 'accept')}
                          >
                            Accept & reveal
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            className="pp-btn min-h-[38px] px-3 text-xs"
                            onClick={() => respondToPing(ping.requestId, 'decline')}
                          >
                            Decline
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            className="pp-btn min-h-[38px] px-3 text-xs"
                            onClick={() => respondToPing(ping.requestId, 'not_in_stock')}
                          >
                            Out of stock
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* INVENTORY LIST + ONE-TAP CONFIRM */}
            <section className="pp-card flex flex-col gap-4 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="pp-disp text-xl">Inventory & one-tap verification</h2>
                <span className="pp-eyebrow">{listings.length} listing(s)</span>
              </div>

              <div className="flex flex-col">
                {listings.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E3E6EC] py-3"
                  >
                    <div className="flex flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="pp-mono font-semibold">{item.displayName}</span>
                        <StatusChip variant="n">{item.condition}</StatusChip>
                        {item.trust.isStale && <StatusChip variant="r">Stale</StatusChip>}
                      </div>
                      <span className="pp-mono text-xs text-[#4A5060]">
                        {item.partNumber} · qty {item.quantity} · ₹{item.priceInr} · Trust{' '}
                        {item.trust.score} ({item.trust.daysSinceVerified}d old)
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      className="pp-btn min-h-[38px] px-4 text-xs"
                      onClick={() => confirmStock(item.id)}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#06704A]" aria-hidden="true" />
                      Confirm stock now
                    </button>
                  </div>
                ))}
              </div>
            </section>

            {/* ONBOARDING: PAPER REGISTER DIGITIZER + MANUAL + CSV */}
            <div className="grid gap-6 lg:grid-cols-2">
              <section className="pp-card flex flex-col gap-4 p-6">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="pp-eyebrow">Paper-record onboarding</span>
                    <h3 className="pp-disp mt-1 text-lg">Handwritten register digitizer</h3>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    className="pp-btn acc min-h-[40px] px-4 text-xs"
                    onClick={digitizeRegister}
                  >
                    <NotebookPen className="h-3.5 w-3.5" aria-hidden="true" />
                    Digitize sample register
                  </button>
                </div>

                <div
                  className="rounded-xl border border-[#E3E6EC] p-4"
                  style={{
                    backgroundColor: '#fff',
                    backgroundImage: 'repeating-linear-gradient(#fff 0 31px, #CFE0F5 31px 32px)',
                  }}
                >
                  <div className="pp-hand text-2xl leading-[32px] text-[#1F3A8A]">
                    Stock register · Bhosari
                    <br />
                    6204-2RS ..... 10 · B-52 belt ..... 6
                    <br />
                    M12 sensor ..... 2 · Gate valve 2in .. 1
                  </div>
                </div>

                {draftRows.length > 0 && (
                  <div className="flex flex-col gap-2 rounded-2xl bg-[#F4F5F8] p-4">
                    <div className="flex items-center justify-between">
                      <b className="text-sm">Draft inventory to confirm</b>
                      <button
                        type="button"
                        disabled={busy}
                        className="pp-btn ink min-h-[36px] px-4 text-xs"
                        onClick={publishDraftRows}
                      >
                        Confirm & publish {draftRows.length} rows
                      </button>
                    </div>
                    {draftRows.map((row) => (
                      <div key={row.partNumber} className="pp-row text-xs">
                        <span className="pp-mono">
                          {row.partNumber} · {row.displayName} · qty {row.quantity}
                        </span>
                        <StatusChip variant={row.confidence === 'Clear' ? 'g' : 'b'}>
                          {row.confidence}
                        </StatusChip>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="pp-card flex flex-col gap-5 p-6">
                <form onSubmit={handleManualAdd} className="flex flex-col gap-3">
                  <h3 className="pp-disp text-lg">Add part manually</h3>
                  <div className="grid grid-cols-2 gap-2.5">
                    <input
                      aria-label="Part number"
                      className="pp-input"
                      value={partNumber}
                      onChange={(e) => setPartNumber(e.target.value)}
                      placeholder="Part number"
                      required
                    />
                    <input
                      aria-label="Display name"
                      className="pp-input"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Description"
                      required
                    />
                    <input
                      aria-label="Quantity"
                      type="number"
                      min={0}
                      className="pp-input"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      required
                    />
                    <select
                      aria-label="Condition"
                      className="pp-input"
                      value={condition}
                      onChange={(e) => setCondition(e.target.value)}
                    >
                      <option value="New">New</option>
                      <option value="Refurbished">Refurbished</option>
                      <option value="Used">Used</option>
                    </select>
                  </div>
                  <div className="flex gap-2.5">
                    <input
                      aria-label="Price INR"
                      type="number"
                      min={0}
                      className="pp-input flex-1"
                      value={priceInr}
                      onChange={(e) => setPriceInr(e.target.value)}
                      placeholder="Price INR"
                      required
                    />
                    <button type="submit" disabled={busy} className="pp-btn acc">
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      Add stock
                    </button>
                  </div>
                </form>

                <form onSubmit={handleCsvSubmit} className="flex flex-col gap-2.5 border-t border-[#E3E6EC] pt-4">
                  <h3 className="pp-disp text-lg">CSV / Excel paste upload</h3>
                  <textarea
                    aria-label="CSV stock rows"
                    rows={3}
                    className="pp-mono w-full rounded-2xl border border-[#D5D9E1] p-3 text-xs"
                    value={csvText}
                    onChange={(e) => setCsvText(e.target.value)}
                  />
                  <button type="submit" disabled={busy} className="pp-btn self-start min-h-[40px] px-4 text-xs">
                    <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
                    Import CSV rows
                  </button>
                </form>
              </section>
            </div>
          </>
        )}
      </div>
    </PageShell>
  );
}
