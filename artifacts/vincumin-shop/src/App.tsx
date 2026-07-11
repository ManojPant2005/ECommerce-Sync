import { useEffect } from "react";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Route, Switch, Router as WouterRouter, useLocation } from 'wouter';
import { ThemeProvider } from '@/components/theme-provider';
import { AuthProvider, useAuth } from '@/hooks/use-auth';
import { AppLayout } from '@/components/layout/AppLayout';
import { AdminLayout } from '@/components/layout/AdminLayout';

import { Home } from '@/pages/Home';
import { Shop } from '@/pages/Shop';
import { ProductDetail } from '@/pages/ProductDetail';
import { Cart } from '@/pages/Cart';
import { Checkout } from '@/pages/Checkout';
import { Login } from '@/pages/Login';
import { Register } from '@/pages/Register';
import { About } from '@/pages/About';
import { Contact } from '@/pages/Contact';
import { FAQ } from '@/pages/FAQ';
import { TrackOrder } from '@/pages/TrackOrder';
import { Orders } from '@/pages/Orders';
import { Account } from '@/pages/Account';

import { Dashboard } from '@/pages/admin/Dashboard';
import { Products as AdminProducts } from '@/pages/admin/Products';
import { AdminOrders } from '@/pages/admin/Orders';
import { Users as AdminUsers } from '@/pages/admin/Users';
import { Carousel as AdminCarousel } from '@/pages/admin/Carousel';
import { Testimonials as AdminTestimonials } from '@/pages/admin/Testimonials';
import { Messages as AdminMessages } from '@/pages/admin/Messages';

// Create QueryClient
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

// Guard Component for Admin Routes
function AdminGuard({ children }: { children: React.ReactNode }) {
  const { isAdmin, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && !isAdmin) {
      setLocation("/");
    }
  }, [isAdmin, isLoading, setLocation]);

  if (isLoading) return null;
  return isAdmin ? <AdminLayout>{children}</AdminLayout> : null;
}

// Guard Component for Authenticated User Routes
function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && !user) {
      setLocation("/login");
    }
  }, [user, isLoading, setLocation]);

  if (isLoading) return null;
  return user ? <>{children}</> : null;
}

// Guest Guard (redirects to / if already logged in)
function GuestGuard({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && user) {
      if (user.permissions === 1) {
        setLocation("/admin");
      } else {
        setLocation("/");
      }
    }
  }, [user, isLoading, setLocation]);

  if (isLoading) return null;
  return !user ? <>{children}</> : null;
}

function Router() {
  return (
    <Switch>
      {/* Admin Routes */}
      <Route path="/admin" match="prefix">
        <AdminGuard>
          <Switch>
            <Route path="/admin" component={Dashboard} />
            <Route path="/admin/products" component={AdminProducts} />
            <Route path="/admin/orders" component={AdminOrders} />
            <Route path="/admin/users" component={AdminUsers} />
            <Route path="/admin/carousel" component={AdminCarousel} />
            <Route path="/admin/testimonials" component={AdminTestimonials} />
            <Route path="/admin/messages" component={AdminMessages} />
            <Route component={NotFound} />
          </Switch>
        </AdminGuard>
      </Route>

      {/* Customer / Public Routes */}
      <Route path="/:rest*">
        <AppLayout>
          <Switch>
            <Route path="/" component={Home} />
            <Route path="/shop" component={Shop} />
            <Route path="/shop/:id" component={ProductDetail} />
            <Route path="/cart" component={Cart} />
            
            <Route path="/login">
              <GuestGuard>
                <Login />
              </GuestGuard>
            </Route>
            <Route path="/register">
              <GuestGuard>
                <Register />
              </GuestGuard>
            </Route>

            <Route path="/about" component={About} />
            <Route path="/contact" component={Contact} />
            <Route path="/faq" component={FAQ} />
            <Route path="/orders/track" component={TrackOrder} />
            
            {/* Protected Customer Routes */}
            <Route path="/checkout">
              <AuthGuard>
                <Checkout />
              </AuthGuard>
            </Route>
            <Route path="/orders">
              <AuthGuard>
                <Orders />
              </AuthGuard>
            </Route>
            <Route path="/account">
              <AuthGuard>
                <Account />
              </AuthGuard>
            </Route>

            <Route component={NotFound} />
          </Switch>
        </AppLayout>
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <ThemeProvider defaultTheme="light" storageKey="vincumin-theme">
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <TooltipProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
              <Router />
            </WouterRouter>
            <Toaster />
          </TooltipProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
