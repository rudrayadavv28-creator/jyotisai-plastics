import React from 'react';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container grid grid-cols-3 gap-8">
        <div>
          <h3>JyotiSai Plastics</h3>
          <div className="mt-3 mb-4">
            <span style={{ backgroundColor: 'var(--accent)', color: '#fff', padding: '0.4rem 0.8rem', borderRadius: '4px', fontWeight: 'bold', fontSize: '0.9rem', letterSpacing: '1px' }}>
              GST No.: 27AAVPY4116E1Z9
            </span>
          </div>
          <p className="mt-4">
            15 years of excellence in manufacturing premium non-transparent plastic molded bottles for industrial and commercial use.
          </p>
        </div>
        <div>
          <h3>Quick Links</h3>
          <ul className="mt-4">
            <li className="mb-2"><a href="/products" style={{ color: 'white' }}>Product Catalog</a></li>
            <li className="mb-2"><a href="/enquiry" style={{ color: 'white' }}>Request a Quote</a></li>
            <li className="mb-2"><a href="/login" style={{ color: 'white' }}>Customer Login</a></li>
          </ul>
        </div>
        <div>
          <h3>Contact Us</h3>
          <p className="mt-4">
            Email: info@jyotisaiplastics.com<br />
            Phone: +91 9822517991<br />
            S. No. 25/12, Shreeyash Industrial Estate, Narhe Gaon, Pune-411041
          </p>
        </div>
      </div>
      <div className="container text-center mt-8" style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '2rem' }}>
        <p>&copy; {new Date().getFullYear()} JyotiSai Plastics. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
