import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CalendarPlus, MapPin } from "lucide-react";
import { JsonLd } from "@/components/marketing/JsonLd";
import { Reveal } from "@/components/motion/Reveal";
import { COMPANY } from "@/lib/company";
import { eventDateLabel, splitEvents, type SiteEvent } from "@/lib/events";
import { buildMetadata } from "@/lib/seo";
import { getSiteUrl } from "@/lib/site";
import "@/components/marketing/CompanyPages.css";
import "@/components/marketing/ExhibitionsPage.css";

/** Upcoming and past are decided by today's date, so rebuild the split daily. */
export const revalidate = 86400;

export const metadata: Metadata = buildMetadata({
  title: "Exhibitions",
  description:
    "Meet Heyday Ventures at WFES Abu Dhabi and Solar & Storage Live Thailand in 2027, and see our stands at REI Expo, Solar & Storage Live London and WFES 2026.",
  path: "/exhibitions",
  image: {
    url: "/events/exhibitions-share.jpg",
    alt: "Heyday Ventures stand C-101 at REI Expo 2026",
  },
});

const meetHref = (event: SiteEvent) =>
  `/contact?topic=meeting&product=${encodeURIComponent(event.short)}`;

function DateBlock({ event }: { event: SiteEvent }) {
  const start = new Date(`${event.start}T00:00:00`);
  const end = new Date(`${event.end}T00:00:00`);
  const month = start.toLocaleString("en-GB", { month: "short" });
  return (
    <div className="ex-date" aria-hidden>
      <span className="ex-date__month">{month}</span>
      <span className="ex-date__days">
        {start.getMonth() === end.getMonth() ? `${start.getDate()}–${end.getDate()}` : start.getDate()}
      </span>
      <span className="ex-date__year">{start.getFullYear()}</span>
    </div>
  );
}

function Facts({ event }: { event: SiteEvent }) {
  return (
    <ul className="ex-facts">
      <li>
        <MapPin size={14} aria-hidden />
        {event.venue === event.city ? event.city : `${event.venue}, ${event.city}`}
      </li>
      <li className={event.stand ? "ex-facts__stand" : "ex-facts__tba"}>
        {event.stand ? `Stand ${event.stand}` : "Stand to be announced"}
      </li>
      {event.pavilion ? <li>{event.pavilion}</li> : null}
    </ul>
  );
}

/** Attribution for third-party (CC BY-SA) venue photos: author, licence and source, as the licence requires. */
function PhotoCredits({ photos }: { photos: SiteEvent["photos"] }) {
  const credited = photos.filter((photo) => photo.credit);
  if (credited.length === 0) return null;
  return (
    <figcaption className="ex-credit">
      Venue photos:{" "}
      {credited.map((photo, index) => (
        <span key={photo.src}>
          {index > 0 ? "; " : null}
          <a href={photo.credit!.source} target="_blank" rel="noopener noreferrer">
            {photo.credit!.author}
          </a>
          ,{" "}
          <a href={photo.credit!.licenseUrl} target="_blank" rel="noopener noreferrer license">
            {photo.credit!.license}
          </a>
        </span>
      ))}
      , via Wikimedia Commons
    </figcaption>
  );
}

