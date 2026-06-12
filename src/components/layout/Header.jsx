import { NavLink } from 'react-router-dom'
import { useCart } from '../../context/CartContext.jsx'

const navigationItems = [
  { label: 'Home', path: '/' },
  { label: 'Products', path: '/products' },
  { label: 'Cart', path: '/cart' },
]

function Header() {
  const { totalItems } = useCart()

  return (
    <header className="site-header">
      <div className="container header-content">
        <NavLink to="/" className="brand">
          NovaCart
        </NavLink>

        <nav className="main-nav" aria-label="Main navigation">
          {navigationItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                isActive ? 'nav-link nav-link-active' : 'nav-link'
              }
            >
              {item.path === '/cart' ? `Cart (${totalItems})` : item.label}
            </NavLink>
          ))}
        </nav>

        <div className="header-actions">
          <NavLink to="/login" className="text-link">
            Login
          </NavLink>
          <NavLink to="/register" className="button button-small">
            Register
          </NavLink>
        </div>
      </div>
    </header>
  )
}

export default Header
