import { useEffect, useState } from "react";
import api from "../services/api";
import { Link } from "react-router-dom";

const formatCurrency = (value) =>
  `${Number(value || 0).toLocaleString("fr-TN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 3,
  })} DT`;

const getTone = (type = "") => {
  const normalized = type.toLowerCase();
  if (normalized.includes("depot") || normalized.includes("crédit") || normalized.includes("salaire") || normalized.includes("revenu")) {
    return { badge: "bg-emerald-50 text-emerald-700", amount: "text-emerald-600", icon: "+" };
  }
  if (normalized.includes("retrait") || normalized.includes("paiement") || normalized.includes("virement") || normalized.includes("achat")) {
    return { badge: "bg-rose-50 text-rose-700", amount: "text-slate-900", icon: "−" };
  }
  return { badge: "bg-slate-100 text-slate-700", amount: "text-slate-900", icon: "•" };
};

export default function AllTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [accounts, setAccounts] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        // Récupérer les comptes pour afficher le nom/numéro
        const accountsRes = await api.get("/accounts");
        setAccounts(accountsRes.data);

        // Récupérer toutes les transactions
        const txRes = await api.get("/transactions/all");
        setTransactions(txRes.data);
      } catch (error) {
        console.error("Erreur chargement des transactions globales", error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // Fonction pour obtenir le numéro de compte à partir d'un ID
  const getAccountNumber = (accountId) => {
    const acc = accounts.find(a => a.id === accountId);
    return acc ? acc.accountNumber : "Compte inconnu";
  };

  // Filtrage
  const filteredTransactions = transactions.filter((tx) => {
    const searchText = `${tx.type || ""} ${tx.description || ""} ${tx.amount || ""} ${getAccountNumber(tx.fromAccountId) || ""} ${getAccountNumber(tx.toAccountId) || ""}`.toLowerCase();
    const matchesSearch = searchText.includes(search.toLowerCase());

    const normalizedType = (tx.type || "").toLowerCase();
    const matchesFilter =
      filter === "all" ||
      (filter === "credit" && (normalizedType.includes("depot") || normalizedType.includes("crédit") || normalizedType.includes("salaire") || normalizedType.includes("revenu"))) ||
      (filter === "debit" && (normalizedType.includes("retrait") || normalizedType.includes("paiement") || normalizedType.includes("achat"))) ||
      (filter === "transfer" && normalizedType.includes("virement"));

    return matchesSearch && matchesFilter;
  });

  // Statistiques globales
  const incoming = transactions.reduce((sum, tx) => {
    const normalizedType = (tx.type || "").toLowerCase();
    const isIncoming = normalizedType.includes("depot") || normalizedType.includes("crédit") || normalizedType.includes("salaire") || normalizedType.includes("revenu");
    return isIncoming ? sum + Number(tx.amount || 0) : sum;
  }, 0);

  const outgoing = transactions.reduce((sum, tx) => {
    const normalizedType = (tx.type || "").toLowerCase();
    const isOutgoing = normalizedType.includes("retrait") || normalizedType.includes("paiement") || normalizedType.includes("achat") || normalizedType.includes("virement");
    return isOutgoing ? sum + Number(tx.amount || 0) : sum;
  }, 0);

  if (loading) {
    return <div className="p-6">Chargement de toutes vos transactions...</div>;
  }

  return (
    <div className="space-y-6">
      <header className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-emerald-600">Vue globale</p>
            <h2 className="mt-2 text-3xl font-semibold text-slate-900">Toutes vos transactions</h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-500">
              Retrouvez l’intégralité de vos mouvements sur l’ensemble de vos comptes.
            </p>
          </div>
          <div className="rounded-2xl bg-emerald-50 px-4 py-3 text-emerald-700">
            <p className="text-sm">Total des opérations</p>
            <p className="text-lg font-semibold">{transactions.length} mouvements</p>
          </div>
        </div>
      </header>

      {/* Statistiques */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-[24px] border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">Total entrées</p>
          <p className="mt-2 text-2xl font-semibold text-emerald-600">{formatCurrency(incoming)}</p>
        </div>
        <div className="rounded-[24px] border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">Total sorties</p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">{formatCurrency(outgoing)}</p>
        </div>
        <div className="rounded-[24px] border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">Solde global</p>
          <p className="mt-2 text-2xl font-semibold text-cyan-700">{formatCurrency(incoming - outgoing)}</p>
        </div>
      </div>

      {/* Filtres et recherche */}
      <div className="rounded-[24px] border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par type, montant, compte..."
            className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 lg:max-w-md"
          />
          <div className="flex flex-wrap gap-2">
            {[
              { id: "all", label: "Tous" },
              { id: "credit", label: "Crédits" },
              { id: "debit", label: "Débits" },
              { id: "transfer", label: "Virements" },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setFilter(item.id)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  filter === item.id ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Liste des transactions */}
        <div className="mt-4 space-y-3">
          {filteredTransactions.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
              Aucune transaction ne correspond à votre recherche.
            </div>
          ) : (
            filteredTransactions.map((tx) => {
              const tone = getTone(tx.type);
              return (
                <div
                  key={tx.id}
                  className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 transition hover:border-emerald-300 hover:bg-white sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3">
                    <div className={`rounded-2xl px-3 py-2 text-sm font-semibold ${tone.badge}`}>
                      {tone.icon}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">{tx.type}</p>
                      <p className="text-sm text-slate-500">
                        {new Date(tx.createdAt).toLocaleString("fr-FR", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </p>
                      <p className="text-xs text-slate-400">
                        {tx.fromAccountId && `De: ${getAccountNumber(tx.fromAccountId)}`}
                        {tx.toAccountId && ` → Vers: ${getAccountNumber(tx.toAccountId)}`}
                      </p>
                    </div>
                  </div>
                  <p className={`text-lg font-semibold ${tone.amount}`}>
                    {tone.icon} {formatCurrency(tx.amount)}
                  </p>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Lien retour */}
      <div className="text-center">
        <Link to="/accounts" className="text-sm text-emerald-600 hover:underline">
          ← Retourner à la vue des comptes
        </Link>
      </div>
    </div>
  );
}