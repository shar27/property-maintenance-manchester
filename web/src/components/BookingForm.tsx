import { useEffect, useRef, useState, type FormEvent } from "react";
import { PHONE, TEL } from "../content";
import { foundVia } from "../attribution";

/** Shown before the portal answers. The portal sets the real price and is what actually charges it. */
const PRICE = "£140";
const NOTICE_DAYS = 2;

interface Card {
  attach: (el: HTMLElement) => Promise<void>;
  tokenize: (details: object) => Promise<{ status: string; token?: string }>;
  destroy: () => Promise<boolean>;
}
declare global {
  interface Window {
    Square?: { payments: (app: string, location: string) => { card: () => Promise<Card> } };
  }
}
type Config = { enabled: false } | { enabled: true; pricePence: number; square: { applicationId: string; locationId: string; production: boolean } };

function loadSquare(production: boolean) {
  if (window.Square) return Promise.resolve();
  return new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = `https://${production ? "" : "sandbox."}web.squarecdn.com/v1/square.js`;
    s.onload = () => resolve();
    s.onerror = () => {
      s.remove();
      reject(new Error("Square did not load"));
    };
    document.head.appendChild(s);
  });
}

const newKey = () => crypto.randomUUID();

export function BookingForm({ idp }: { idp: string }) {
  const [config, setConfig] = useState<Config | null>(null);
  const [keys, setKeys] = useState("collect");
  const [frequency, setFrequency] = useState("once");
  const [card, setCard] = useState<Card | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  const [minDate, setMinDate] = useState("");
  const cardBox = useRef<HTMLDivElement>(null);
  const attempt = useRef("");

  useEffect(() => {
    setMinDate(new Date(Date.now() + NOTICE_DAYS * 864e5).toLocaleDateString("en-CA"));
    fetch("/api/booking")
      .then((r) => r.json())
      .then(setConfig)
      .catch(() => setConfig({ enabled: false }));
  }, []);

  useEffect(() => {
    if (!config?.enabled || reference) return;
    let live = true;
    let made: Card | null = null;
    const { applicationId, locationId, production } = config.square;
    loadSquare(production)
      .then(() => window.Square!.payments(applicationId, locationId).card())
      .then(async (c) => {
        if (!live || !cardBox.current) return void c.destroy();
        made = c;
        await c.attach(cardBox.current);
        setCard(c);
      })
      .catch(() => live && setError("The card form couldn’t load. Please refresh the page."));
    return () => {
      live = false;
      setCard(null);
      void made?.destroy();
    };
  }, [config, reference]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!card || !config?.enabled) return;
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setSending(true);
    setError("");
    try {
      const result = await card.tokenize({
        amount: (config.pricePence / 100).toFixed(2),
        currencyCode: "GBP",
        intent: "CHARGE",
        customerInitiated: true,
        sellerKeyedIn: false,
        billingContact: { email: data.email, postalCode: data.postcode },
      });
      if (result.status !== "OK") throw new Error("Please check your card details.");
      attempt.current ||= newKey();
      const r = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, found_via: foundVia(), source_id: result.token, key: attempt.current }),
      });
      const body = (await r.json().catch(() => ({}))) as { reference?: string; error?: string };
      if (r.ok && body.reference) return setReference(body.reference);
      if (r.status === 402 || r.status === 400) attempt.current = ""; // nothing was taken, so the next try is a new one
      throw new Error(body.error || "Something went wrong.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSending(false);
    }
  }

  if (reference)
    return (
      <div role="status">
        <h2>Booked. Thank you.</h2>
        <p>
          Your reference is <strong>{reference}</strong>. We’ve emailed your confirmation and receipt.
        </p>
      </div>
    );

  if (config && !config.enabled)
    return (
      <p>
        Online booking isn’t available just now. Please call us on <a href={`tel:${TEL}`}>{PHONE}</a>.
      </p>
    );

  const price = config?.enabled ? `£${(config.pricePence / 100).toFixed(0)}` : PRICE;

  return (
    <form onSubmit={onSubmit} autoComplete="on">
      <h2>Book a property inspection</h2>
      <p className="sub">{price} per visit. Greater Manchester only.</p>
      <div className="field">
        <label htmlFor={`${idp}-a`}>Property address</label>
        <input id={`${idp}-a`} name="address" required minLength={5} autoComplete="street-address" />
      </div>
      <div className="row two">
        <div className="field">
          <label htmlFor={`${idp}-pc`}>Postcode</label>
          <input id={`${idp}-pc`} name="postcode" required autoComplete="postal-code" />
        </div>
        <div className="field">
          <label htmlFor={`${idp}-f`}>How often</label>
          <select id={`${idp}-f`} name="frequency" value={frequency} onChange={(e) => setFrequency(e.target.value)}>
            <option value="once">One-off</option>
            <option value="weekly">Every week</option>
            <option value="fortnightly">Every 2 weeks</option>
            <option value="monthly">Every month</option>
          </select>
        </div>
      </div>
      <div className="field">
        <label htmlFor={`${idp}-d`}>{frequency === "once" ? "Visit date" : "First visit date"}</label>
        <input id={`${idp}-d`} name="first_date" type="date" required min={minDate} />
      </div>
      <div className="field">
        <label htmlFor={`${idp}-k`}>Keys</label>
        <select id={`${idp}-k`} name="key_method" value={keys} onChange={(e) => setKeys(e.target.value)}>
          <option value="collect">Pick up the keys from me</option>
          <option value="deliver">I’ll deliver the keys to you</option>
          <option value="lockbox">Keys are in a key lock box</option>
        </select>
      </div>
      <div className="field">
        <label htmlFor={`${idp}-kd`}>{keys === "collect" ? "Where do we collect them?" : keys === "lockbox" ? "Lock box location and code" : "Anything we should know? (optional)"}</label>
        <input id={`${idp}-kd`} name="key_details" required={keys !== "deliver"} autoComplete="off" />
      </div>
      <div className="row two">
        <div className="field">
          <label htmlFor={`${idp}-n`}>Your name</label>
          <input id={`${idp}-n`} name="name" required autoComplete="name" />
        </div>
        <div className="field">
          <label htmlFor={`${idp}-p`}>Phone</label>
          <input id={`${idp}-p`} name="phone" type="tel" required autoComplete="tel" />
        </div>
      </div>
      <div className="field">
        <label htmlFor={`${idp}-e`}>Email</label>
        <input id={`${idp}-e`} name="email" type="email" required autoComplete="email" />
      </div>
      <div className="field">
        <label>Card</label>
        <div ref={cardBox} />
      </div>
      {frequency !== "once" && <p className="sub">You pay for the first visit now. We email an invoice 7 days before each later visit. You can stop future visits from any of those emails.</p>}
      {error && (
        <p role="alert" style={{ color: "var(--danger)", fontWeight: 700 }}>
          {error}
        </p>
      )}
      <button type="submit" className="btn btn-primary btn-block" disabled={!card || sending}>
        {sending ? "Booking…" : `Pay ${price} and book`}
      </button>
    </form>
  );
}
