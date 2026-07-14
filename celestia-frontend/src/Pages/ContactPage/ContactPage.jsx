import React, { useState } from 'react';
import toast from 'react-hot-toast';
import './ContactPage.css';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      toast.error('Please fill in all required fields.');
      return;
    }

    // Simulate API request
    toast.success('Your message has been sent successfully! ✦');
    setSubmitted(true);
  };

  return (
    <div className="contact-page-wrapper">
      <div className="contact-container">

        {/* ── Section 1: Main Section (Pic on Left, Form on Right) ── */}
        <section className="contact-main-row">
          <div className="contact-main-left">
            <img
              src="/src/assets/contact_hero_light.png"
              alt="Luxury Jewelry and Makeup Showcase"
              className="hero-main-img"
            />
          </div>

          <div className="contact-main-right">
            <div className="enquiry-form-card">
              <h1 className="hero-card-title">GET IN TOUCH</h1>
              <div className="hero-card-accent-bar">
                <span>ENQUIRE ONLINE</span>
              </div>

              {submitted ? (
                <div className="enquiry-success-state">
                  <div className="success-star-icon">✦</div>
                  <h2>THANK YOU, {formData.name.toUpperCase()}!</h2>
                  <p>We have received your message and will return to your orbit shortly.</p>
                  <button
                    className="enquiry-reset-btn"
                    onClick={() => {
                      setFormData({ name: '', email: '', subject: '', message: '' });
                      setSubmitted(false);
                    }}
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form className="enquiry-form" onSubmit={handleSubmit}>
                  <div className="enquiry-form-group">
                    <label htmlFor="name">Your Name *</label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="e.g. Elena Vance"
                      required
                    />
                  </div>

                  <div className="enquiry-form-group">
                    <label htmlFor="email">Your Email *</label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="e.g. elena@cosmos.com"
                      required
                    />
                  </div>

                  <div className="enquiry-form-group">
                    <label htmlFor="subject">Subject</label>
                    <input
                      type="text"
                      id="subject"
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      placeholder="How can we help?"
                    />
                  </div>

                  <div className="enquiry-form-group">
                    <label htmlFor="message">Your Message *</label>
                    <textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Describe your inquiry in detail..."
                      rows="4"
                      required
                    />
                  </div>

                  <button type="submit" className="enquiry-submit-btn">
                    Submit Enquiry
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>

        {/* ── Section 2: Details Section (Get In Touch details below) ── */}
        <section className="contact-details-row">

          {/* Left Column: Visit Us table details */}
          <div className="contact-details-card">
            <h2 className="visit-us-title">Visit Us</h2>
            <div className="visit-info-table">
              <div className="visit-info-row">
                <span className="info-label">Location:</span>
                <span className="info-value">
                  Celestia HQ, Galactic Towers, 4th Floor, Bandra West, Mumbai, 400050
                </span>
              </div>
              <div className="visit-info-row">
                <span className="info-label">Open Daily:</span>
                <span className="info-value">11:00 AM – 11:00 PM</span>
              </div>
              <div className="visit-info-row">
                <span className="info-label">Phone:</span>
                <span className="info-value">+91 98765 43210</span>
              </div>
              <div className="visit-info-row">
                <span className="info-label">Email:</span>
                <span className="info-value">hello@celestiacosmos.com</span>
              </div>
            </div>
          </div>

          {/* Right Column: Connect & Social buttons */}
          <div className="connect-social-card">
            <h2 className="bottom-card-title">CONNECT WITH US</h2>
            <p className="connect-description">
              Follow the universe and get the latest updates about new drops, collections, and events.
            </p>
            <div className="social-media-links">
              <div className="social-buttons-wrap">
                <a href="#instagram" className="social-btn instagram">
                  <span>Instagram</span>
                  <span className="arrow-icon">↗</span>
                </a>
                <a href="#pinterest" className="social-btn pinterest">
                  <span>Pinterest</span>
                  <span className="arrow-icon">↗</span>
                </a>
                <a href="#tiktok" className="social-btn tiktok">
                  <span>TikTok</span>
                  <span className="arrow-icon">↗</span>
                </a>
              </div>
            </div>
          </div>

        </section>

      </div>
    </div>
  );
}
