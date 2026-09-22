"use client";

import { useState } from "react";
import type { BusinessData } from "@/lib/business-schema";
import { getTemplate } from "@/lib/templates";
import { formatWhatsApp, getWhatsAppUrl } from "@/lib/format";
import { isFieldVerified } from "@/domain/evidence";
import {
  ArrowRight,
  Award,
  BadgeCheck,
  ChevronDown,
  Clock3,
  HeartHandshake,
  Instagram,
  MapPin,
  Menu,
  MessageCircle,
  Star,
  X,
} from "@/components/ui/icons";

const highlightIcons = [BadgeCheck, HeartHandshake, Award];

export function SitePreview({ business }: { business: BusinessData }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const template = getTemplate(business.templateId);
  const content = template.content;
  const waUrl = getWhatsAppUrl(business.whatsapp, business.name, content.whatsappIntent);
  const mapQuery = business.latitude !== null && business.longitude !== null
    ? `${business.latitude},${business.longitude}`
    : `${business.address}, ${business.city}, ${business.state}`;
  const mapUrl = business.googleMapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;
  const mapEmbedUrl = business.latitude !== null && business.longitude !== null
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${business.longitude - 0.008}%2C${business.latitude - 0.006}%2C${business.longitude + 0.008}%2C${business.latitude + 0.006}&layer=mapnik&marker=${business.latitude}%2C${business.longitude}`
    : "";
  const instagramHandle = (business.instagram ?? "").replace(/^@/, "");
  const instagramUrl = `https://instagram.com/${instagramHandle}`;
  const hasWhatsapp = business.whatsapp.replace(/\D/g, "").length >= 10;
  const hasLocation = Boolean(business.googleMapsUrl || business.address || mapEmbedUrl);
  const hasVerifiedRating = business.googleRating !== null
    && business.googleReviewCount !== null
    && isFieldVerified(business.fieldMetadata, "googleRating")
    && isFieldVerified(business.fieldMetadata, "googleReviewCount");
  const missingGalleryImages = Math.max(0, content.galleryItems.length - business.photos.length);
  const isDemonstration = business.source === "demo"
    || !isFieldVerified(business.fieldMetadata, "name")
    || !isFieldVerified(business.fieldMetadata, "templateCopy");

  return (
    <article
      className={`generated-site ${template.className} mood-${business.style}`}
      style={{ "--brand": business.primaryColor } as React.CSSProperties}
    >
      {isDemonstration && (
        <div className="site-demo-banner">Prévia em revisão · confirme os dados e aprove os textos sugeridos antes de publicar</div>
      )}
      <div className="site-topline">
        <span><span className="topline-status" /> {isDemonstration ? "Demonstração visual" : content.topStatus} · {business.city || "sua cidade"}</span>
        {hasWhatsapp && <a href={waUrl} target="_blank" rel="noreferrer">{formatWhatsApp(business.whatsapp)}</a>}
      </div>
      <nav className="site-nav">
        <a className="site-logo" href="#top" aria-label={business.name}>
          {business.logo && <span className="site-logo-image" role="img" aria-label={`Logo de ${business.name}`} style={{ backgroundImage: `url(${business.logo})` }} />}
          <span>{business.name || "Seu negócio"}</span>
        </a>
        <div className={`site-nav-links ${menuOpen ? "is-open" : ""}`}>
          <a href="#sobre" onClick={() => setMenuOpen(false)}>Sobre</a>
          <a href="#servicos" onClick={() => setMenuOpen(false)}>Serviços</a>
          <a href="#galeria" onClick={() => setMenuOpen(false)}>Galeria</a>
          <a href="#avaliacoes" onClick={() => setMenuOpen(false)}>Avaliações</a>
        </div>
        {hasWhatsapp && <a className="site-nav-cta" href={waUrl} target="_blank" rel="noreferrer">{content.navAction} <ArrowRight size={13} /></a>}
        <button className="site-mobile-menu" type="button" aria-label={menuOpen ? "Fechar menu" : "Abrir menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      <header className="site-hero" id="top">
        <div className="hero-content">
          <span className="site-kicker">{business.category || "Comércio local"} · {business.city || "Sua cidade"}</span>
          <h1>{content.heroTitle}</h1>
          <p>{business.description || "Conte a história do seu negócio e mostre por que ele merece ser descoberto."}</p>
          <div className="hero-actions">
            {hasWhatsapp && <a className="site-primary-button" href={waUrl} target="_blank" rel="noreferrer"><MessageCircle size={15} /> {content.primaryAction}</a>}
            <a className="site-text-link" href="#servicos">{content.secondaryAction} <ArrowRight size={14} /></a>
          </div>
          {hasVerifiedRating ? (
            <div className="hero-trust verified-rating"><Star size={12} fill="currentColor" /><span><strong>{business.googleRating?.toFixed(1)}</strong> em {business.googleReviewCount} avaliações do Google</span></div>
          ) : (
            <div className="hero-trust demo-trust">Demonstração visual · avaliações não importadas</div>
          )}
        </div>
        <div
          className={`hero-art ${business.heroImage ? "has-image" : ""}`}
          aria-label={business.heroImage ? "Imagem principal do comércio" : "Espaço reservado para imagem principal"}
          role="img"
          style={business.heroImage ? { backgroundImage: `url(${business.heroImage})` } : undefined}
        >
          <div className="hero-art-number">01</div>
          {!business.heroImage && <span>{content.heroImageLabel} · demonstração visual</span>}
        </div>
      </header>

      <section className="site-marquee" aria-label="Destaques">
        {content.marquee.map((item, index) => <span key={item}>{index > 0 && <i>✦</i>}{item}</span>)}
      </section>

      <section className="site-about" id="sobre">
        <div><span className="site-section-label">{content.aboutLabel}</span><h2>{content.aboutTitle}</h2></div>
        <div className="about-copy">
          <p>{business.description}</p>
          <div className="about-facts">{content.aboutFacts.map(([label, value]) => <span key={label}><strong>{label}</strong> {value}</span>)}</div>
        </div>
      </section>

      <section className="site-values" aria-label="Diferenciais">
        {content.highlights.map(({ title, text }, index) => {
          const Icon = highlightIcons[index] ?? Award;
          return (
          <article className="value-card" key={title}>
            <span><Icon size={18} /></span>
            <div><h3>{title}</h3><p>{text}</p></div>
          </article>
          );
        })}
      </section>

      <section className="site-services" id="servicos">
        <div className="section-heading">
          <div><span className="site-section-label">{content.servicesLabel}</span><h2>{content.servicesTitle}</h2></div>
          <p>{content.servicesIntro}</p>
        </div>
        <div className="service-cards">
          {business.services.map((service, index) => (
            <article className="service-card" key={service.id}>
              <span className="service-number">{String(index + 1).padStart(2, "0")}</span>
              <div><h3>{service.name || "Novo serviço"}</h3><p>{service.description || "Descrição do serviço."}</p></div>
              <ArrowRight size={18} />
            </article>
          ))}
        </div>
      </section>

      <section className="site-journey">
        <div className="journey-intro">
          <span className="site-section-label">{content.journeyLabel}</span>
          <h2>{content.journeyTitle}</h2>
          <p>{content.journeyIntro}</p>
        </div>
        <div className="journey-steps">
          {content.steps.map((step, index) => (
            <article key={step.title}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <div><h3>{step.title}</h3><p>{step.text}</p></div>
            </article>
          ))}
        </div>
      </section>

      <section className="site-gallery" id="galeria">
        <div className="section-heading compact">
          <div><span className="site-section-label">{content.galleryLabel}</span><h2>{content.galleryTitle}</h2></div>
          <span className="placeholder-note">{missingGalleryImages > 0 ? `${missingGalleryImages} espaço(s) de demonstração visual` : "Galeria preenchida"}</span>
        </div>
        <div className="gallery-grid">
          {content.galleryItems.map((label, index) => (
            <div
              className={`gallery-card gallery-${index + 1} ${business.photos[index] ? "has-image" : ""}`}
              key={label}
              role="img"
              aria-label={business.photos[index] ? `${label} — imagem do comércio` : `${label} — demonstração visual`}
              style={business.photos[index] ? { backgroundImage: `url(${business.photos[index]})` } : undefined}
            >
              <span>{label}{!business.photos[index] && <small>Demonstração visual</small>}</span><i>{String(index + 1).padStart(2, "0")}</i>
            </div>
          ))}
        </div>
      </section>

      <section className="site-reviews" id="avaliacoes">
        {hasVerifiedRating ? (
          <>
            <div className="review-score"><strong>{business.googleRating?.toFixed(1)}</strong><span>★★★★★</span><small>nota no Google</small></div>
            <div className="review-source"><span className="site-section-label">Avaliação pública verificada</span><h2>{business.googleReviewCount} avaliações registradas.</h2><p>A nota exibida foi importada da fonte indicada no cadastro. Nenhum depoimento é criado automaticamente.</p></div>
          </>
        ) : (
          <div className="review-empty">
            <span className="site-section-label">Demonstração visual</span>
            <h2>Avaliações reais poderão aparecer aqui.</h2>
            <p>Esta seção só exibe nota e quantidade quando esses dados possuem fonte e verificação registradas.</p>
          </div>
        )}
      </section>

      <section className="site-faq" id="duvidas">
        <div className="faq-intro">
          <span className="site-section-label">{content.faqLabel}</span>
          <h2>{content.faqTitle}</h2>
          <p>{content.faqIntro}</p>
          {hasWhatsapp && <a href={waUrl} target="_blank" rel="noreferrer">Fazer uma pergunta <ArrowRight size={14} /></a>}
        </div>
        <div className="faq-list">
          {content.faqs.map((faq, index) => (
            <details open={index === 0} key={faq.question}>
              <summary>{faq.question}<ChevronDown size={15} /></summary>
              <p>{faq.answer}</p>
            </details>
          ))}
          <details>
            <summary>Onde vocês estão?<ChevronDown size={15} /></summary>
            <p>{hasLocation ? `${business.address || business.city}. Use o mapa abaixo para abrir a rota.` : "O endereço ainda precisa ser confirmado antes da publicação."}</p>
          </details>
        </div>
      </section>

      <section className="site-location" id="local">
        {mapEmbedUrl ? (
          <iframe className="map-embed" title={`Mapa de ${business.name}`} src={mapEmbedUrl} loading="lazy" />
        ) : hasLocation ? (
          <a className="map-placeholder" href={mapUrl} target="_blank" rel="noreferrer" aria-label="Abrir localização no Google Maps">
            <div className="map-grid" />
            <span className="map-pin"><MapPin size={18} /></span>
            <small>Abrir localização no Google Maps</small>
          </a>
        ) : (
          <div className="map-placeholder map-unavailable"><MapPin size={22} /><small>Localização detalhada ainda não informada</small></div>
        )}
        <div className="location-details">
          <span className="site-section-label">{content.locationLabel}</span>
          <h2>{business.city || "Sua cidade"}</h2>
          <p><MapPin size={15} /> {business.address || "Adicione o endereço completo"}</p>
          {hasLocation && <a className="directions-link" href={mapUrl} target="_blank" rel="noreferrer">Como chegar <ArrowRight size={13} /></a>}
          <div className="hours-list">
            <span className="hours-title"><Clock3 size={15} /> Horários</span>
            {business.openingHours.length > 0
              ? business.openingHours.map((item) => <div key={item.day}><span>{item.day}</span><strong>{item.value}</strong></div>)
              : <div className="hours-empty">Horários ainda não informados</div>}
          </div>
        </div>
      </section>

      <section className="site-whatsapp">
        <span className="site-section-label">{content.finalLabel}</span>
        <h2>{content.finalTitle}</h2>
        {hasWhatsapp ? <a href={waUrl} target="_blank" rel="noreferrer"><MessageCircle size={16} /> {content.finalAction} <ArrowRight size={15} /></a> : <span className="contact-unavailable">WhatsApp ainda não informado</span>}
        {hasWhatsapp && <small>{formatWhatsApp(business.whatsapp)}</small>}
      </section>

      <footer className="site-footer">
        <div className="footer-brand">
          <strong>{business.name || "Seu negócio"}</strong>
          <p>{business.description}</p>
          {instagramHandle && <a href={instagramUrl} target="_blank" rel="noreferrer"><Instagram size={13} /> @{instagramHandle}</a>}
        </div>
        <div className="footer-links">
          <span>Navegue</span>
          <a href="#sobre">Sobre</a><a href="#servicos">Serviços</a><a href="#galeria">Galeria</a><a href="#avaliacoes">Avaliações</a>
        </div>
        <div className="footer-contact">
          <span>Visite</span>
          <p>{business.address}<br />{business.city}</p>
          {hasWhatsapp && <a href={waUrl} target="_blank" rel="noreferrer">{formatWhatsApp(business.whatsapp)}</a>}
        </div>
        <div className="footer-bottom">
          <small>© {new Date().getFullYear()} {business.name} · Todos os direitos reservados</small>
          <span>{content.footerTagline}</span>
        </div>
      </footer>

      {hasWhatsapp && <a className="floating-whatsapp" href={waUrl} target="_blank" rel="noreferrer" aria-label="Falar no WhatsApp">
        <MessageCircle size={17} /><span>{content.navAction}</span>
      </a>}
    </article>
  );
}
