import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import Home from "./pages/home";
import Catalog from "./pages/catalog";
import Customizer from "./pages/customizer";
import Cart from "./pages/cart";
import Login from "./pages/login";
import Panel from "./pages/panel";
import AdminDashboard from "./pages/admin/dashboard";
import AdminProducts from "./pages/admin/products";
import AdminOrders from "./pages/admin/orders";
import AdminCoupons from "./pages/admin/coupons";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/catalogo" component={Catalog} />
      <Route path="/personalizar/:id" component={Customizer} />
      <Route path="/carrito" component={Cart} />
      <Route path="/login" component={Login} />
      <Route path="/panel" component={Panel} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/productos" component={AdminProducts} />
      <Route path="/admin/pedidos" component={AdminOrders} />
      <Route path="/admin/cupones" component={AdminCoupons} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL?.replace(/\/$/, "") || ""}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
