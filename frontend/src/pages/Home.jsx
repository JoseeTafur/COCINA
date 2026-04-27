import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import '../styles/Home.css';

import CocinaImg from '../assets/CocinaIMG.png';
import CocinaImg2 from '../assets/CocinaIMG2.png';

const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentHeroIndex, setCurrentHeroIndex] = useState(0);
  const [showToast, setShowToast] = useState(false);
  const navigate = useNavigate();

  

  const API_URL = "http://localhost:3000";

  // Datos para el Hero Slider Dinámico
  // Datos para el Hero Slider Dinámico (Edición Culinaria Store)
const heroSlides = [
  {
    tag: 'LANZAMIENTO',
    title: 'Baterías de Acero Profesional',
    desc: 'Tecnología de inducción alemana para una cocción perfecta. Equipa tu cocina como un verdadero Chef.',
    img: CocinaImg, 
    btn: 'Explorar Colección',
    link: '/productos?cat=ollas'
  },
  {
    tag: 'ESPECIAL REPOSTERÍA',
    title: 'Bakehouse Essentials',
    desc: 'Desde harinas orgánicas hasta moldes de silicona premium. Todo para que tus creaciones alcancen otro nivel.',
    img: CocinaImg2,
    btn: 'Ver Despensa',
    link: '/productos?cat=reposteria'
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
    
    {/* SECCIÓN 1: HERO SLIDER - Proporciones Corregidas */}
    <section className="hero-slider">
      {heroSlides.map((slide, index) => (
        <div 
          key={index} 
          className={`slider-item ${index === currentHeroIndex ? 'active' : ''}`}
          style={{ 
            backgroundImage: `linear-gradient(to right, rgba(255,249,243,0.85) 20%, rgba(255,249,243,0.1)), url(${slide.img})`
          }}
        >
          <div className="container-centered slider-content">
            <div className="slider-text-box">
              <span className="slider-tag">{slide.tag}</span>
              <h1>{slide.title}</h1>
              <p>{slide.desc}</p>
              <Link to={slide.link} className="btn-terracota">
                EXPLORAR CATÁLOGO
              </Link>
            </div>
          </div>
        </div>
      ))}
      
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

    {/* SECCIÓN 2: CATEGORÍAS - Minimalismo con Tipografía */}
    <section className="container-centered category-nav">
      {[
        { n: 'Baterías', slug: 'ollas', desc: 'Acero e Inducción' },
        { n: 'Cuchillería', slug: 'cuchillos', desc: 'Forjados a mano' },
        { n: 'Electro', slug: 'electrohogar', desc: 'Línea Premium' },
        { n: 'Repostería', slug: 'reposteria', desc: 'Moldes y Accesorios' },
        { n: 'Cafetería', slug: 'cafeteria', desc: 'Grano y Máquinas' },
        { n: 'Despensa', slug: 'despensa', desc: 'Insumos Orgánicos' }
      ].map((c, i) => (
        <Link key={i} to={`/productos?cat=${c.slug}`} className="cat-card">
          <div className="cat-content">
            <span className="cat-name">{c.n}</span>
            <span className="cat-desc">{c.desc}</span>
          </div>
          <div className="cat-line"></div>
        </Link>
      ))}
    </section>

    {/* SECCIÓN 3: COLECCIONES - Mosaico Dinámico */}
    <section className="container-centered collection-grid">
      <div className="grid-main-chef">
        <div className="overlay-cream">
          <span className="label-top">NUEVA LLEGADA</span>
          <h3>Colección Hierro Fundido</h3>
          <p>Tradición y durabilidad para cocciones lentas y precisas.</p>
          <Link to="/productos" className="link-shop">Descubrir Ahora</Link>
        </div>
      </div>
      <div className="grid-sub-top">
        <div className="overlay-cream">
          <h4>Molienda de Café</h4>
        </div>
      </div>
      <div className="grid-sub-bottom">
        <div className="overlay-cream">
          <h4>Especias del Mundo</h4>
        </div>
      </div>
    </section>

    {/* SECCIÓN 4: VITRINA DE PRODUCTOS */}
    <section className="container-centered product-shelf">
      <div className="shelf-header">
        <h2 className="section-title">Esenciales de Temporada</h2>
        <div className="title-underline"></div>
      </div>
      
      <div className="product-grid">
        {products.slice(0, 10).map(p => (
          <article key={p._id} className="product-card">
            <div className="product-image">
              <img 
                src={p.imagenUrl ? `${API_URL}${p.imagenUrl}` : '/default-cookware.png'} 
                alt={p.nombre} 
              />
              {p.stock > 0 && p.stock < 5 && <span className="tag-stock-low">Pocas Unidades</span>}
              {p.stock <= 0 && <span className="tag-out">Próximamente</span>}
            </div>

            <div className="product-info">
              <span className="item-brand">{p.marca || 'Culinaria Select'}</span>
              <Link to="/productos" className="item-link">
                <h4>{p.nombre}</h4>
              </Link>

              <div className="item-specs-row">
                {p.especificaciones && Object.entries(p.especificaciones).slice(0, 2).map(([key, value]) => (
                  <span key={key} className="pill-spec">{value}</span>
                ))}
              </div>

              <div className="item-footer">
                <span className="item-price">S/ {(p.precio || 0).toLocaleString()}</span>
                <button 
                  className={`btn-action-cart ${p.stock <= 0 ? 'is-disabled' : ''}`}
                  onClick={() => handleAddToCart(p)}
                  disabled={p.stock <= 0}
                >
                  {p.stock > 0 ? 'AÑADIR' : 'AGOTADO'}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>

    {/* SECCIÓN 5: FILOSOFÍA */}
    <section className="brand-philosophy">
      <div className="container-centered">
        <div className="philo-content">
          <h3>Calidad desde el origen</h3>
          <div className="philo-logos">
            {['Tramontina', 'Le Creuset', 'KitchenAid', 'Wusthof', 'Victorinox'].map(b => (
              <span key={b} className="brand-name-tag">{b}</span>
            ))}
          </div>
        </div>
      </div>
    </section>

    {showToast && (
      <div className="toast-minimal slide-in-bottom">
        <div className="toast-inner">
          <p>Inicia sesión para continuar con tu compra.</p>
          <Link to="/login" className="toast-link">INGRESAR</Link>
        </div>
      </div>
    )}
  </main>
);
};

export default Home;