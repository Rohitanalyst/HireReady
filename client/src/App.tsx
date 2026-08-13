import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Checkout from "./pages/Checkout";
import ThankYou from "./pages/ThankYou";
import AdminOrders from "./pages/AdminOrders";

function Router() {
  return <Switch>
    <Route path="/" component={Home} />
    <Route path="/checkout" component={Checkout} />
    <Route path="/thank-you" component={ThankYou} />
    <Route path="/admin/orders" component={AdminOrders} />
    <Route path="/404" component={NotFound} />
    <Route component={NotFound} />
  </Switch>;
}

export default function App() {
  return <ErrorBoundary><ThemeProvider defaultTheme="light"><TooltipProvider><Toaster /><Router /></TooltipProvider></ThemeProvider></ErrorBoundary>;
}
