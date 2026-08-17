import { useEffect, useState } from "react";
import api from "../services/api";
import { deposit } from "../services/transactions";

const formatCurrency = (value) =>
  `${Number(value || 0).toLocaleString("fr-TN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 3,
  })} DT`;

export default function Accounts() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [depositValues, setDepositValues] = useState({});
  const [feedback, setFeedback] = useState({});

  // Récupération du rôle depuis localStorage
  const userRole = localStorage.getItem("userRole");
  const canDeposit = userRole === "admin" || userRole === "conseiller";

  const fetchAccounts = async () => {
    try {
      const response = await api.get("/accounts");
      setAccounts(response.data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  const handleDeposit = async (accountId) => {
    const amount = depositValues[accountId];

    if (!amount || Number(amount) <= 0) {
      setFeedback((prev) => ({
        ...prev,
        [accountId]: { type: "error", message: "Saisissez un montant valide." },
      }));
      return;
    }

    try {
      await deposit(accountId, Number(amount));
      setFeedback((prev) => ({
        ...prev,
        [accountId]: { type: "success", message: "Dépôt enregistré avec succès." },
      }));
      setDepositValues((prev) => ({ ...prev, [accountId]: "" }));
      fetchAccounts();
    } catch (error) {
      console.log(error);
      setFeedback((prev) => ({
        ...prev,
        [accountId]: {
          type: "error",
          message: error.response?.data?.message || "Erreur lors du dépôt",
        },
      }));
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[240px] items-center justify-center rounded-[24px] border border-slate-200 bg-white/80 text-slate-600 shadow-sm">
        Chargement de vos comptes...
      </div>
    );
  }

  const totalBalance = accounts.reduce((sum, account) => sum + Number(account.balance || 0), 0);

  return (
    <div className="space-y-6">
      <header className="rounded-[32px] border border-emerald-100 bg-gradient-to-br from-emerald-700 via-teal-700 to-cyan-700 p-6 text-white shadow-[0_24px_70px_-22px_rgba(16,185,129,0.55)]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-emerald-100">Mes comptes</p>
            <h2 className="mt-2 text-3xl font-semibold">Gérez vos comptes avec élégance</h2>
            <p className="mt-2 max-w-2xl text-sm text-emerald-50">
              Consultez vos soldes, déposez rapidement des fonds et suivez l’historique de chaque compte en un instant.
            </p>
          </div>
          <div className="rounded-2xl bg-white/15 px-4 py-3 backdrop-blur">
            <p className="text-sm text-emerald-50">Solde total</p>
            <p className="text-xl font-semibold">{formatCurrency(totalBalance)}</p>
          </div>
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-[24px] border border-slate-200 bg-white/80 p-5 shadow-sm backdrop-blur">
          <p className="text-sm font-semibold uppercase tracking-[0.28em] text-slate-500">Vue d’ensemble</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-emerald-50 p-4">
              <p className="text-sm text-emerald-700">Comptes actifs</p>
              <p className="mt-1 text-2xl font-semibold text-slate-900">{accounts.length}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Dépôt instantané</p>
              <p className="mt-1 text-lg font-semibold text-slate-900">24/7 depuis l’appli</p>
            </div>
          </div>
        </div>

        <div className="rounded-[24px] border border-slate-200 bg-white/80 p-5 shadow-sm backdrop-blur">
          <p className="text-sm font-semibold uppercase tracking-[0.28em] text-slate-500">Sécurité</p>
          <p className="mt-3 text-lg font-semibold text-slate-900">Votre espace est protégé par une sécurisation avancée.</p>
          <p className="mt-2 text-sm text-slate-500">Recevez des confirmations instantanées à chaque opération sensible.</p>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        {accounts.map((account) => (
          <article
            key={account.id}
            className="group rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.28em] text-emerald-600">{account.type}</p>
                <p className="mt-3 text-3xl font-semibold text-slate-900">{formatCurrency(account.balance)}</p>
              </div>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">Actif</span>
            </div>

            <div className="mt-5 rounded-2xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Numéro de compte</p>
              <p className="mt-1 font-semibold text-slate-900">{account.accountNumber}</p>
            </div>

            {/* Zone conditionnelle : dépôt ou message informatif */}
            {canDeposit ? (
              <div className="mt-4 space-y-3">
                <label className="block text-sm font-medium text-slate-700">Montant du dépôt</label>
                <input
                  type="number"
                  min="1"
                  placeholder="Ex. 250"
                  value={depositValues[account.id] || ""}
                  onChange={(event) =>
                    setDepositValues((prev) => ({ ...prev, [account.id]: event.target.value }))
                  }
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={() => handleDeposit(account.id)}
                  className="w-full rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
                >
                  Déposer maintenant
                </button>
                {feedback[account.id] ? (
                  <p
                    className={`rounded-2xl px-3 py-2 text-sm ${
                      feedback[account.id].type === "success"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-rose-50 text-rose-600"
                    }`}
                  >
                    {feedback[account.id].message}
                  </p>
                ) : null}
              </div>
            ) : (
              <div className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
                💬 Pour effectuer un dépôt, veuillez contacter votre conseiller bancaire ou vous rendre en agence.
              </div>
            )}

            <button
              type="button"
              onClick={() => (window.location.href = `/transactions/${account.id}`)}
              className="mt-4 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Voir l’historique
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}