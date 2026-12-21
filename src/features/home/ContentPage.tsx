import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { MapPin, Package, ShieldCheck, Truck } from "lucide-react";

const ICONS = {
  package: Package,
  shield: ShieldCheck,
  truck: Truck,
  pin: MapPin,
};

export type ContentPoint = { icon: keyof typeof ICONS; text: string };

export type ContentBlock = {
  id: string;
  eyebrow: string;
  title: string;
  body: string[];
  image: string;
  alt: string;
  points?: ContentPoint[];
  extra?: ReactNode;
};

export type ContentAction = { to: string; label: string; ghost?: boolean };

type ContentPageProps = {
  crumb: string;
  eyebrow: string;
  title: string;
  lead: string;
  blocks: ContentBlock[];
  ctaText: string;
  ctaActions: ContentAction[];
};

export function ContentPage({
  crumb,
  eyebrow,
  title,
  lead,
  blocks,
  ctaText,
  ctaActions,
}: ContentPageProps) {
  return (
    <div className="page about-page">
      <div className="container">
        <nav className="breadcrumbs" aria-label="مسار التصفح">
          <Link to="/">الرئيسية</Link>
          <span className="breadcrumbs__sep">/</span>
          <span aria-current="page">{crumb}</span>
        </nav>

        <header className="about-hero">
          <p className="eyebrow">{eyebrow}</p>
          <h1>{title}</h1>
          <p className="about-hero__body">{lead}</p>
        </header>

        <div className="about-sections">
          {blocks.map((block, index) => (
            <section
              key={block.id}
              id={block.id}
              className={`about-section${index % 2 === 1 ? " about-section--flip" : ""}`}
              aria-labelledby={`${block.id}-title`}
            >
              <div className="about-section__text">
                <p className="eyebrow">{block.eyebrow}</p>
                <h2 id={`${block.id}-title`}>{block.title}</h2>
                {block.body.map((paragraph) => (
                  <p key={paragraph.slice(0, 24)} className="about-section__body">
                    {paragraph}
                  </p>
                ))}
                {block.points ? (
                  <ul className="about-section__points">
                    {block.points.map((point) => {
                      const Icon = ICONS[point.icon];
                      return (
                        <li key={point.text}>
                          <Icon size={15} strokeWidth={1.8} />
                          {point.text}
                        </li>
                      );
                    })}
                  </ul>
                ) : null}
                {block.extra}
              </div>
              <figure className="about-section__media">
                <img src={block.image} alt={block.alt} loading="lazy" decoding="async" />
              </figure>
            </section>
          ))}
        </div>

        <div className="about-cta">
          <p>{ctaText}</p>
          <div className="about-cta__actions">
            {ctaActions.map((action) => (
              <Link
                key={action.to}
                to={action.to}
                className={`btn btn--sm${action.ghost ? " btn--ghost" : ""}`}
              >
                {action.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
