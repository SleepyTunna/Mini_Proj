import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from "./components/Navbar";
import Landing from "./pages/Landing";
import LandingModern from "./pages/LandingModern";
import CareerPath from "./pages/CareerPath";
import CategoryDetail from "./pages/CategoryDetail";
import Roadmap from "./pages/Roadmap";
import Flowchart from "./pages/Flowchart";
import LoadingScreen from "./components/LoadingScreen";
import { AppProvider } from "./context/AppContext";
import { testApiConnection } from "./test_api_connection";
import "./styles/modern-theme.css";
import "./index.css"; // This imports global-theme.css

function AppContent() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Test API connection on app start
    testApiConnection();
    
    // Initialize scroll animations after load
    import("./utils/scrollAnimations").then(module => {
      module.initAllScrollAnimations();
    });
    
    import("./utils/interactiveEffects").then(module => {
      module.initAllInteractiveEffects();
    });
  }, []);

  return (
    <>
      {isLoading && <LoadingScreen onComplete={() => setIsLoading(false)} />}
      <div className="min-h-screen relative" style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)', transition: 'background-color 0.3s ease, color 0.3s ease' }}>
        <Navbar />
        
        <Routes>
          <Route path="/" element={<LandingModern />} />
          <Route path="/career-path" element={<CareerPath />} />
          <Route path="/category/:categoryId" element={<CategoryDetail />} />
          <Route path="/roadmap" element={<Roadmap />} />
          <Route path="/flowchart" element={<Flowchart />} />
        </Routes>
      </div>
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Router>
        <AppContent />
      </Router>
    </AppProvider>
  );
}