import { Link } from 'react-router';
import { ArrowRight, Camera, Check, Clock, Lock, Radio } from 'lucide-react';
import { Brand } from '../../../../shared/components/Brand.jsx';
import { StatusChip } from '../../../../shared/components/StatusChip.jsx';

export function LandingPage() {
  return (
    <div className="min-h-dvh bg-white text-[#12141C]">
      {/* NAV */}
      <header className="border-b border-[#E3E6EC]/60">
        <div className="mx-auto flex min-h-[84px] max-w-[1200px] flex-wrap items-center justify-between gap-4 px-5 py-3 md:px-7">
          <Link to="/" aria-label="PartPulse home" className="no-underline">
            <Brand size={40} />
          </Link>
          <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
            <a className="pp-nav-a" href="#how">How it works</a>
            <a className="pp-nav-a" href="#ranking">Ranking</a>
            <a className="pp-nav-a" href="#trust">Trust</a>
            <a className="pp-nav-a" href="#suppliers">For suppliers</a>
            <Link className="pp-nav-a" to="/whatsapp">WhatsApp sim</Link>
          </nav>
          <div className="flex items-center gap-2.5">
            <Link to="/supplier" className="pp-btn min-h-[44px] px-4 text-sm no-underline">
              Supplier portal
            </Link>
            <Link to="/request" className="pp-btn ink min-h-[44px] px-5 text-sm no-underline">
              Send urgent request
            </Link>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="py-10 md:py-16">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-12 px-5 md:px-7">
          <div className="flex min-w-[300px] flex-1 flex-col gap-7">
            <StatusChip variant="n" className="self-start">
              Pilot area · MIDC / MIHAN
            </StatusChip>
            <h1 className="pp-disp text-[clamp(2.5rem,5.8vw,4.9rem)]">
              A line is down. The part is <span className="pp-hl">3 km</span> away.
            </h1>
            <p className="max-w-[540px] text-lg leading-relaxed text-[#4A5060]">
              PartPulse asks nearby suppliers in widening rings, keeps your name hidden until
              someone accepts, and ranks every answer by when your line can restart.
            </p>
            <div className="flex flex-wrap gap-3.5">
              <Link to="/request" className="pp-btn acc no-underline">
                Send an urgent request
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a href="#how" className="pp-btn no-underline">
                See how a request runs
              </a>
            </div>
            <div className="flex flex-wrap gap-x-7 gap-y-3 text-sm font-medium">
              <span className="inline-flex items-center gap-2">
                <Check className="h-4 w-4 text-[#06704A]" strokeWidth={2.6} aria-hidden="true" />
                Works with paper records
              </span>
              <span className="inline-flex items-center gap-2">
                <Check className="h-4 w-4 text-[#06704A]" strokeWidth={2.6} aria-hidden="true" />
                Anonymous until accepted
              </span>
              <span className="inline-flex items-center gap-2">
                <Check className="h-4 w-4 text-[#06704A]" strokeWidth={2.6} aria-hidden="true" />
                Ranked by restart time
              </span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[540px] flex-1">
            <svg
              viewBox="0 0 560 560"
              role="img"
              aria-label="Search rings at 5, 15 and 30 kilometres around a factory"
              className="block h-auto w-full"
            >
              <circle cx="280" cy="280" r="250" fill="#FFF1A8" opacity="0.55" />
              <circle cx="280" cy="280" r="150" fill="#FFF1A8" opacity="0.9" />
              <circle cx="280" cy="280" r="62" fill="#FFD100" />
              <circle
                cx="280"
                cy="280"
                r="250"
                fill="none"
                stroke="#12141C"
                strokeOpacity="0.45"
                strokeWidth="1.5"
                strokeDasharray="2 7"
                strokeLinecap="round"
              />
              <circle
                cx="280"
                cy="280"
                r="150"
                fill="none"
                stroke="#12141C"
                strokeOpacity="0.6"
                strokeWidth="1.5"
                strokeDasharray="7 6"
              />
              <circle cx="280" cy="280" r="62" fill="none" stroke="#12141C" strokeWidth="2" />
              <circle className="pp-r" cx="280" cy="280" r="250" fill="none" stroke="#12141C" strokeWidth="2.5" />
              <circle className="pp-r pp-r2" cx="280" cy="280" r="250" fill="none" stroke="#12141C" strokeWidth="2.5" />
              <circle className="pp-r pp-r3" cx="280" cy="280" r="250" fill="none" stroke="#12141C" strokeWidth="2.5" />
              <g fontFamily="JetBrains Mono, monospace" fontSize="12" fill="#4A5060">
                <text x="292" y="22">30 km</text>
                <text x="292" y="122">15 km</text>
                <text x="292" y="210">5 km</text>
              </g>
              <line x1="280" y1="280" x2="318" y2="246" stroke="#06704A" strokeWidth="3" strokeLinecap="round" />
              <rect x="310" y="238" width="16" height="16" rx="4" fill="#06704A" stroke="#fff" strokeWidth="2.5" />
              <rect x="182" y="362" width="16" height="16" rx="4" fill="#C42B31" stroke="#fff" strokeWidth="2.5" />
              <rect x="412" y="142" width="16" height="16" rx="4" fill="#1F4FD8" stroke="#fff" strokeWidth="2.5" />
              <rect x="102" y="172" width="16" height="16" rx="4" fill="#B9BFCC" stroke="#fff" strokeWidth="2.5" />
              <rect x="437" y="357" width="16" height="16" rx="4" fill="#B9BFCC" stroke="#fff" strokeWidth="2.5" />
              <circle cx="280" cy="280" r="11" fill="#12141C" stroke="#fff" strokeWidth="3.5" />
            </svg>
            <div className="absolute left-0 top-[4%] flex max-w-[62%] flex-col gap-1 rounded-[18px] border border-[#E3E6EC] bg-white px-4 py-3 shadow-lg">
              <span className="pp-mono text-[11px] tracking-[0.06em] text-[#4A5060]">
                RING 1 · 0 TO 5 KM
              </span>
              <b className="text-[15px]">3 suppliers asked</b>
              <span className="text-xs text-[#4A5060]">Next ring opens in 4 min</span>
            </div>
            <div className="absolute bottom-[5%] right-0 flex max-w-[65%] flex-col gap-1 rounded-[18px] border border-[#E3E6EC] bg-white px-4 py-3 shadow-lg">
              <span className="pp-mono text-[11px] tracking-[0.06em] text-[#06704A]">
                ● ACCEPTED · 3 KM
              </span>
              <b className="text-[15px]">Line restarts in about 2 h 40 min</b>
            </div>
          </div>
        </div>
      </section>

      {/* HAZARD STRIPE */}
      <div
        aria-hidden="true"
        className="h-3.5"
        style={{
          background: 'repeating-linear-gradient(-45deg, #FFD100 0 14px, #12141C 14px 28px)',
        }}
      />

      {/* POSITIONING */}
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-[1200px] px-5 md:px-7">
          <p className="pp-disp-n max-w-[1000px] text-[clamp(1.6rem,3.2vw,2.75rem)] leading-tight">
            Marketplaces tell you who lists a part. PartPulse tells you{' '}
            <span className="pp-hl">the fastest verified way to restart your line</span>, even when
            the exact part is not nearby and the records are on paper.
          </p>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="bg-[#F4F5F8] py-16 md:py-24">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-10 px-5 md:px-7">
          <div className="flex max-w-[720px] flex-col gap-4">
            <span className="pp-eyebrow">How a request runs</span>
            <h2 className="pp-disp text-[clamp(2rem,4.2vw,3.5rem)]">One request. Three rings.</h2>
            <p className="text-lg leading-relaxed text-[#4A5060]">
              From breakdown to a confirmed supplier in four steps. Steps 2 to 4 repeat at wider
              radii until someone says yes.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: 'Step 01',
                title: 'Describe or photograph',
                body: 'Type a part number, or photograph the broken part or its nameplate. PartPulse reads the spec and finds exact matches and safe substitutes.',
                Icon: Camera,
              },
              {
                step: 'Step 02',
                title: 'Ripple outward',
                body: 'Suppliers within 5 km are asked first. If nobody accepts in the set time, the search widens to 15 km, then 30 km.',
                Icon: Radio,
              },
              {
                step: 'Step 03',
                title: 'Stay anonymous',
                body: 'Suppliers see the part, quantity and rough distance. Your name and phone stay hidden until one of them accepts.',
                Icon: Lock,
              },
              {
                step: 'Step 04',
                title: 'Restart the line',
                body: 'Accepted offers are ranked by estimated restart time. Pick one, confirm delivery, and trust scores update on both sides.',
                Icon: Clock,
              },
            ].map((item) => {
              const StepIcon = item.Icon;
              return (
                <div key={item.step} className="pp-card flex flex-col gap-3.5 p-6">
                  <div className="flex items-center justify-between gap-3">
                    <span className="grid h-14 w-14 place-items-center rounded-[18px] bg-[#FFD100]">
                      <StepIcon className="h-7 w-7 text-[#12141C]" strokeWidth={1.9} aria-hidden="true" />
                    </span>
                    <span className="pp-eyebrow">{item.step}</span>
                  </div>
                  <h3 className="pp-disp-n text-xl">{item.title}</h3>
                  <p className="text-[15px] leading-relaxed text-[#4A5060]">{item.body}</p>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-6 rounded-[28px] bg-[#FFF1A8] px-7 py-6">
            <h3 className="pp-disp-n min-w-[260px] flex-1 text-2xl">
              If all three rings come back empty
            </h3>
            <p className="min-w-[300px] flex-[2] text-base leading-relaxed text-[#12141C]">
              PartPulse suggests the nearest repair or rebuild shop, a machine shop that can
              fabricate the part, or an idle machine nearby that could be cannibalised.
            </p>
          </div>
        </div>
      </section>

      {/* TRUST & PRIVACY */}
      <section id="trust" className="py-16 md:py-24">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-10 px-5 md:px-7">
          <div className="flex max-w-[720px] flex-col gap-4">
            <span className="pp-eyebrow">Trust and privacy</span>
            <h2 className="pp-disp text-[clamp(2rem,4.2vw,3.5rem)]">
              Trust you can read at a glance.
            </h2>
            <p className="text-lg leading-relaxed text-[#4A5060]">
              Competitors share one network, so nobody learns who broke down. Stale stock loses
              rank until it is confirmed again.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="pp-card flex flex-col gap-5 p-7">
              <h3 className="pp-disp-n text-2xl">Trust score</h3>
              <div className="pp-mono text-lg font-medium">T = 0.40 F + 0.30 R + 0.30 A</div>
              <div className="flex h-3.5 gap-1" aria-hidden="true">
                <i className="flex-[40] rounded-l-full rounded-r bg-[#12141C]" />
                <i className="flex-[30] rounded bg-[#1F4FD8]" />
                <i className="flex-[30] rounded-l rounded-r-full bg-[#FFD100]" />
              </div>
              <div className="flex flex-col">
                <div className="pp-row items-start">
                  <div>
                    <b>F · Freshness</b>
                    <p className="text-sm text-[#4A5060]">
                      How recently stock was confirmed. Decays toward zero over ~30 days.
                    </p>
                  </div>
                  <span className="pp-mono text-sm font-semibold">40%</span>
                </div>
                <div className="pp-row items-start">
                  <div>
                    <b>R · Responsiveness</b>
                    <p className="text-sm text-[#4A5060]">
                      Median reply time to pings. A reply within 5 minutes scores 100.
                    </p>
                  </div>
                  <span className="pp-mono text-sm font-semibold">30%</span>
                </div>
                <div className="pp-row items-start">
                  <div>
                    <b>A · Accuracy</b>
                    <p className="text-sm text-[#4A5060]">
                      Share of accepted requests where the part was really there.
                    </p>
                  </div>
                  <span className="pp-mono text-sm font-semibold">30%</span>
                </div>
              </div>
            </div>

            <div className="pp-card flex flex-col gap-5 p-7">
              <h3 className="pp-disp-n text-2xl">Anonymous until accepted</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1 rounded-[20px] border border-[#E3E6EC] p-4">
                  <span className="pp-eyebrow pb-2">What a supplier sees</span>
                  <div className="pp-row text-sm"><span className="text-[#4A5060]">Part</span><b>Bearing 6204</b></div>
                  <div className="pp-row text-sm"><span className="text-[#4A5060]">Quantity</span><b>4</b></div>
                  <div className="pp-row text-sm"><span className="text-[#4A5060]">Distance</span><b>About 3 km</b></div>
                  <div className="pp-row text-sm"><span className="text-[#4A5060]">Requester</span><StatusChip variant="n">Hidden</StatusChip></div>
                </div>
                <div className="flex flex-col gap-1 rounded-[20px] border border-[#12141C] bg-[#FFF1A8] p-4">
                  <span className="pp-eyebrow pb-2 text-[#12141C]">After they accept</span>
                  <div className="pp-row border-[#12141C]/15 text-sm"><span>Part</span><b>Bearing 6204</b></div>
                  <div className="pp-row border-[#12141C]/15 text-sm"><span>Quantity</span><b>4</b></div>
                  <div className="pp-row border-[#12141C]/15 text-sm"><span>Distance</span><b>About 3 km</b></div>
                  <div className="pp-row border-[#12141C]/15 text-sm"><span>Requester</span><StatusChip variant="g">Name & phone</StatusChip></div>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-[#4A5060]">
                The supplier API never returns your factory name or phone until the request status is
                accepted. Competitors never learn each other&apos;s breakdowns.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SUPPLIERS / PAPER REGISTER */}
      <section id="suppliers" className="bg-[#F4F5F8] py-16 md:py-24">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-12 px-5 md:px-7">
          <div className="flex min-w-[300px] flex-1 flex-col gap-5">
            <span className="pp-eyebrow">For suppliers</span>
            <h2 className="pp-disp text-[clamp(2rem,4vw,3.4rem)]">
              Records on paper? Start there.
            </h2>
            <p className="text-lg leading-relaxed text-[#4A5060]">
              Photograph a handwritten stock register. PartPulse turns it into a draft inventory,
              and you confirm each line before it goes live.
            </p>
            <div className="flex flex-col text-sm font-medium">
              <div className="pp-row justify-start gap-3"><Check className="h-4 w-4 text-[#06704A]" /> Upload a CSV or Excel sheet</div>
              <div className="pp-row justify-start gap-3"><Check className="h-4 w-4 text-[#06704A]" /> Add parts by hand, with condition and quantity</div>
              <div className="pp-row justify-start gap-3"><Check className="h-4 w-4 text-[#06704A]" /> Update stock with one tap, accept or decline by WhatsApp</div>
            </div>
            <div className="pt-2">
              <Link to="/supplier" className="pp-btn acc no-underline">
                Open Supplier Portal
              </Link>
            </div>
          </div>

          <div className="flex min-w-[300px] flex-1 flex-wrap items-center justify-center gap-6 rounded-[32px] bg-white p-7 border border-[#E3E6EC]">
            <div
              className="w-[240px] -rotate-2 rounded-lg border border-[#E3E6EC] p-5 shadow-xl"
              style={{
                backgroundColor: '#fff',
                backgroundImage: 'repeating-linear-gradient(#fff 0 35px, #CFE0F5 35px 36px)',
              }}
            >
              <div className="pp-hand text-[26px] leading-[36px] text-[#1F3A8A]">
                Stock register
                <br />
                6204-2RS ..... 10
                <br />
                B-52 belt ..... 6
                <br />
                M12 sensor ..... 2
                <br />
                Gate valve 2in .. 1
              </div>
            </div>

            <div className="flex min-w-[230px] flex-1 flex-col gap-1.5 rounded-[22px] border border-[#E3E6EC] bg-[#F4F5F8] p-5">
              <div className="flex items-center justify-between pb-2">
                <b>Draft inventory</b>
                <span className="pp-eyebrow">Example</span>
              </div>
              <div className="pp-row text-xs"><span className="pp-mono font-medium">6204-2RS · 10</span><StatusChip variant="g">Clear</StatusChip></div>
              <div className="pp-row text-xs"><span className="pp-mono font-medium">B-52 belt · 6</span><StatusChip variant="g">Clear</StatusChip></div>
              <div className="pp-row text-xs"><span className="pp-mono font-medium">M12 sensor · 2</span><StatusChip variant="b">Check</StatusChip></div>
              <div className="pp-row text-xs"><span className="pp-mono font-medium">Gate valve 2 in · 1</span><StatusChip variant="g">Clear</StatusChip></div>
            </div>
          </div>
        </div>
      </section>

      {/* GROWTH ROADMAP */}
      <section className="py-16 md:py-24">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-10 px-5 md:px-7">
          <div className="flex flex-col gap-3">
            <span className="pp-eyebrow">Where it is going</span>
            <h2 className="pp-disp text-[clamp(2rem,4.2vw,3.5rem)]">
              Starts in one area. Grows by cluster.
            </h2>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            <div className="pp-card flex flex-col gap-3 border-2 border-[#12141C] p-6">
              <StatusChip variant="g" className="self-start">Now</StatusChip>
              <h3 className="pp-disp-n text-xl">One industrial area</h3>
              <p className="text-sm leading-relaxed text-[#4A5060]">
                5 factories and 8 suppliers within 30 km, starting with the MIDC Pune / MIHAN pilot.
              </p>
            </div>
            <div className="pp-card flex flex-col gap-3 p-6">
              <StatusChip variant="b" className="self-start">Next</StatusChip>
              <h3 className="pp-disp-n text-xl">Pooled spares</h3>
              <p className="text-sm leading-relaxed text-[#4A5060]">
                Factories in a cluster share idle stock before anyone has a breakdown.
              </p>
            </div>
            <div className="pp-card flex flex-col gap-3 p-6">
              <StatusChip variant="n" className="self-start">Later</StatusChip>
              <h3 className="pp-disp-n text-xl">More areas</h3>
              <p className="text-sm leading-relaxed text-[#4A5060]">
                Part runners for last-mile delivery and Hindi and Marathi voice notes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#FFD100] py-16 md:py-24">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start gap-7 px-5 md:px-7">
          <h2 className="pp-disp max-w-[900px] text-[clamp(2.2rem,5.2vw,4.4rem)]">
            Next time a line stops, start at 5 km.
          </h2>
          <div className="flex flex-wrap gap-3.5">
            <Link to="/request" className="pp-btn ink no-underline">
              Send an urgent request
            </Link>
            <Link to="/supplier" className="pp-btn no-underline">
              Register your stock
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[#E3E6EC] bg-white">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-5 py-8 md:px-7">
          <Brand size={30} />
          <p className="text-sm text-[#4A5060]">
            Built for the hackathon problem &ldquo;The Missing Spare Part&rdquo;.
          </p>
          <div className="flex gap-6">
            <Link className="pp-nav-a" to="/request">Request screen</Link>
            <Link className="pp-nav-a" to="/supplier">Supplier portal</Link>
            <Link className="pp-nav-a" to="/whatsapp">WhatsApp sim</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
