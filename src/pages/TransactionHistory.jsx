import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getHistory } from "../services/transactions";
import api from "../services/api";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";

// ——— UTILITAIRES ———
const formatCurrency = (value) =>
  `${Number(value || 0).toLocaleString("fr-TN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 3,
  })} DT`;

const getTone = (type = "") => {
  const normalized = type.toLowerCase();
  if (normalized.includes("depot") || normalized.includes("crédit") || normalized.includes("salaire") || normalized.includes("revenu")) {
    return { badge: "bg-emerald-100 text-emerald-700", amount: "text-emerald-600", icon: "+" };
  }
  if (normalized.includes("retrait") || normalized.includes("paiement") || normalized.includes("virement") || normalized.includes("achat")) {
    return { badge: "bg-rose-100 text-rose-700", amount: "text-rose-600", icon: "−" };
  }
  return { badge: "bg-slate-100 text-slate-700", amount: "text-slate-900", icon: "•" };
};

// ——— COMPOSANT ———
export default function TransactionHistory() {
  const { accountId } = useParams();
  const navigate = useNavigate();

  const [accounts, setAccounts] = useState([]);
  const [selectedAccountId, setSelectedAccountId] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loadingAccounts, setLoadingAccounts] = useState(true);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  // 1. Charger les comptes
  useEffect(() => {
    const loadAccounts = async () => {
      try {
        const response = await api.get("/accounts");
        const data = response.data;
        setAccounts(data);

        let selectedId = null;
        if (accountId) {
          const found = data.find(acc => acc.id === Number(accountId));
          if (found) selectedId = found.id;
        }
        if (!selectedId && data.length > 0) {
          selectedId = data[0].id;
        }
        setSelectedAccountId(selectedId);
      } catch (error) {
        console.error("Erreur chargement comptes", error);
      } finally {
        setLoadingAccounts(false);
      }
    };
    loadAccounts();
  }, [accountId]);

  // 2. Charger l'historique du compte sélectionné
  useEffect(() => {
    if (!selectedAccountId) return;

    const loadHistory = async () => {
      setLoadingHistory(true);
      try {
        const response = await getHistory(selectedAccountId);
        setTransactions(response.data);
      } catch (error) {
        console.error("Erreur historique", error);
        setTransactions([]);
      } finally {
        setLoadingHistory(false);
      }
    };

    loadHistory();
  }, [selectedAccountId]);

  const handleAccountChange = (newId) => {
    setSelectedAccountId(newId);
    navigate(`/transactions/${newId}`);
  };

  // Filtrage
  const filteredTransactions = transactions.filter((tx) => {
    const searchText = `${tx.type || ""} ${tx.description || ""} ${tx.amount || ""}`.toLowerCase();
    const matchesSearch = searchText.includes(search.toLowerCase());
    const normalizedType = (tx.type || "").toLowerCase();
    const matchesFilter =
      filter === "all" ||
      (filter === "credit" && (normalizedType.includes("depot") || normalizedType.includes("crédit") || normalizedType.includes("salaire") || normalizedType.includes("revenu"))) ||
      (filter === "debit" && (normalizedType.includes("retrait") || normalizedType.includes("paiement") || normalizedType.includes("achat"))) ||
      (filter === "transfer" && normalizedType.includes("virement"));
    return matchesSearch && matchesFilter;
  });

  // Calcul entrées / sorties (correction pour les virements)
  const incoming = transactions.reduce((sum, tx) => {
    if (tx.toAccountId === selectedAccountId) {
      return sum + Number(tx.amount || 0);
    }
    const type = (tx.type || "").toLowerCase();
    const isIncoming = type.includes("depot") || type.includes("dépôt") || type.includes("crédit") || type.includes("salaire") || type.includes("revenu") || type.includes("deposit") || type.includes("credit");
    return isIncoming ? sum + Number(tx.amount || 0) : sum;
  }, 0);

  const outgoing = transactions.reduce((sum, tx) => {
    if (tx.fromAccountId === selectedAccountId) {
      return sum + Number(tx.amount || 0);
    }
    const type = (tx.type || "").toLowerCase();
    const isOutgoing = type.includes("retrait") || type.includes("paiement") || type.includes("achat") || type.includes("withdrawal") || type.includes("debit") || type.includes("payment");
    return isOutgoing ? sum + Number(tx.amount || 0) : sum;
  }, 0);

  // Export
  const getExportData = () => {
    return filteredTransactions.map(tx => ({
      Type: tx.type || "",
      Montant: Number(tx.amount || 0),
      Date: new Date(tx.createdAt).toLocaleString("fr-FR", {
        dateStyle: "medium",
        timeStyle: "short",
      }),
      Description: tx.description || "",
    }));
  };

  const exportCSV = () => {
    const data = getExportData();
    if (data.length === 0) { alert("Aucune transaction à exporter."); return; }
    const headers = Object.keys(data[0]);
    const rows = data.map(obj => headers.map(key => obj[key]));
    const csvContent = [headers.join(","), ...rows.map(row => row.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, `historique_${selectedAccountId}_${new Date().toISOString().slice(0,10)}.csv`);
  };

  const exportExcel = () => {
    const data = getExportData();
    if (data.length === 0) { alert("Aucune transaction à exporter."); return; }
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(data);
    XLSX.utils.book_append_sheet(wb, ws, "Transactions");
    const wbout = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    const blob = new Blob([wbout], { type: "application/octet-stream" });
    saveAs(blob, `historique_${selectedAccountId}_${new Date().toISOString().slice(0,10)}.xlsx`);
  };

  const exportPDF = () => {
    const data = getExportData();
    if (data.length === 0) { alert("Aucune transaction à exporter."); return; }
    const doc = new jsPDF();
    doc.text(`Historique du compte ${selectedAccountId}`, 14, 16);
    const tableColumn = ["Type", "Montant", "Date", "Description"];
    const tableRows = data.map(item => [
      item.Type,
      `${item.Montant.toFixed(3)} DT`,
      item.Date,
      item.Description,
    ]);
    doc.autoTable({
      head: [tableColumn],
      body: tableRows,
      startY: 22,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [16, 185, 129] },
    });
    doc.save(`historique_${selectedAccountId}_${new Date().toISOString().slice(0,10)}.pdf`);
  };

  // États de chargement / vide
  if (loadingAccounts) {
    return (
      <div className="flex min-h-[300px] items-center justify-center rounded-3xl border border-slate-200 bg-white/80 text-slate-500 shadow-sm backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent" />
          <span>Chargement des comptes…</span>
        </div>
      </div>
    );
  }

  if (accounts.length === 0) {
    return (
      <div className="flex min-h-[300px] items-center justify-center rounded-3xl border border-slate-200 bg-white/80 text-slate-500 shadow-sm">
        Aucun compte trouvé.
      </div>
    );
  }

  // ——— RENDU ———
  return (
    <div className="space-y-8">
      {/* EN‑TÊTE PREMIUM */}
      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-sky-900 p-8 text-white shadow-xl">
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-sky-200">
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-400" />
              Historique des mouvements
            </div>
            <h2 className="mt-2 text-3xl font-light tracking-tight text-white lg:text-4xl">
              Suivez chaque mouvement
            </h2>
            <p className="mt-2 max-w-xl text-sm text-slate-300">
              Retrouvez l’intégralité de vos opérations, filtrez par type et exportez vos relevés en un clic.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <div className="rounded-2xl bg-white/10 px-4 py-3 backdrop-blur-sm">
              <p className="text-xs uppercase tracking-wider text-slate-300">Compte actif</p>
              <select
                value={selectedAccountId || ""}
                onChange={(e) => handleAccountChange(Number(e.target.value))}
                className="mt-1 w-full min-w-[180px] rounded-xl border border-white/20 bg-white/5 px-3 py-1.5 text-sm font-medium text-white outline-none transition hover:bg-white/10 focus:ring-2 focus:ring-emerald-400"
              >
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id} className="text-slate-800">
                    {acc.type} – {acc.accountNumber} ({formatCurrency(acc.balance)})
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-2">
              <button
                onClick={exportCSV}
                className="rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/20"
                title="Exporter en CSV"
              >
                CSV
              </button>
              <button
                onClick={exportExcel}
                className="rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/20"
                title="Exporter en Excel"
              >
                Excel
              </button>
              <button
                onClick={exportPDF}
                className="rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/20"
                title="Exporter en PDF"
              >
                PDF
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* CARTES STATISTIQUES */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Entrées</p>
              <p className="mt-1 text-2xl font-bold text-emerald-600">{formatCurrency(incoming)}</p>
            </div>
            <div className="rounded-full bg-emerald-50 p-3 text-emerald-600">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
            </div>
          </div>
        </div>
        <div className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Sorties</p>
              <p className="mt-1 text-2xl font-bold text-rose-600">{formatCurrency(outgoing)}</p>
            </div>
            <div className="rounded-full bg-rose-50 p-3 text-rose-600">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
            </div>
          </div>
        </div>
        <div className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Équilibre</p>
              <p className="mt-1 text-2xl font-bold text-cyan-700">{formatCurrency(incoming - outgoing)}</p>
            </div>
            <div className="rounded-full bg-cyan-50 p-3 text-cyan-700">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
            </div>
          </div>
        </div>
      </div>

      {/* FILTRES + RECHERCHE */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher une opération…"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/80 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-emerald-400 focus:bg-white"
            />
            <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          </div>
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
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                  filter === item.id
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* TABLEAU DES TRANSACTIONS */}
        <div className="mt-4 overflow-x-auto">
          {loadingHistory ? (
            <div className="flex items-center justify-center py-12 text-slate-500">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent" />
              <span className="ml-3">Chargement des opérations…</span>
            </div>
          ) : filteredTransactions.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 py-12 text-center text-sm text-slate-500">
              Aucune opération ne correspond à vos critères.
            </div>
          ) : (
            <>
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50/80">
                  <tr>
                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                      Type
                    </th>
                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                      Date
                    </th>
                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                      Description
                    </th>
                    <th scope="col" className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-slate-500">
                      Montant
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {filteredTransactions.map((tx) => {
                    const tone = getTone(tx.type);
                    return (
                      <tr
                        key={tx.id}
                        className="transition hover:bg-emerald-50/30"
                      >
                        <td className="whitespace-nowrap px-4 py-3">
                          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${tone.badge}`}>
                            {tx.type}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-600">
                          {new Date(tx.createdAt).toLocaleString("fr-FR", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })}
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-600">
                          {tx.description || "—"}
                        </td>
                        <td className={`whitespace-nowrap px-4 py-3 text-right text-sm font-semibold ${tone.amount}`}>
                          {tone.icon} {formatCurrency(tx.amount)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <div className="mt-2 text-xs text-slate-400">
                {filteredTransactions.length} opération{filteredTransactions.length > 1 ? "s" : ""} affichée{filteredTransactions.length > 1 ? "s" : ""}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}