function ProductLinks({ event }: { event: SiteEvent }) {
  return (
    <ul className="ex-products" aria-label="Products">
      {event.products.map((product) => (
        <li key={product.href}>
          <Link href={product.href}>
            {product.label} <ArrowUpRight size={13} aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  );
}

function eventJsonLd(event: SiteEvent) {
  const base = getSiteUrl();
  return {
    "@type": "ExhibitionEvent",
    name: `Heyday Ventures at ${event.title}`,
    startDate: event.start,
    endDate: event.end,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    url: `${base}/exhibitions#${event.id}`,
    description: event.blurb,
    image: event.photos.map((photo) => `${base}${photo.src}`),
    location: {
      "@type": "Place",
      name: event.venue === event.city ? event.city : event.venue,
      address: { "@type": "PostalAddress", addressLocality: event.city, addressCountry: event.country },
    },
    organizer: { "@type": "Organization", name: event.organiser, url: event.website },
    performer: { "@type": "Organization", name: COMPANY.name, url: base },
  };
}

export default function ExhibitionsPage() {
  const { upcoming, past } = splitEvents();
  const next = upcoming[0];
  const later = upcoming.slice(1);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Heyday Ventures exhibitions",
          itemListElement: [...upcoming, ...past].map((event, index) => ({
            "@type": "ListItem",
            position: index + 1,
            item: eventJsonLd(event),
          })),
        }}
      />

      {/* Hero: the next show */}
      <section className="co-hero site-shell" aria-labelledby="exhibitions-title">
        <div className="ex-hero">
          <div>
            <p className="co-kicker">Exhibitions</p>
            <h1 id="exhibitions-title" className="co-title">
              Meet us on the show floor
            </h1>
            <p className="co-lede">
              We bring the station, the logger and live SCADA to every stand, so you can see the whole chain working
              and talk it through with the engineers who build it.
            </p>
            <div className="co-actions">
              {next ? (
                <a href="#upcoming" className="co-btn co-btn--primary">
                  Upcoming shows <ArrowRight size={16} aria-hidden />
                </a>
              ) : null}
              <a href="#past" className="co-btn">
                Past exhibitions
              </a>
            </div>
          </div>

          {next ? (
            <article className="ex-next" aria-labelledby="ex-next-title">
              <p className="ex-next__label">Next show</p>
              <div className="ex-next__head">
                <DateBlock event={next} />
                <div>
                  <h2 id="ex-next-title" className="ex-next__title">
                    {next.title}
                  </h2>
                  <p className="ex-next__when">{eventDateLabel(next)}</p>
                </div>
              </div>
              <Facts event={next} />
              <p className="ex-next__blurb">{next.blurb}</p>
              <div className="ex-next__actions">
                <Link href={meetHref(next)} className="co-btn co-btn--primary">
                  Book a meeting <ArrowRight size={16} aria-hidden />
                </Link>
                <a href={`/exhibitions/${next.id}/calendar`} className="co-btn" download>
                  <CalendarPlus size={16} aria-hidden /> Add to calendar
                </a>
              </div>
            </article>
          ) : null}
        </div>
      </section>

      {/* Upcoming */}
      {upcoming.length > 0 ? (
        <section id="upcoming" className="co-section co-section--tint ex-anchor" aria-labelledby="upcoming-title">
          <div className="site-shell">
            <Reveal>
              <header className="co-head">
                <p className="co-kicker">Upcoming</p>
                <h2 id="upcoming-title" className="co-h2">
                  Where to find us next
                </h2>
                <p className="co-sublede">
                  Book a slot ahead and we&apos;ll have the right engineer on the stand for your site.
                </p>
              </header>
            </Reveal>
            <ul className="ex-upcoming">
              {[...(next ? [next] : []), ...later].map((event) => (
                <li key={event.id} id={event.id} className="co-card ex-up">
                  <figure className={`ex-up__media${event.photos.length > 1 ? " ex-up__media--pair" : ""}`}>
                    {event.photos.slice(0, 2).map((photo, photoIndex) => (
                      <Image
                        key={photo.src}
                        src={photo.src}
                        alt={photo.alt}
                        width={photo.width}
                        height={photo.height}
                        className={photoIndex === 0 ? "ex-up__lead" : "ex-up__inset"}
                        style={photo.focus ? { objectPosition: photo.focus } : undefined}
                        sizes={
                          photoIndex === 0
                            ? "(min-width: 1024px) 34vw, (min-width: 640px) 45vw, 100vw"
                            : "(min-width: 1024px) 12vw, 30vw"
                        }
                      />
                    ))}
                    <PhotoCredits photos={event.photos} />
                  </figure>
                  <div className="ex-up__body">
                    <div className="ex-up__head">
                      <DateBlock event={event} />
                      <div>
                        <h3>{event.title}</h3>
                        <p className="ex-up__when">{eventDateLabel(event)}</p>
                      </div>
                    </div>
                    <Facts event={event} />
                    <p className="ex-up__blurb">{event.blurb}</p>
                    <p className="ex-sub">On the stand</p>
                    <ul className="ex-highlights">
                      {event.highlights.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                    <div className="ex-up__actions">
                      <Link href={meetHref(event)} className="co-btn co-btn--primary">
                        Book a meeting
                      </Link>
                      <a href={`/exhibitions/${event.id}/calendar`} className="co-btn" download>
                        <CalendarPlus size={16} aria-hidden /> Add to calendar
                      </a>
                      <a href={event.website} className="ex-link" target="_blank" rel="noopener noreferrer">
                        Show website <ArrowUpRight size={14} aria-hidden />
                      </a>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* Past */}
      <section id="past" className="co-section co-section--last ex-anchor" aria-labelledby="past-title">
        <div className="site-shell">
          <Reveal>
            <header className="co-head">
              <p className="co-kicker">Past exhibitions</p>
              <h2 id="past-title" className="co-h2">
                Recent stands
              </h2>
              <p className="co-sublede">From Greater Noida to London and Abu Dhabi, the same kit and the same team.</p>
            </header>
          </Reveal>
          <ol className="ex-past">
            {past.map((event, index) => (
              <li
                key={event.id}
                id={event.id}
                className={`ex-past__item ex-anchor${index % 2 === 1 ? " ex-past__item--flip" : ""}`}
              >
                <div className={`ex-gallery ex-gallery--${Math.min(event.photos.length, 2)}`}>
                  {event.photos.map((photo, photoIndex) => (
                    <Image
                      key={photo.src}
                      src={photo.src}
                      alt={photo.alt}
                      width={photo.width}
                      height={photo.height}
                      sizes={
                        event.photos.length > 1
                          ? "(min-width: 1024px) 26vw, 50vw"
                          : "(min-width: 1024px) 52vw, 100vw"
                      }
                      className={photoIndex === 0 ? "ex-gallery__lead" : undefined}
                    />
                  ))}
                </div>
                <div className="ex-past__body">
                  <p className="ex-past__when">{eventDateLabel(event)}</p>
                  <h3>{event.title}</h3>
                  <Facts event={event} />
                  <p className="ex-past__blurb">{event.blurb}</p>
                  <p className="ex-sub">What we showed</p>
                  <ul className="ex-highlights">
                    {event.highlights.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                  <ProductLinks event={event} />
                </div>
              </li>
            ))}
          </ol>

          <div className="ex-cta">
            <div>
              <h2 className="co-h2">Can&apos;t make a show?</h2>
              <p className="co-sublede">We&apos;ll walk you through the same demo online or at your site.</p>
            </div>
            <Link href="/contact?topic=demo&product=Heyday%20stack" className="co-btn co-btn--primary">
              Book a demo <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
