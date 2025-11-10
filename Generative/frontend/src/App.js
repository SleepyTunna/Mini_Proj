import React, { useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from "./components/Navbar";
import Landing from "./pages/Landing";
import CareerPath from "./pages/CareerPath";
import Roadmap from "./pages/Roadmap";
import Flowchart from "./pages/Flowchart";
import BookTest from "./pages/BookTest";
import AIChatBot from "./components/AIChatBot";
import { AppProvider } from "./context/AppContext";
import { testApiConnection } from "./test_api_connection";

function AppContent() {
  useEffect(() => {
    // Test API connection on app start
    testApiConnection();
  }, []);
  return (
    <div className="bg-white text-gray-800 transition-colors min-h-screen professional-background">
      <Navbar />
        
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/career-path" element={<CareerPath />} />
        <Route path="/roadmap" element={<Roadmap />} />
        <Route path="/flowchart" element={<Flowchart />} />
        <Route path="/book-test" element={<BookTest />} />
      </Routes>
      <AIChatBot />
    </div>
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