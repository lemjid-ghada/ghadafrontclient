import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Home, HelpCircle, Settings, User, LogOut, ChevronDown, Bell } from "lucide-react";
import api from "../services/api";
import logo from "../assets/logo bank amen 3.jpg";

export default function Navbar({ onLogout }) {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const navigate = useNavigate();

  // ——— Vérifier l'authentification ———
  const checkAuth = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setIsAuthenticated(false);
      setUser(null);
      return;
    }

    try {
      const res = await api.get("/users/profile");
      setUser(res.data);
      setIsAuthenticated(true);
    } catch (error) {
      console.error("Erreur profil:", error);
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
          setIsAuthenticated(true);
        } catch {
          setIsAuthenticated(false);
        }
      } else {
        setIsAuthenticated(false);
      }
    }
  };

  // ——— Charger le profil au montant ———
  useEffect(() => {
    checkAuth();
  }, []);

  // ——— Écouter les changements de localStorage ———
  useEffect(() => {
    const handleStorageChange = () => {
      checkAuth();
    };

    // Écouter les changements de localStorage (pour les onglets multiples)
    window.addEventListener("storage", handleStorageChange);

    // Vérifier toutes les 5 secondes (pour détecter les changements dans le même onglet)
    const interval = setInterval(() => {
      const token = localStorage.getItem("token");
      // Si le token a changé, re-vérifier
      if (token && !isAuthenticated) {
        checkAuth();
      } else if (!token && isAuthenticated) {
        checkAuth();
      }
    }, 5000);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      clearInterval(interval);
    };
  }, [isAuthenticated]);

  // ——— Charger les notifications ———
  const fetchNotifications = async () => {
    if (!isAuthenticated) return;
    try {
      const res = await api.get("/notifications");
      setNotifications(res.data || []);
      const unread = (res.data || []).filter((n) => !n.read).length;
      setUnreadCount(unread);
    } catch (error) {
      console.error("Erreur chargement notifications:", error);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [isAuthenticated]);

  // ——— Marquer comme lu ———
  const markAsRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
      setUnreadCount((prev) => Math.max(prev - 1, 0));
    } catch (error) {
      console.error("Erreur:", error);
    }
  };

  // ——— Supprimer une notification ———
  const deleteNotification = async (id) => {
    try {
      await api.delete(`/notifications/${id}`);
      const wasUnread = notifications.find((n) => n.id === id)?.read === false;
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      if (wasUnread) setUnreadCount((prev) => Math.max(prev - 1, 0));
    } catch (error) {
      console.error("Erreur:", error);
    }
  };

  // ——— Tout marquer comme lu ———
  const markAllAsRead = async () => {
    try {
      await api.patch("/notifications/read-all");
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error("Erreur:", error);
    }
  };

  const getFullName = () => {
    if (!user) return "Client";
    return user.fullName || user.name || `${user.firstName || ""} ${user.lastName || ""}`.trim() || "Client";
  };

  const displayName = getFullName();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("userRole");
    setIsAuthenticated(false);
    setUser(null);
    if (onLogout) onLogout();
    navigate("/home");
  };

  const handleLogin = () => {
    navigate("/login");
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleString("fr-FR", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <nav className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-slate-200 shadow-sm">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <img
            src={logo}
            alt="Amen Bank"
            className="h-10 w-auto object-contain group-hover:scale-110 transition-transform duration-300"
          />
          <span className="hidden text-lg font-bold bg-gradient-to-r from-emerald-600 to-cyan-600 bg-clip-text text-transparent sm:inline">
            Amen Bank
          </span>
        </Link>

        {/* Liens de navigation */}
        <div className="hidden md:flex items-center gap-1">
          <Link
            to="/"
            className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium text-slate-600 hover:text-emerald-600 hover:bg-emerald-50 transition-all"
          >
            <Home className="h-4 w-4" />
            Accueil
          </Link>
          <Link
            to="/services"
            className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium text-slate-600 hover:text-emerald-600 hover:bg-emerald-50 transition-all"
          >
            <Settings className="h-4 w-4" />
            Services
          </Link>
          <Link
            to="/assistance"
            className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium text-slate-600 hover:text-emerald-600 hover:bg-emerald-50 transition-all"
          >
            <HelpCircle className="h-4 w-4" />
            Assistance
          </Link>
        </div>

        {/* Partie droite */}
        <div className="flex items-center gap-3">
          {/* 🔔 Notifications */}
          {isAuthenticated && (
            <div className="relative">
              <button
                onClick={() => {
                  setIsNotifOpen(!isNotifOpen);
                  if (isProfileOpen) setIsProfileOpen(false);
                }}
                className="relative p-2 rounded-full hover:bg-slate-100 transition-all"
              >
                <Bell className="h-5 w-5 text-slate-600" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white shadow-md">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>

              {isNotifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto bg-white rounded-xl shadow-2xl border border-slate-100 z-50">
                  <div className="sticky top-0 bg-white rounded-t-xl px-4 py-3 border-b border-slate-100 flex justify-between items-center">
                    <span className="font-semibold text-slate-900">Notifications</span>
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllAsRead}
                        className="text-xs text-emerald-600 hover:text-emerald-700 font-medium"
                      >
                        Tout marquer comme lu
                      </button>
                    )}
                  </div>

                  {notifications.length === 0 ? (
                    <div className="p-8 text-center text-slate-400">
                      <Bell className="h-10 w-10 mx-auto text-slate-300 mb-2" />
                      <p className="text-sm">Aucune notification</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {notifications.slice(0, 10).map((notif) => (
                        <div
                          key={notif.id}
                          className={`px-4 py-3 hover:bg-slate-50 transition-colors cursor-pointer ${
                            !notif.read ? "bg-emerald-50/30 border-l-4 border-emerald-500" : ""
                          }`}
                          onClick={() => {
                            if (!notif.read) markAsRead(notif.id);
                            if (notif.link) navigate(notif.link);
                            setIsNotifOpen(false);
                          }}
                        >
                          <div className="flex justify-between items-start gap-2">
                            <div className="flex-1 min-w-0">
                              <p className={`text-sm ${!notif.read ? "font-semibold" : "font-medium"} text-slate-900 truncate`}>
                                {notif.title}
                              </p>
                              <p className="text-xs text-slate-500 line-clamp-2 mt-0.5">
                                {notif.message}
                              </p>
                              <p className="text-[10px] text-slate-400 mt-1">
                                {formatDate(notif.createdAt)}
                              </p>
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteNotification(notif.id);
                              }}
                              className="text-slate-400 hover:text-red-500 transition-colors flex-shrink-0"
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="sticky bottom-0 bg-white rounded-b-xl px-4 py-2 border-t border-slate-100 text-center">
                    <Link
                      to="/notifications"
                      onClick={() => setIsNotifOpen(false)}
                      className="text-sm text-emerald-600 hover:text-emerald-700 font-medium"
                    >
                      Voir toutes les notifications →
                    </Link>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Profil ou Bouton Connexion */}
          {isAuthenticated ? (
            <div className="relative">
              <button
                onClick={() => {
                  setIsProfileOpen(!isProfileOpen);
                  if (isNotifOpen) setIsNotifOpen(false);
                }}
                className="flex items-center gap-2 px-3 py-2 rounded-full hover:bg-slate-100 transition-all"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-cyan-400 flex items-center justify-center text-white font-bold text-sm shadow-md">
                  {displayName.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm font-medium text-slate-700 hidden md:block">
                  {displayName}
                </span>
                <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${isProfileOpen ? 'rotate-180' : ''}`} />
              </button>

              {isProfileOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-slate-100 py-1 z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-100 bg-gradient-to-r from-emerald-50 to-cyan-50">
                    <p className="font-semibold text-slate-900">{displayName}</p>
                    <p className="text-xs text-slate-500">{user?.email}</p>
                  </div>
                  <Link
                    to="/profile"
                    className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-emerald-50 transition-colors"
                    onClick={() => setIsProfileOpen(false)}
                  >
                    <User className="h-4 w-4" />
                    Mon profil
                  </Link>
                  <Link
                    to="/dashboard"
                    className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-emerald-50 transition-colors"
                    onClick={() => setIsProfileOpen(false)}
                  >
                    <Home className="h-4 w-4" />
                    Tableau de bord
                  </Link>
                  <hr className="my-1 border-slate-100" />
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                    Déconnexion
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={handleLogin}
              className="px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-emerald-600 to-cyan-600 rounded-full hover:from-emerald-700 hover:to-cyan-700 transition-all shadow-md hover:shadow-lg"
            >
              🔑 Se connecter
            </button>
          )}
        </div>
      </div>

      {/* Overlay pour fermer les menus */}
      {(isNotifOpen || isProfileOpen) && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => {
            setIsNotifOpen(false);
            setIsProfileOpen(false);
          }}
        />
      )}
    </nav>
  );
}