import { lazy } from 'react'
import { Route, Routes } from 'react-router-dom'
import MainLayout from '../components/layout/MainLayout.jsx'
import HomePage from '../pages/HomePage.jsx'
import ProtectedRoute from './ProtectedRoute.jsx'

const AdminPage = lazy(() => import('../pages/AdminPage.jsx'))
const CartPage = lazy(() => import('../pages/CartPage.jsx'))
const CheckoutPage = lazy(() => import('../pages/CheckoutPage.jsx'))
const LoginPage = lazy(() => import('../pages/LoginPage.jsx'))
const NotFoundPage = lazy(() => import('../pages/NotFoundPage.jsx'))
const OrderSuccessPage = lazy(() => import('../pages/OrderSuccessPage.jsx'))
const ProductDetailPage = lazy(() => import('../pages/ProductDetailPage.jsx'))
const ProductsPage = lazy(() => import('../pages/ProductsPage.jsx'))
const RegisterPage = lazy(() => import('../pages/RegisterPage.jsx'))

function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/products/:productId" element={<ProductDetailPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/order-success" element={<OrderSuccessPage />} />
        </Route>
        <Route element={<ProtectedRoute requiredRole="admin" />}>
          <Route path="/admin" element={<AdminPage />} />
        </Route>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default AppRoutes
