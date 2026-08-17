import { NavLink } from "react-router-dom";

const links = [
  { to: "/dashboard", label: "Tableau de bord", icon: "◫" }, // ✅ corrigé
  { to: "/accounts", label: "Mes comptes", icon: "◍" },
  { to: "/savings", label: "Épargne", icon: "✦" },
  { to: "/requests", label: "Mes demandes", icon: "◐" },
  { to: "/cards", label: "Mes cartes", icon: "◔" },
  { to: "/appointments", label: "Rendez-vous", icon: "◌" },
  { to: "/ai", label: "Assistant IA", icon: "◎" },
  { to: "/notifications", label: "Notifications", icon: "◈" },
  { to: "/profile", label: "Profil", icon: "◑" },
  { to: "/support", label: "Support", icon: "❖" },
  { to: "/transfer", label: "Virement", icon: "💸" },
  { to: "/transactions/1", label: "Historique", icon: "📜" },
];

export default function Sidebar({ onLogout }) {
  return (
    <aside className="w-full border-b border-slate-200 bg-white/90 p-4 shadow-[0_8px_30px_rgba(15,23,42,0.06)] backdrop-blur lg:min-h-screen lg:w-72 lg:border-b-0 lg:border-r lg:p-6">
      <div className="rounded-[24px] bg-gradient-to-br from-emerald-700 via-teal-700 to-cyan-700 p-4 text-white shadow-xl">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 text-lg font-semibold">
            BA
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.3em] text-emerald-100">Banque Amén</p>
            <h1 className="text-lg font-semibold">Espace client</h1>
          </div>
        </div>
      </div>

      <nav className="mt-6 space-y-1.5">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-medium transition ${
                isActive
                  ? "bg-emerald-50 text-emerald-700 shadow-sm"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`
            }
          >
            <span className="text-base">{link.icon}</span>
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-8 rounded-[22px] border border-emerald-100 bg-emerald-50 p-4 text-sm text-slate-700">
        <p className="font-semibold">Besoin d’aide ?</p>
        <p className="mt-1 text-slate-500">Notre assistant IA vous accompagne 24/7.</p>
      </div>

      <button
        type="button"
        onClick={onLogout}
        className="mt-4 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
      >
        Déconnexion
      </button>
    </aside>
  );
}