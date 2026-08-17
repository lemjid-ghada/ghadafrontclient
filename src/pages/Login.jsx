import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import heroIllustration from "../assets/bank-amen-hero.svg";
import api from "../services/api";

export default function Login({ onLogin }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ clientId: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // ✅ Redirection si déjà connecté
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      navigate('/dashboard', { replace: true });
    }
  }, [navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.clientId.trim() || !formData.password.trim()) {
      setError("Veuillez renseigner votre email et votre mot de passe.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await api.post("/auth/login", {
        email: formData.clientId,
        password: formData.password,
      });

      // ✅ Stocker les données
      localStorage.setItem("token", response.data.access_token);
      localStorage.setItem("user", JSON.stringify(response.data.user));
      localStorage.setItem("userRole", response.data.user?.role || 'client');

      // ✅ Appeler onLogin si fourni
      if (onLogin && typeof onLogin === 'function') {
        onLogin();
      }

      // ✅ Rediriger vers le dashboard client
      navigate("/dashboard", { replace: true });

    } catch (error) {
      console.log(error);
      setError(
        error.response?.data?.message ||
        "Email ou mot de passe incorrect."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(16,185,129,0.2),_transparent_35%),linear-gradient(135deg,_#f8fafc_0%,_#ecfeff_40%,_#f0fdf4_100%)] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto flex max-w-6xl flex-col overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-[0_30px_80px_-20px_rgba(15,118,110,0.35)] lg:flex-row">
        {/* Partie gauche - Hero */}
        <div className="relative flex-1 overflow-hidden bg-gradient-to-br from-emerald-700 via-teal-700 to-cyan-700 p-8 text-white sm:p-10 lg:p-12">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(255,255,255,0.22),_transparent_35%)]" />
          <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/15 blur-3xl" />
          <div className="absolute bottom-0 left-0 h-40 w-40 rounded-full bg-emerald-400/20 blur-3xl" />

          <div className="relative flex h-full flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-3 rounded-full border border-white/20 bg-white/10 px-4 py-2 backdrop-blur">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-sm font-semibold">
                  BA
                </div>
                <span className="text-sm font-semibold tracking-[0.3em] text-emerald-50">
                  BANQUE AMÉN
                </span>
              </div>

              <h1 className="mt-6 text-3xl font-semibold leading-tight sm:text-4xl">
                Bienvenue dans votre espace client
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-7 text-emerald-50 sm:text-base">
                Gérez vos comptes, vos virements et vos demandes en toute simplicité.
                L'accès client est créé et activé par un administrateur de la banque.
              </p>
            </div>

            <div className="mt-8 rounded-[24px] border border-white/20 bg-white/10 p-4 shadow-lg backdrop-blur">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold">Accès sécurisé</p>
                  <p className="mt-1 text-sm text-emerald-50">
                    Protection renforcée et connexion rapide depuis votre navigateur.
                  </p>
                </div>
                <div className="rounded-2xl bg-emerald-400/20 px-3 py-2 text-sm font-semibold text-emerald-100">
                  24/7
                </div>
              </div>
            </div>

            <div className="mt-6 rounded-[28px] border border-white/20 bg-slate-950/10 p-3 backdrop-blur-sm">
              <img
                src={heroIllustration}
                alt="Illustration de la Banque Amén"
                className="h-auto w-full rounded-[22px] object-cover shadow-lg"
              />
            </div>
          </div>
        </div>

        {/* Partie droite - Formulaire */}
        <div className="flex-1 p-6 sm:p-8 lg:p-10">
          <div className="mx-auto max-w-md">
            <div className="text-center lg:text-left">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-600">
                Connexion client
              </p>
              <h2 className="mt-3 text-2xl font-semibold text-slate-900">
                Connectez-vous à votre espace
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Pas d'inscription en ligne. Votre compte doit être ajouté par un administrateur.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-8 space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Adresse email
                </label>
                <input
                  required
                  value={formData.clientId}
                  onChange={(event) =>
                    setFormData((current) => ({ ...current, clientId: event.target.value }))
                  }
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:bg-white"
                  placeholder="Tapez votre email"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Mot de passe
                </label>
                <input
                  required
                  type="password"
                  value={formData.password}
                  onChange={(event) =>
                    setFormData((current) => ({ ...current, password: event.target.value }))
                  }
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:bg-white"
                  placeholder="••••••••"
                />
              </div>

              {error ? (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {error}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition duration-200 hover:-translate-y-0.5 hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Connexion en cours...' : 'Se connecter'}
              </button>
            </form>

            <div className="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-sm text-slate-700">
              <p className="font-semibold">Besoin d'un accès ?</p>
              <p className="mt-1 text-slate-600">
                Contactez l'administrateur pour obtenir vos identifiants et activer votre espace.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}