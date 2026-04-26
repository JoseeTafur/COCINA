import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import '../styles/Home.css';

import heroGpuImg from '../assets/hero-gpu.png';
import heroMacImg from '../assets/hero-mac.png';

const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentHeroIndex, setCurrentHeroIndex] = useState(0);
  const [showToast, setShowToast] = useState(false);
  const navigate = useNavigate();

  

  const API_URL = "http://localhost:3000";

  // Datos para el Hero Slider Dinámico
  const heroSlides = [
    {
      tag: 'LANZAMIENTO',
      title: 'GeForce RTX 40-Series',
      desc: 'Poder más allá de la velocidad. Ya disponibles en setups armados.',
      img: heroGpuImg, 
      btn: 'Ver Setups',
      link: '/productos?cat=Componentes'
    },
    {
      tag: 'PROMO ESCOLAR',
      title: 'MacBook Air M3',
      desc: 'Superligera. Superpotente. Llévala hasta en 12 cuotas fijas.',
      img: heroMacImg,
      btn: 'Cotizar ahora',
      link: '/productos?search=MacBook'
    }
  ];

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const res = await api.get('/products');
        // Simulamos que los primeros son los destacados
        setProducts(res.data);
      } catch (err) {
        console.error("Error en Home:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchHomeData();
  }, []);

  // Lógica del Auto-play del Hero Slider (Cambia cada 5s)
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentHeroIndex((prevIndex) => (prevIndex + 1) % heroSlides.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [heroSlides.length]);

  const handleAddToCart = (product) => {
    if (product.stock <= 0) return;

    const user = JSON.parse(localStorage.getItem('user'));

    if (!user) {
      setShowToast(true);
      setTimeout(() => {
        setShowToast(false);
        navigate('/login');
      }, 2500);
      return;
    }

    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const index = cart.findIndex(i => i._id === product._id);
    
    if (index > -1) {
      if (cart[index].quantity < product.stock) {
        cart[index].quantity += 1;
      } else {
        alert("Límite de stock alcanzado para este producto.");
        return;
      }
    } else {
      cart.push({ ...product, quantity: 1 });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    // Disparamos evento para que el Navbar actualice el contador
    window.dispatchEvent(new Event('cartUpdated'));
  };

  if (loading) return <div className="tech-home-loader">Cargando ecosistema...</div>;

  return (
    <main className="home-wrapper">
      
      {/* SECCIÓN 1: HERO SLIDER CULINARIO (Impacto Visual) */}
      <section className="hero-slider">
        {heroSlides.map((slide, index) => (
          <div 
            key={index} 
            className={`slider-item ${index === currentHeroIndex ? 'active' : ''}`}
            style={{ 
              display: index === currentHeroIndex ? 'flex' : 'none',
              backgroundImage: `linear-gradient(to right, rgba(0,0,0,0.7) 30%, rgba(0,0,0,0.2)), url(${slide.img})`
            }}
          >
            <div className="container-centered slider-content">
              <span className="slider-tag">{slide.tag}</span>
              <h1>{slide.title}</h1>
              <p>{slide.desc}</p>
              <Link to={slide.link} className="btn-gold" style={{ textDecoration: 'none' }}>
                DESCUBRIR COLECCIÓN
              </Link>
            </div>
          </div>
        ))}
        
        {/* Indicadores Minimalistas (Dots) */}
        <div className="slider-dots">
          {heroSlides.map((_, index) => (
            <span 
              key={index} 
              className={`dot ${index === currentHeroIndex ? 'active' : ''}`} 
              onClick={() => setCurrentHeroIndex(index)}
            ></span>
          ))}
        </div>
      </section>

      {/* SECCIÓN 2: CATEGORÍAS EN CÍRCULOS (Estilo Gourmet) */}
      <section className="container-centered quick-nav">
        {[
          { n: 'Ollas', i: '🥘' },
          { n: 'Cuchillos', i: '🔪' },
          { n: 'Electro', i: '🔌' },
          { n: 'Bakehouse', i: '🍰' },
          { n: 'Café', i: '☕' },
          { n: 'Novedades', i: '✨' }
        ].map((c, i) => (
          <Link key={i} to={`/productos?cat=${c.n}`} className="q-item" style={{ textDecoration: 'none' }}>
            <div className="q-circle">{c.i}</div>
            <span>{c.n.toUpperCase()}</span>
          </Link>
        ))}
      </section>

      {/* SECCIÓN 3: MOSAICO DE PROMOCIONES (Asimétrico) */}
      <section className="container-centered promo-grid">
        <div className="grid-main">
          <div className="overlay">
            <h3>Sets de Acero Inoxidable</h3>
            <p>La base de toda gran receta. Hasta 30% OFF.</p>
            <Link to="/productos" className="btn-outline" style={{ textDecoration: 'none' }}>
              Comprar ahora
            </Link>
          </div>
        </div>
        <div className="grid-side-top">
          <div className="overlay">
            <h4>Cuchillería Pro</h4>
          </div>
        </div>
        <div className="grid-side-bottom">
          <div className="overlay">
            <h4>Repostería</h4>
          </div>
        </div>
      </section>

      {/* SECCIÓN 4: VITRINA DE PRODUCTOS (Grilla de Chefs) */}
      <section className="container-centered product-shelf">
        <h2 className="section-title">Los más deseados por los Chefs</h2>
        
        <div className="product-grid">
          {products.slice(0, 10).map(p => (
            <article key={p._id} className="product-card">
              
              <div className="product-image">
                <img 
                  src={p.imagenUrl ? `${API_URL}${p.imagenUrl}` : '/default-utensil.png'} 
                  alt={p.nombre} 
                />
                {/* Badges de Estado */}
                {p.stock <= 0 ? (
                  <span className="badge-new" style={{ background: '#888' }}>AGOTADO</span>
                ) : (
                  p.stock < 5 && <span className="badge-new">¡ÚLTIMAS {p.stock}!</span>
                )}
              </div>

              <div className="product-info">
                <small className="brand">{p.marca ? p.marca.toUpperCase() : 'PREMIUM'}</small>
                <Link to="/productos" style={{ textDecoration: 'none' }}>
                  <h4>{p.nombre}</h4>
                </Link>

                {/* Especificaciones Rápidas (Material, Litraje, etc.) */}
                <div className="pro-mini-specs" style={{ marginBottom: '15px' }}>
                  {p.especificaciones && Object.entries(p.especificaciones).slice(0, 2).map(([key, value]) => (
                    <span key={key} className="spec-pill" style={{ fontSize: '0.65rem', background: '#f0f0f0', padding: '2px 8px', marginRight: '5px', borderRadius: '10px' }}>
                      {value}
                    </span>
                  ))}
                </div>

                <div className="price-area">
                  <span className="current-price">
                    S/ {(p.precio || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>

                <button 
                  className={`btn-add ${p.stock <= 0 ? 'disabled' : ''}`}
                  onClick={() => handleAddToCart(p)}
                  disabled={p.stock <= 0}
                >
                  {p.stock > 0 ? 'AÑADIR A LA BOLSA' : 'SIN STOCK'}
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* SECCIÓN 5: MARCAS ALIADAS */}
      <section className="tech-brands" style={{ background: 'var(--chef-cream)', padding: '60px 0' }}>
        <div className="container-centered" style={{ textAlign: 'center' }}>
          <h3 style={{ fontFamily: 'Playfair Display', marginBottom: '30px' }}>Calidad respaldada por los mejores</h3>
          <div className="brands-grid" style={{ opacity: 0.6, filter: 'grayscale(100%)' }}>
            {['Tramontina', 'Le Creuset', 'KitchenAid', 'Wusthof', 'Victorinox', 'Pyrex'].map(b => (
              <div key={b} style={{ fontWeight: '900', fontSize: '1.2rem', letterSpacing: '2px' }}>{b.toUpperCase()}</div>
            ))}
          </div>
        </div>
      </section>

      {/* TOAST DE SESIÓN (Estilo Chef) */}
      {showToast && (
        <div className="fala-toast-v2 slide-in-top" style={{ background: 'var(--chef-dark)', borderLeft: '4px solid var(--chef-gold)' }}>
          <div className="toast-content-v2">
            <span className="toast-icon-v2">🍷</span>
            <div>
              <p className="toast-title-v2" style={{ color: 'white' }}>Inicia sesión</p>
              <p className="toast-sub-v2" style={{ color: 'rgba(255,255,255,0.7)' }}>Debes ingresar para gestionar tu cava y utensilios.</p>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default Home;