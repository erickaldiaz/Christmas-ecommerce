import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthProvider.tsx'
import { StoreLayout } from './components/layout/StoreLayout.tsx'
import { CartPage } from './pages/CartPage.tsx'
import { CheckoutPage } from './pages/CheckoutPage.tsx'
import { CatalogPage } from './pages/CatalogPage.tsx'
import { HomePage } from './pages/HomePage.tsx'
import { OrderDetailPage } from './pages/OrderDetailPage.tsx'
import { OrdersPage } from './pages/OrdersPage.tsx'
import { LoginPage } from './pages/LoginPage.tsx'
import { ProductPage } from './pages/ProductPage.tsx'
import { ProfilePage } from './pages/ProfilePage.tsx'
import { RegisterPage } from './pages/RegisterPage.tsx'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<StoreLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/catalogo" element={<CatalogPage />} />
            <Route path="/producto/:productId" element={<ProductPage />} />
            <Route path="/carrito" element={<CartPage />} />
            <Route path="/pago" element={<CheckoutPage />} />
            <Route path="/perfil" element={<ProfilePage />} />
            <Route path="/pedidos" element={<OrdersPage />} />
            <Route path="/pedidos/:orderId" element={<OrderDetailPage />} />
            <Route path="/ingresar" element={<LoginPage />} />
            <Route path="/registro" element={<RegisterPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
