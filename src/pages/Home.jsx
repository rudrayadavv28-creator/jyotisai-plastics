import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Factory, Award } from 'lucide-react';
import { trackSiteVisit } from '../store/dataStore';

const IMAGES = ['/bg-bottles.png', '/user-collection.jpg', '/packed-bottles-2.jpg'];

const Home = () => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    trackSiteVisit();
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % IMAGES.length);
    }, 4000); // Change image every 4 seconds
    return () => clearInterval(interval);
  }, []);

  return (
    <div>
      <section className="hero-split">
        <div className="hero-text">
          <h1>Premium Plastic Blow Molding</h1>
          <p>
            With over 15 years of industry excellence, we manufacture high-quality, non-transparent plastic molded bottles for all your commercial needs.
          </p>
          <div className="flex gap-4 mt-8">
            <Link to="/products" className="btn btn-accent">
              View Catalog <ArrowRight size={18} />
            </Link>
            <Link to="/enquiry" className="btn btn-secondary">
              Request a Quote
            </Link>
          </div>
        </div>
        <div className="hero-image-container">
          {IMAGES.map((img, idx) => (
            <img 
              key={img}
              src={img} 
              alt="Plastic Molding Solutions" 
              className="hero-img"
              style={{ opacity: currentImageIndex === idx ? 1 : 0 }}
            />
          ))}
        </div>
      </section>

      <section className="container py-12">
        <div className="text-center mb-8">
          <h2>Why Choose JyotiSai Plastics?</h2>
          <p className="text-muted">Industry-leading standards for durability and safety.</p>
        </div>
        <div className="grid grid-cols-3 gap-8 mt-8">
          <div className="card p-8 text-center items-center flex-col flex">
            <div style={{ background: 'var(--bg)', padding: '1rem', borderRadius: '50%', color: 'var(--accent)', marginBottom: '1rem' }}>
              <Award size={32} />
            </div>
            <h3>15 Years Experience</h3>
            <p className="text-muted mt-2">A decade and a half of mastering the art of plastic molding and engineering.</p>
          </div>
          <div className="card p-8 text-center items-center flex-col flex">
            <div style={{ background: 'var(--bg)', padding: '1rem', borderRadius: '50%', color: 'var(--accent)', marginBottom: '1rem' }}>
              <ShieldCheck size={32} />
            </div>
            <h3>Premium Quality</h3>
            <p className="text-muted mt-2">Rigorous quality checks ensure our non-transparent bottles are perfectly opaque and durable.</p>
          </div>
          <div className="card p-8 text-center items-center flex-col flex">
            <div style={{ background: 'var(--bg)', padding: '1rem', borderRadius: '50%', color: 'var(--accent)', marginBottom: '1rem' }}>
              <Factory size={32} />
            </div>
            <h3>Large Scale Production</h3>
            <p className="text-muted mt-2">Equipped to handle high-volume orders with consistent precision and timely delivery.</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
