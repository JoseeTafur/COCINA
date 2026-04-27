import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import '../styles/Navbar.css';

const Navbar = () => {
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [cartCount, setCartCount] = useState(0);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  // Obtenemos el usuario y sus datos de rol
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    const q = searchParams.get('search') || '';
    setSearchTerm(q);
  }, [searchParams]);

  const updateBadge = () => {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const total = cart.reduce((acc, item) => acc + (item.quantity || 0), 0);
    setCartCount(total);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    updateBadge();
    window.addEventListener('cartUpdated', updateBadge);
    window.addEventListener('storage', updateBadge);
    return () => {
      window.removeEventListener('cartUpdated', updateBadge);
      window.removeEventListener('storage', updateBadge);
    };
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
    window.location.reload();
  };

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/productos?search=${searchTerm.trim()}`);
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    if (value.trim() === '') {
      navigate('/productos');
    }
  };

  return (
    <header className="chef-header">
      <div className="container-centered header-flex">
        
        {/* IZQUIERDA: PRODUCTOS */}
        <nav className="nav-menu">
          <Link to="/productos" className="nav-main-link">CATÁLOGO</Link>
        </nav>

        {/* CENTRO: LOGO PREMIUM */}
        <div className="logo-area">
          <Link to="/" className="brand-link">
            <span className="brand-accent">KITCHENPRO</span>
            <h1 className="brand-name">INDUSTRIAL</h1>
          </Link>
        </div>

        {/* DERECHA: ACCIONES */}
        <div className="header-actions">
          
          {/* BUSCADOR */}
          <form className="search-box" onSubmit={handleSearch}>
            <input 
              type="text" 
              placeholder="Buscar equipamiento..." 
              value={searchTerm}
              onChange={handleInputChange}
            />
            <button type="submit" className="search-btn">🔍</button>
          </form>

          {/* ÁREA DE USUARIO / PERMISOS */}
          <div className="auth-zone" ref={dropdownRef}>
            {user ? (
              /* VISTA LOGUEADO */
              <div className="user-logged-box">
                <button 
                  className="user-trigger" 
                  onClick={() => setShowDropdown(!showDropdown)}
                >
                  <div className="user-info-text">
                    <span className="u-name">{user.fullname?.split(' ')[0].toUpperCase()}</span>
                    <span className="u-role">{user.role}</span>
                  </div>
                  <span className={`arrow ${showDropdown ? 'up' : 'down'}`}>▾</span>
                </button>

                {showDropdown && (
                  <div className="chef-dropdown-menu animate-pop">
                    <div className="dropdown-header">
                      <strong>Hola, {user.fullname.split(' ')[0]}</strong>
                      <p>{user.email}</p>
                    </div>
                    <div className="dropdown-divider"></div>
                    
                    <Link to="/perfil" onClick={() => setShowDropdown(false)}>👤 Mi Perfil</Link>
                    <Link to="/mis-compras" onClick={() => setShowDropdown(false)}>📦 Mis Compras</Link>
                    
                    {(user.role === 'ADMIN' || user.role === 'VENDEDOR') && (
                      <Link to="/admin" className="admin-link-highlight" onClick={() => setShowDropdown(false)}>
                        ⚙️ Panel de Gestión
                      </Link>
                    )}
                    
                    <div className="dropdown-divider"></div>
                    <button onClick={handleLogout} className="chef-logout-btn">
                      CERRAR SESIÓN
                    </button>
                  </div>
                )}
              </div>
            ) : (
              /* VISTA DESLOGUEADO (BOTONES REGISTRAR/LOGIN) */
              <div className="guest-actions">
                <Link to="/login" className="btn-nav-login">INICIAR SESIÓN</Link>
                <Link to="/register" className="btn-nav-register">CREAR CUENTA</Link>
              </div>
            )}
          </div>

          {/* CARRITO */}
          <Link to="/carrito" className="cart-btn">
            <div className="cart-icon-container">
              <span className="cart-emoji">🧺</span>
              {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
            </div>
            <div className="cart-label">
              <small>TOTAL</small>
              <span>MI CANASTA</span>
            </div>
          </Link>
        </div>
      </div>
    </header>
  );
};

export default Navbar;