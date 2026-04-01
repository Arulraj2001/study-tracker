import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Layout from "@/components/study/Layout";
import Dashboard from "@/pages/Dashboard";
import Practice from "@/pages/Practice";
import Topics from "@/pages/Topics";
import Revision from "@/pages/Revision";
import Timeline from "@/pages/Timeline";
import Analysis from "@/pages/Analysis";
import Mistakes from "@/pages/Mistakes";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/practice" component={Practice} />
        <Route path="/topics" component={Topics} />
        <Route path="/revision" component={Revision} />
        <Route path="/timeline" component={Timeline} />
        <Route path="/analysis" component={Analysis} />
        <Route path="/mistakes" component={Mistakes} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
