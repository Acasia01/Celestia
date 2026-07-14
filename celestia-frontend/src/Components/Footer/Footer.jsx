import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand-col">
            <p className="footer-logo">CELESTIA</p>
            <p className="footer-tagline">Wear the cosmos</p>
            <p className="footer-desc">
              Bold. Feminine. Unbothered.<br />
              Clothing, jewellery, bags, footwear,<br />
              beauty & fragrance — all under one universe.
            </p>
          </div>

          {[
            ['Links', [
              { name: 'Home', path: '/' },
              { name: 'Shop', path: '/shop' },
              { name: 'About Us', path: '/about' },
              { name: 'Contact Us', path: '/contact' }
            ]],
            ['Help', [
              { name: 'Size Guide', path: '/shop' },
              { name: 'Returns', path: '#' },
              { name: 'Shipping', path: '#' },
              { name: 'Track Order', path: '#' }
            ]],
            ['Brand', [
              { name: 'Our Story', path: '/about' },
              { name: 'Sustainability', path: '#' },
              { name: 'Press', path: '#' },
              { name: 'Careers', path: '#' }
            ]],
          ].map(([heading, links]) => (
            <div key={heading} className="footer-nav-col">
              <p className="footer-heading">{heading}</p>
              <ul className="footer-links">
                {links.map((l) => (
                  <li key={l.name}>
                    <Link to={l.path} className="footer-link">{l.name}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="footer-bottom">
          <span>© 2025 Celestia. All rights reserved.</span>
          <span>Privacy · Terms · Cookies</span>
        </div>
      </div>
    </footer>
  );
}
