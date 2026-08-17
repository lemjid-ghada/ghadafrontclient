import { useState } from "react";
import { BrowserRouter, Navigate, Route, Routes, Outlet } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import AIChat from "./pages/AIChat";
import Accounts from "./pages/Accounts";
import Appointments from "./pages/Appointments";
import Cards from "./pages/Cards";
import Notifications from "./pages/Notifications";
import Profil from "./pages/profil";
import Requests from "./pages/Requests";
import Savings from "./pages/Savings";
import Support from "./pages/Support";
import Login from "./pages/Login";
import TransactionHistory from "./pages/TransactionHistory";
import Transfer from "./pages/Transfer";
import AllTransactions from "./pages/AllTransactions";
import OpenAccount from "./pages/OpenAccount";
import Services from "./pages/Services";
import Assistance from "./pages/Assistance";
import Home from "./pages/Home";

// ——— LAYOUT PROTÉGÉ (Sidebar SEULEMENT, Navbar est GLOBALE) ———
function AppLayout({ onLogout }) {
  const token = localStorage.getItem("token");
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(16,185,129,0.12),_transparent_30%),linear-gradient(135deg,_#f8fafc_0%,_#f3f7fb_100%)] text-slate-800">
      <div className="flex min-h-screen flex-col lg:flex-row">
        <Sidebar onLogout={onLogout} />
        <div className="flex flex-1 flex-col">
          {/* ❌ SUPPRIMÉ : Navbar (elle est déjà globale) */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8">
            <div className="mx-auto max-w-7xl">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

// ——— COMPOSANT PRINCIPAL ———
export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem("token"));

  const handleLogin = () => {
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
  };

  return (
    <BrowserRouter>
      {/* ✅ Navbar GLOBALE - UNE SEULE pour TOUTES les pages */}
      <Navbar onLogout={handleLogout} />
      
      <Routes>
        {/* ========== ROUTES PUBLIQUES (sans Sidebar) ========== */}
        <Route path="/" element={<Home />} />
        <Route path="/home" element={<Home />} />
        <Route path="/open-account" element={<OpenAccount />} />
        <Route path="/services" element={<Services />} />
        <Route path="/assistance" element={<Assistance />} />
        <Route path="/login" element={<Login onLogin={handleLogin} />} />

        {/* ========== ROUTES PROTÉGÉES (avec Sidebar) ========== */}
        <Route element={<AppLayout onLogout={handleLogout} />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/accounts" element={<Accounts />} />
          <Route path="/savings" element={<Savings />} />
          <Route path="/requests" element={<Requests />} />
          <Route path="/cards" element={<Cards />} />
          <Route path="/appointments" element={<Appointments />} />
          <Route path="/ai" element={<AIChat />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/profile" element={<Profil />} />
          <Route path="/support" element={<Support />} />
          <Route path="/transfer" element={<Transfer />} />
          <Route path="/transactions/:accountId" element={<TransactionHistory />} />
          <Route path="/transactions/all" element={<AllTransactions />} />
        </Route>

        {/* ========== REDIRECTION 404 ========== */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}