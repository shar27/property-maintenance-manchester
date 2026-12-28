import { useEffect, useState } from "react";
import { BookingForm } from "./BookingForm";

/** Floating "Book an inspection" button on every page except /booking, which shows the form itself. */
export function BookingWidget({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false); // load the form (and Square) only once someone asks for it

  const [enabled, setEnabled] = useState(false); // no button until the portal can actually take a booking

  useEffect(() => {
    fetch("/api/booking")
      .then((r) => r.json())
      .then((c: { enabled?: boolean }) => setEnabled(c.enabled === true))
      .catch(() => {});
  }, []);
  const [formInView, setFormInView] = useState(false);
  // While the page's own booking form (#book) is on screen, the floating button would only get in the way.
  useEffect(() => {
    setFormInView(false);
    const form = document.getElementById("book");
    if (!form) return;
    const watch = new IntersectionObserver(([e]) => setFormInView(e.isIntersecting));
    // The hero starts just below the fold on phones, so count the whole top section.
    watch.observe(form.closest("section") ?? form);
    return () => watch.disconnect();
  }, [pathname]);
  useEffect(() => setOpen(false), [pathname]);
  if (!enabled || pathname === "/booking" || (formInView && !open)) return null;

  return (
    <div className="booker">
      {used && (
        <div className="booker-panel" hidden={!open} role="dialog" aria-label="Book a property inspection">
          <button type="button" className="booker-close" onClick={() => setOpen(false)} aria-label="Close booking form">
            ×
          </button>
          <BookingForm idp="widget" />
        </div>
      )}
      <button
        type="button"
        className="booker-fab"
        aria-expanded={open}
        onClick={() => {
          setUsed(true);
          setOpen(!open);
        }}
      >
        Book an inspection · £140
      </button>
    </div>
  );
}
