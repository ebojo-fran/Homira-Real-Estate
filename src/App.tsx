
import { useEffect } from "react";

import { AuthModal, Footer, Navbar } from "./components/Layout";
import About from "./pages/About";
import Agents from "./pages/Agents";
import Catalog from "./pages/Catalog";
import Flow from "./pages/Flow";
import Home from "./pages/Home";
import Property from "./pages/Property";
import { StoreProvider, useStore } from "./store";

import { supabase } from "./lib/supabaseClient";

function Routes() {
  const { path } = useStore();
  const [page, param] = path;

  useEffect(() => {
    const titles: Record<string, string> = {
      catalog: "Browse Houses",
      property: "Property Details",
      agents: "Meet Our Agents",
      about: "About HOMIRA",
      flow: "Your HOMIRA Journey",
    };
    document.title = `${titles[page] ?? "Find Your Perfect Home"} | HOMIRA`;
  }, [page]);

  switch (page) {
    case "catalog":
      return <Catalog />;
    case "property":
      return <Property id={param} />;
    case "agents":
      return <Agents />;
    case "about":
      return <About />;
    case "flow":
      return <Flow step={param ?? "schedule"} />;
    default:
      return <Home />;
  }
}

export default function App() {

  // Test Supabase connection
  useEffect(() => {
    async function testConnection() {
      const { data, error } = await supabase
        .from("test_connection")
        .select("*");

      if (error) {
        console.error("Supabase error:", error.message);
      } else {
        console.log("Supabase connected!", data);
      }
    }

    testConnection();
  }, []);

  // HOMIRA real-estate application
  return (
    <StoreProvider>
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <main className="flex-1">
          <Routes />
        </main>
        <Footer />
      </div>

      <AuthModal />
    </StoreProvider>
  );
}
