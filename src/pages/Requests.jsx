import { useEffect, useState } from "react";
import api from "../services/api";

const userRole = localStorage.getItem("userRole");
const isAdmin = userRole === "admin" || userRole === "conseiller";

const formatDate = (dateString) => {
  if (!dateString) return "—";
  return new Date(dateString).toLocaleString("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

// ✅ Mapping avec des clés en minuscules (normalisation)
const statusMap = {
  pending: { label: "En attente", className: "bg-yellow-100 text-yellow-700" },
  approved: { label: "Approuvée", className: "bg-green-100 text-green-700" },
  rejected: { label: "Rejetée", className: "bg-red-100 text-red-700" },
  "in review": { label: "En revue", className: "bg-blue-100 text-blue-700" },
  "in progress": { label: "En cours", className: "bg-blue-100 text-blue-700" },
  default: { label: "Inconnu", className: "bg-slate-100 text-slate-700" },
};

export default function Requests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [newType, setNewType] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const fetchRequests = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get("/requests");
      setRequests(response.data);
    } catch (err) {
      console.error("Erreur chargement des demandes", err);
      setError("Impossible de charger vos demandes. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newType.trim() || !newDescription.trim()) {
      setFormError("Veuillez remplir tous les champs.");
      return;
    }
    setSubmitting(true);
    setFormError("");
    try {
      await api.post("/requests", {
        type: newType.trim(),
        description: newDescription.trim(),
      });
      setNewType("");
      setNewDescription("");
      setShowForm(false);
      await fetchRequests();
    } catch (err) {
      console.error("Erreur création demande", err);
      setFormError("Erreur lors de la création. Réessayez.");
    } finally {
      setSubmitting(false);
    }
  };

  const updateStatus = async (id, newStatus) => {
    if (!isAdmin) return;
    try {
      // On envoie le statut en minuscule pour rester cohérent côté backend
      await api.patch(`/requests/${id}/status`, { status: newStatus.toLowerCase() });
      await fetchRequests();
    } catch (err) {
      console.error("Erreur mise à jour statut", err);
    }
  };

  return (
    <div className="space-y-6">
      <header className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-sky-600">Mes demandes</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-900">Suivez toutes vos démarches</h2>
            <p className="mt-2 text-sm text-slate-500">Chaque demande est accompagnée d’un statut clair et d’un suivi simplifié.</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="rounded-full bg-sky-600 px-6 py-2 text-sm font-semibold text-white hover:bg-sky-700 transition"
          >
            {showForm ? "Fermer" : "+ Nouvelle demande"}
          </button>
        </div>
      </header>

      {showForm && (
        <div className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700">Type de demande</label>
              <input
                type="text"
                value={newType}
                onChange={(e) => setNewType(e.target.value)}
                placeholder="Ex: Relevé, Carte, Prêt..."
                className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-sky-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Description</label>
              <textarea
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder="Détails de votre demande..."
                rows="3"
                className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-sky-500"
                required
              />
            </div>
            {formError && <p className="text-sm text-red-600">{formError}</p>}
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="rounded-full bg-emerald-600 px-6 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition disabled:opacity-50"
              >
                {submitting ? "Envoi..." : "Envoyer"}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-full border border-slate-300 px-6 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
              >
                Annuler
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="flex min-h-[200px] items-center justify-center rounded-[24px] border border-slate-200 bg-white/80 text-slate-600 shadow-sm">
          Chargement de vos demandes...
        </div>
      ) : error ? (
        <div className="rounded-[24px] border border-red-200 bg-red-50 p-6 text-center text-red-700">
          {error}
          <button onClick={fetchRequests} className="ml-4 text-sm font-semibold text-red-800 underline">
            Réessayer
          </button>
        </div>
      ) : requests.length === 0 ? (
        <div className="rounded-[24px] border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-slate-500">
          Aucune demande pour le moment. Cliquez sur « Nouvelle demande » pour en créer une.
        </div>
      ) : (
        <div className="grid gap-4">
          {requests.map((req) => {
            // ✅ Normalisation : tout passer en minuscules
            const statusKey = (req.status || "").toLowerCase();
            const statusInfo = statusMap[statusKey] || statusMap.default;

            return (
              <div
                key={req.id}
                className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900">{req.type}</h3>
                    <p className="text-sm text-slate-500">{req.description}</p>
                    <p className="mt-1 text-xs text-slate-400">
                      Déposée le {formatDate(req.createdAt)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-sm font-medium ${statusInfo.className}`}
                    >
                      {statusInfo.label}
                    </span>

                    {isAdmin ? (
                      <div className="flex gap-1">
                        <button
                          onClick={() => updateStatus(req.id, "approved")}
                          className="rounded-full bg-green-100 px-2 py-1 text-xs text-green-700 hover:bg-green-200"
                          title="Approuver"
                        >
                          ✅
                        </button>
                        <button
                          onClick={() => updateStatus(req.id, "rejected")}
                          className="rounded-full bg-red-100 px-2 py-1 text-xs text-red-700 hover:bg-red-200"
                          title="Rejeter"
                        >
                          ❌
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400 italic">
                        Seul votre conseiller peut modifier ce statut.
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}