import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { AuthProvider } from './context/AuthContext';
import Header from './components/Header';
import Footer from './components/Footer';
import AdminRoute from './components/AdminRoute';
import Home from './pages/Home';
import Orders from './pages/Orders';
import OrderDetails from './pages/OrderDetails';
import CustomerDashboard from './pages/CustomerDashboard';
import ExecutorDashboard from './pages/ExecutorDashboard';
import Auth from './pages/Auth';
import CreateOrder from './pages/CreateOrder';
import Resources from './pages/Resources';
import ResourceArticle from './pages/ResourceArticle';
import Blog from './pages/Blog';
import News from './pages/News';
import NewsDetail from './pages/NewsDetail';
import CityPage from './pages/CityPage';
import Cities from './pages/Cities';
import ExecutorProfile from './pages/ExecutorProfile';
import Executors from './pages/Executors';
import Messages from './pages/Messages';
import AdminNews from './pages/AdminNews';
import ProfilePage from './pages/ProfilePage';
import EditOrder from './pages/EditOrder';
import AuthCallback from './pages/AuthCallback';
import ResetPassword from './pages/ResetPassword';
import CompletedOrders from './pages/CompletedOrders';
import Designers from './pages/Designers';
import DesignerProfile from './pages/DesignerProfile';
import { trackPageView } from './lib/analytics';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (pathname === '/resources' && sessionStorage.getItem('resources_scroll_y')) {
      trackPageView(pathname);
      return;
    }
    window.scrollTo(0, 0);
    trackPageView(pathname);
  }, [pathname]);
  return null;
}

function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ScrollToTop />
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/orders/:id" element={<OrderDetails />} />
            <Route path="/customer-dashboard" element={<CustomerDashboard />} />
            <Route path="/executor-dashboard" element={<ExecutorDashboard />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/create-order" element={<CreateOrder />} />
            <Route path="/resources" element={<Resources />} />
            <Route path="/resources/:articleId" element={<ResourceArticle />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/news" element={<News />} />
            <Route path="/news/:slug" element={<NewsDetail />} />
            <Route path="/city/:city" element={<CityPage />} />
            <Route path="/cities" element={<Cities />} />
            <Route path="/performer/:id" element={<ExecutorProfile />} />
            <Route path="/executors" element={<Executors />} />
            <Route path="/messages" element={<Messages />} />
            <Route path="/messages/:conversationId" element={<Messages />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/orders/:id/edit" element={<EditOrder />} />
            <Route path="/auth/callback" element={<AuthCallback />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/completed-orders" element={<CompletedOrders />} />
            <Route path="/design" element={<Designers />} />
            <Route path="/designer/:id" element={<DesignerProfile />} />
            <Route
              path="/admin/news"
              element={
                <AdminRoute>
                  <AdminNews />
                </AdminRoute>
              }
            />
          </Routes>
        </Layout>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
