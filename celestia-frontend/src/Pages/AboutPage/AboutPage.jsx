import React from 'react';
import './AboutPage.css';

export default function AboutPage() {
  return (
    <div className="about-page">
      {/* ── Hero Banner ── */}
      <section className="about-hero">
        <p className="about-eyebrow">✦ Our Story ✦</p>
        <h1 className="about-title">
          WEAR THE COSMOS
        </h1>
        <p className="about-subtitle">
          Celestia is more than a brand — it is a fashion universe created for the bold, the feminine, and the unbothered.
        </p>
      </section>

      {/* ── Story Section ── */}
      <section className="about-content">
        <div className="about-grid">
          <div className="about-text-section">
            <h2 className="section-title">THE GENESIS</h2>
            <p>
              Born from a vision to merge celestial inspiration with earthly elegance, Celestia was established in 2025 as a curated haven for modern women. We believe that dressing is a form of self-expansion—a declaration of who you are and who you are becoming.
            </p>
            <p>
              Every collection we launch is limited, thoughtfully designed, and meticulously curated. From our signature clothing drops to bespoke jewellery, bags, and luxury fragrances, we offer a cohesive universe where every piece tells a story.
            </p>
          </div>
          <div className="about-image-section">
            <div className="about-image-frame">
              <img src="/src/assets/office image.avif" alt="Celestia Story" />
            </div>
          </div>
        </div>
      </section>

      {/* ── Values ── */}
      <section className="about-values">
        <div className="container">
          <h2 className="values-heading">OUR UNIVERSE</h2>
          <div className="values-grid">
            <div className="value-card">
              <img src="/src/assets/bold identity.jpg" alt="Bold Identity" className="value-card-img" />
              <h3>Bold Identity</h3>
              <p>We empower women to embrace their unique presence with confidence and unapologetic style.</p>
            </div>
            <div className="value-card">
              <img src="/src/assets/curated quality.jfif" alt="Curated Quality" className="value-card-img" />
              <h3>Curated Quality</h3>
              <p>Every piece is selected and crafted with strict attention to materials, durability, and luxury feel.</p>
            </div>
            <div className="value-card">
              <img src="/src/assets/mindful craft.png" alt="Mindful Craft" className="value-card-img" />
              <h3>Mindful Craft</h3>
              <p>We work with ethical suppliers and support local craftspeople to ensure a responsible fashion cycle.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
