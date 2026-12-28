import { BookingForm } from "../components/BookingForm";
import { Seo } from "../components/Seo";

export default function BookingPage() {
  return (
    <>
      <Seo title="Book a Property Inspection in Manchester | £140" desc="Book and pay for a property inspection visit in Greater Manchester: one-off, weekly, every 2 weeks or monthly." path="/booking" />
      <section className="section">
        <div className="wrap narrow">
          <h1>Book a property inspection</h1>
          <p className="lead">£140 per visit. One-off, weekly, every 2 weeks or monthly. Keys picked up, delivered to us or left in a lock box.</p>
          <div className="hero-card">
            <BookingForm idp="page" />
          </div>
        </div>
      </section>
    </>
  );
}
