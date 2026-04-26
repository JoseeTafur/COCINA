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
        
        {/* Lado Izquierdo: Menú de navegación */}
        <nav className="nav-menu">
          <ul>
            <li><Link to="/productos">PRODUCTOS</Link></li>
            <li><Link to="/categorias">CATEGORÍAS</Link></li>
          </ul>
        </nav>

        {/* Centro: Logo */}
        <div className="logo-area">
          <Link to="/" className="brand-link">
            <span className="brand-accent">culinaria</span>
            <h1 className="brand-name">STORE</h1>
          </Link>
        </div>

        {/* Lado Derecho: Buscador, Cuenta y Carrito */}
        <div className="header-actions">
          <form className="search-box" onSubmit={handleSearch}>
            <input 
              type="text" 
              placeholder="Buscar componente..." 
              value={searchTerm}
              onChange={handleInputChange}
            />
            <span className="search-icon">🔍</span>
          </form>

          {/* Gestión de Cuenta */}
          <div className="account-dropdown-container" ref={dropdownRef}>
            <button 
              className="account-trigger-btn" 
              onClick={() => setShowDropdown(!showDropdown)}
            >
              {user ? user.fullname?.split(' ')[0].toUpperCase() : 'CUENTA'}
            </button>
            
            {showDropdown && (
              <div className="chef-dropdown-menu">
                {user ? (
                  <>
                    <Link to="/perfil" onClick={() => setShowDropdown(false)}>Mi Perfil</Link>
                    {(user.role === 'ADMIN' || user.role === 'VENDEDOR') && (
                      <Link to="/admin" onClick={() => setShowDropdown(false)}>Panel Admin</Link>
                    )}
                    <Link to="/mis-compras" onClick={() => setShowDropdown(false)}>Mis Compras</Link>
                    <button onClick={handleLogout} className="chef-logout-btn">Cerrar Sesión</button>
                  </>
                ) : (
                  <div className="chef-guest-box">
                    <Link to="/login" onClick={() => setShowDropdown(false)}>Iniciar Sesión</Link>
                    <Link to="/register" onClick={() => setShowDropdown(false)}>Crear Cuenta</Link>
                  </div>
                )}
              </div>
            )}
          </div>

          <Link to="/carrito" className="cart-btn">
            <div className="cart-icon-container">
              🛒
              {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
            </div>
            <span className="cart-text">BOLSA</span>
          </Link>
        </div>
      </div>
    </header>
  );
};

export default Navbar;