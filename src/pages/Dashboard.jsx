import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

const formatCurrency = (value) =>
  `${Number(value || 0).toLocaleString("fr-TN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 3,
  })} DT`;

export default function Dashboard() {
  const navigate = useNavigate();

  // ——— États ———
  const [user, setUser] = useState(null); // ✅ null au lieu de "Client"
  const [accounts, setAccounts] = useState([]);
  const [totalBalance, setTotalBalance] = useState(0);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [quickStats, setQuickStats] = useState({
    pendingRequests: 0,
    activeCards: 0,
    nextAppointment: null,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // États pour les formulaires
  const [activeForm, setActiveForm] = useState(null);
  const [transferForm, setTransferForm] = useState({ recipient: "", amount: "", message: "" });
  const [loanForm, setLoanForm] = useState({ amount: "", duration: "", purpose: "" });
  const [feedback, setFeedback] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // ——— Vérifier la connexion ———
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
    }
  }, [navigate]);

  // ——— Chargement des données ———
  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      setError(null);
      try {
        // 1. Profil utilisateur
        const userRes = await api.get("/users/profile");
        setUser(userRes.data);

        // 2. Comptes
        const accountsRes = await api.get("/accounts");
        const accs = accountsRes.data || [];
        setAccounts(accs);
        const total = accs.reduce((sum, a) => sum + Number(a.balance || 0), 0);
        setTotalBalance(total);

        // 3. Transactions récentes (5 dernières) ✅ CORRIGÉ
        try {
          const txRes = await api.get("/transactions");
          setRecentTransactions(txRes.data.slice(0, 5));
        } catch (txErr) {
          console.warn("Impossible de charger les transactions:", txErr);
          setRecentTransactions([]);
        }

        // 4. Demandes en cours
        const requestsRes = await api.get("/requests");
        const pending = requestsRes.data.filter(r => r.status === "pending" || r.status === "in progress");

        // 5. Cartes actives
        const cardsRes = await api.get("/cards");
        const activeCards = cardsRes.data.filter(c => c.status === "active");

        // 6. Prochain rendez-vous
        const apptsRes = await api.get("/appointments");
        const nextAppt = apptsRes.data
          .filter(a => a.status === "confirmed" || a.status === "pending")
          .sort((a, b) => new Date(a.date) - new Date(b.date))[0] || null;

        setQuickStats({
          pendingRequests: pending.length,
          activeCards: activeCards.length,
          nextAppointment: nextAppt,
        });
      } catch (err) {
        console.error("Erreur chargement dashboard", err);
        setError("Impossible de charger vos données. Veuillez réessayer.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // ——— Fonction pour obtenir le nom complet ———
  const getFullName = () => {
    if (!user) return "Client";
    return user.fullName || user.name || `${user.firstName || ""} ${user.lastName || ""}`.trim() || "Client";
  };

  // ——— Virement ———
  const handleTransferSubmit = async (e) => {
    e.preventDefault();
    if (!transferForm.recipient || !transferForm.amount || Number(transferForm.amount) <= 0) {
      setFeedback("Veuillez remplir tous les champs.");
      return;
    }
    setSubmitting(true);
    setFeedback("");
    try {
      await api.post("/transactions/transfer", {
        toAccountId: transferForm.recipient,
        amount: Number(transferForm.amount),
        description: transferForm.message,
      });
      setFeedback(`Virement de ${formatCurrency(transferForm.amount)} envoyé avec succès.`);
      setTransferForm({ recipient: "", amount: "", message: "" });
      
      // Rafraîchir les données
      const accountsRes = await api.get("/accounts");
      setAccounts(accountsRes.data);
      const total = accountsRes.data.reduce((sum, a) => sum + Number(a.balance || 0), 0);
      setTotalBalance(total);
      
      const txRes = await api.get("/transactions");
      setRecentTransactions(txRes.data.slice(0, 5));
    } catch (err) {
      console.error(err);
      setFeedback(err.response?.data?.message || "Erreur lors du virement.");
    } finally {
      setSubmitting(false);
    }
  };

  // ——— Demande de prêt ———
  const handleLoanSubmit = async (e) => {
    e.preventDefault();
    if (!loanForm.amount || Number(loanForm.amount) <= 0 || !loanForm.duration) {
      setFeedback("Veuillez remplir tous les champs.");
      return;
    }
    setSubmitting(true);
    setFeedback("");
    try {
      await api.post("/requests", {
        type: "Prêt personnel",
        description: `Montant: ${loanForm.amount} DT, Durée: ${loanForm.duration}, Objet: ${loanForm.purpose}`,
      });
      setFeedback(`Demande de prêt de ${formatCurrency(loanForm.amount)} DT enregistrée.`);
      setLoanForm({ amount: "", duration: "", purpose: "" });
      setActiveForm(null);
    } catch (err) {
      console.error(err);
      setFeedback(err.response?.data?.message || "Erreur lors de la demande.");
    } finally {
      setSubmitting(false);
    }
  };

  // ——— États de chargement / erreur ———
  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center rounded-3xl border border-slate-200 bg-white/80 text-slate-500 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent" />
          <span>Chargement de votre tableau de bord…</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-center text-red-700">
        {error}
        <button
          onClick={() => window.location.reload()}
          className="ml-4 rounded-full bg-red-100 px-4 py-2 text-sm font-semibold hover:bg-red-200"
        >
          Réessayer
        </button>
      </div>
    );
  }

  // ——— RENDU ———
  return (
    <div className="space-y-6">
      {/* En‑tête personnalisé */}
      <header className="rounded-[32px] border border-emerald-100 bg-gradient-to-br from-emerald-700 via-teal-700 to-cyan-700 p-6 text-white shadow-[0_22px_70px_-20px_rgba(16,185,129,0.55)]">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-emerald-100">Bienvenue chez Banque Amén</p>
            <h2 className="mt-2 text-3xl font-semibold">
              Bonjour, {user ? getFullName() : "..."} 👋
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-emerald-50">
              Solde total de vos comptes : <span className="font-bold">{formatCurrency(totalBalance)}</span>
            </p>
          </div>
          <div className="rounded-2xl bg-white/15 px-4 py-3 backdrop-blur">
            <p className="text-sm text-emerald-50">Protection renforcée</p>
            <p className="text-lg font-semibold">Votre compte est sécurisé</p>
          </div>
        </div>
      </header>

      {/* Grille : Compte principal + Actions rapides */}
      <div className="grid gap-4 xl:grid-cols-[1.35fr_0.85fr]">
        <section className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-500">Compte principal</p>
              <h3 className="mt-1 text-2xl font-semibold text-slate-900">
                {accounts.length > 0 ? formatCurrency(accounts[0]?.balance || 0) : "—"}
              </h3>
            </div>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700">
              {accounts.length} compte(s)
            </span>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Virements rapides</p>
              <p className="mt-1 font-semibold text-slate-900">Gratuits depuis l'application</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Paiement sans contact</p>
              <p className="mt-1 font-semibold text-slate-900">Activé sur vos cartes</p>
            </div>
          </div>
        </section>

        <section className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Actions rapides</h3>
          <div className="mt-4 space-y-3">
            <button
              type="button"
              onClick={() => {
                setActiveForm("transfer");
                setFeedback("");
              }}
              className="w-full rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              Envoyer un virement
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveForm("loan");
                setFeedback("");
              }}
              className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Demander un prêt
            </button>
          </div>
        </section>
      </div>

      {/* Formulaire actif */}
      {activeForm && (
        <section className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
          {feedback && (
            <div
              className={`rounded-2xl p-4 text-sm font-medium ${
                feedback.includes("succès") || feedback.includes("enregistrée")
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-rose-50 text-rose-600"
              }`}
            >
              {feedback}
            </div>
          )}

          {activeForm === "transfer" ? (
            <form onSubmit={handleTransferSubmit} className="mt-4 grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Compte ou RIB destinataire</label>
                <input
                  required
                  value={transferForm.recipient}
                  onChange={(e) => setTransferForm({ ...transferForm, recipient: e.target.value })}
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                  placeholder="Numéro de compte ou RIB"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Montant</label>
                <input
                  required
                  type="number"
                  min="1"
                  step="0.001"
                  value={transferForm.amount}
                  onChange={(e) => setTransferForm({ ...transferForm, amount: e.target.value })}
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                  placeholder="2500"
                />
              </div>
              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-slate-700">Message (optionnel)</label>
                <textarea
                  value={transferForm.message}
                  onChange={(e) => setTransferForm({ ...transferForm, message: e.target.value })}
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                  rows="3"
                  placeholder="Ajouter une note"
                />
              </div>
              <div className="md:col-span-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setActiveForm(null)}
                  className="rounded-2xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                >
                  {submitting ? "Envoi..." : "Envoyer le virement"}
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleLoanSubmit} className="mt-4 grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Montant souhaité</label>
                <input
                  required
                  type="number"
                  min="1"
                  step="100"
                  value={loanForm.amount}
                  onChange={(e) => setLoanForm({ ...loanForm, amount: e.target.value })}
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                  placeholder="10000"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Durée</label>
                <select
                  required
                  value={loanForm.duration}
                  onChange={(e) => setLoanForm({ ...loanForm, duration: e.target.value })}
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                >
                  <option value="">Sélectionner</option>
                  <option value="12 mois">12 mois</option>
                  <option value="24 mois">24 mois</option>
                  <option value="36 mois">36 mois</option>
                  <option value="48 mois">48 mois</option>
                  <option value="60 mois">60 mois</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-slate-700">Objet du prêt</label>
                <textarea
                  required
                  value={loanForm.purpose}
                  onChange={(e) => setLoanForm({ ...loanForm, purpose: e.target.value })}
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                  rows="3"
                  placeholder="Préciser votre projet"
                />
              </div>
              <div className="md:col-span-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setActiveForm(null)}
                  className="rounded-2xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                >
                  {submitting ? "Envoi..." : "Soumettre la demande"}
                </button>
              </div>
            </form>
          )}
        </section>
      )}

      {/* Statistiques rapides + Transactions récentes */}
      <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="grid gap-4">
          <div className="rounded-[24px] border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <p className="text-sm text-slate-500">Demandes en cours</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">{quickStats.pendingRequests}</p>
            <p className="mt-1 text-sm text-slate-500">
              {quickStats.pendingRequests > 0 ? `${quickStats.pendingRequests} demande(s) en attente` : "Aucune demande en cours"}
            </p>
          </div>
          <div className="rounded-[24px] border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <p className="text-sm text-slate-500">Cartes actives</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">{quickStats.activeCards}</p>
            <p className="mt-1 text-sm text-slate-500">
              {quickStats.activeCards > 0 ? `${quickStats.activeCards} carte(s) active(s)` : "Aucune carte active"}
            </p>
          </div>
          <div className="rounded-[24px] border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <p className="text-sm text-slate-500">Prochain rendez-vous</p>
            <p className="mt-2 text-xl font-semibold text-slate-900">
              {quickStats.nextAppointment ? (
                <>
                  {quickStats.nextAppointment.type}
                  <span className="ml-2 text-base font-normal text-slate-500">
                    le {new Date(quickStats.nextAppointment.date).toLocaleString("fr-FR", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </span>
                </>
              ) : (
                "Aucun rendez-vous programmé"
              )}
            </p>
          </div>
        </section>

        <section className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-900">Transactions récentes</h3>
            <button
              type="button"
              onClick={() => navigate("/transactions/all")}
              className="text-sm font-medium text-emerald-600 hover:underline"
            >
              Voir tout
            </button>
          </div>
          <div className="mt-4 space-y-3">
            {recentTransactions.length === 0 ? (
              <p className="text-sm text-slate-500">Aucune transaction récente.</p>
            ) : (
              recentTransactions.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3 transition hover:bg-slate-100"
                >
                  <div>
                    <p className="font-medium text-slate-800">{tx.type}</p>
                    <p className="text-sm text-slate-500">
                      {new Date(tx.createdAt).toLocaleString("fr-FR", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>
                  </div>
                  <p className={`font-semibold ${tx.type === 'deposit' || tx.type === 'credit' ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {tx.type === 'deposit' || tx.type === 'credit' ? '+' : '-'} {formatCurrency(tx.amount)}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}