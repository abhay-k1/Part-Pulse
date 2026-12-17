import { useEffect, useState } from 'react';
import { Send } from 'lucide-react';
import { createHttpClient } from '../../../../shared/api/httpClient.js';
import { PageShell } from '../../../../shared/components/PageShell.jsx';
import { ErrorMessage } from '../../../../shared/components/Feedback.jsx';
import { StatusChip } from '../../../../shared/components/StatusChip.jsx';

const client = createHttpClient();

export function WhatsappPage() {
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [supplierId, setSupplierId] = useState('sup-kulkarni');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);

  const loadFeed = async () => {
    try {
      const res = await client.get('/requests/whatsapp/feed');
      setMessages(res.data.messages || []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    let active = true;
    client
      .get('/requests/whatsapp/feed')
      .then((res) => {
        if (active) setMessages(res.data.messages || []);
      })
      .catch((err) => {
        if (active) setError(err.message);
      });
    return () => {
      active = false;
    };
  }, []);

  const sendMessage = async (text) => {
    if (!text.trim()) return;
    setSending(true);
    setError(null);
    try {
      const res = await client.post('/requests/whatsapp/messages', {
        text,
        supplierId,
      });
      setMessages(res.data.messages || []);
      setDraft('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <PageShell
      rightSlot={
        <div className="flex items-center gap-2">
          <StatusChip variant="g">WhatsApp Bot Simulation</StatusChip>
        </div>
      }
    >
      <div className="mx-auto flex max-w-[760px] flex-col gap-5">
        <ErrorMessage message={error} onRetry={loadFeed} />

        <div className="pp-card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#06704A] px-6 py-4 text-white">
            <div>
              <h1 className="pp-disp text-xl">PartPulse WhatsApp Bridge</h1>
              <p className="text-xs text-white/80">
                Simulated supplier chat · Replies update the live Request Dashboard
              </p>
            </div>
            <select
              aria-label="Acting supplier"
              className="rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white"
              value={supplierId}
              onChange={(e) => setSupplierId(e.target.value)}
            >
              <option value="sup-kulkarni" className="text-[#12141C]">
                Kulkarni Bearing House (3 km)
              </option>
              <option value="sup-ganesh" className="text-[#12141C]">
                Shree Ganesh Spares (6 km)
              </option>
              <option value="sup-apex" className="text-[#12141C]">
                Apex Industrial Mart (9 km)
              </option>
            </select>
          </div>

          <div className="flex max-h-[420px] min-h-[280px] flex-col gap-3 overflow-y-auto bg-[#ECE5DD] p-5">
            {messages.map((msg) => {
              const isSupplier = msg.sender === 'supplier';
              return (
                <div
                  key={msg.id}
                  className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                    isSupplier
                      ? 'self-end bg-[#DCF8C6] text-[#12141C]'
                      : 'self-start bg-white text-[#12141C]'
                  }`}
                >
                  <div className="pp-mono mb-1 text-[10px] uppercase tracking-wider text-[#4A5060]">
                    {isSupplier ? 'Supplier reply' : 'PartPulse Bot'}
                  </div>
                  <div>{msg.text}</div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-2 border-t border-[#E3E6EC] bg-white px-5 py-3">
            {['ACCEPT', 'DECLINE', 'OUT OF STOCK'].map((cmd) => (
              <button
                key={cmd}
                type="button"
                disabled={sending}
                onClick={() => sendMessage(cmd)}
                className="pp-btn min-h-[36px] px-4 text-xs"
              >
                {cmd}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(draft);
            }}
            className="flex gap-2.5 border-t border-[#E3E6EC] bg-[#F4F5F8] p-4"
          >
            <input
              aria-label="WhatsApp message"
              className="pp-input flex-1"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Type ACCEPT, DECLINE, or a note..."
            />
            <button type="submit" disabled={sending} className="pp-btn acc">
              <Send className="h-4 w-4" aria-hidden="true" />
              Send
            </button>
          </form>
        </div>
      </div>
    </PageShell>
  );
}
