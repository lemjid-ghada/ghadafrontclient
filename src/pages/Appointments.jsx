import { useEffect, useState } from "react";
import api from "../services/api";

// Récupérer le rôle depuis localStorage
const userRole = localStorage.getItem("userRole");
const isAdmin = userRole === "admin" || userRole === "conseiller";

const formatDate = (dateString) => {
  if (!dateString) return "—";
  return new Date(dateString).toLocaleString("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

// ✅ MAPPING CORRECT : "approved" au lieu de "confirmed"
const statusMap = {
  pending: { label: "En attente", className: "bg-yellow-100 text-yellow-700" },
  approved: { label: "Approuvé", className: "bg-green-100 text-green-700" },
  rejected: { label: "Refusé", className: "bg-red-100 text-red-700" },
  cancelled: { label: "Annulé", className: "bg-slate-100 text-slate-700" },
  confirmed: { label: "Confirmé", className: "bg-green-100 text-green-700" }, // Gardé pour compatibilité
  scheduled: { label: "Planifié", className: "bg-blue-100 text-blue-700" },
  completed: { label: "Terminé", className: "bg-emerald-100 text-emerald-700" },
  default: { label: "Inconnu", className: "bg-slate-100 text-slate-700" },
};

export default function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [newType, setNewType] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newDate, setNewDate] = useState("");
  const [newPlace, setNewPlace] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const fetchAppointments = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get("/appointments");
      setAppointments(response.data);
    } catch (err) {
      console.error("Erreur chargement rendez-vous", err);
      setError("Impossible de charger vos rendez-vous. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newType.trim() || !newDate || !newPlace.trim()) {
      setFormError("Veuillez remplir tous les champs obligatoires.");
      return;
    }
    setSubmitting(true);
    setFormError("");
    try {
      await api.post("/appointments", {
        type: newType.trim(),
        description: newDescription.trim(),
        date: newDate,
        place: newPlace.trim(),
      });
      setNewType("");
      setNewDescription("");
      setNewDate("");
      setNewPlace("");
      setShowForm(false);
      await fetchAppointments();
    } catch (err) {
      console.error("Erreur création rendez-vous", err);
      setFormError("Erreur lors de la création. Réessayez.");
    } finally {
      setSubmitting(false);
    }
  };

  // ✅ L'admin envoie "approved" (et non "confirmed")
  const updateStatus = async (id, status) => {
    if (!isAdmin) return;
    try {
      await api.patch(`/appointments/admin/${id}/status`, { status });
      await fetchAppointments();
    } catch (err) {
      console.error("Erreur mise à jour statut", err);
    }
  };

  return (
    <div className="space-y-6">
      <header className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-sky-600">Rendez-vous</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-900">Planifiez vos rendez-vous facilement</h2>
            <p className="mt-2 text-sm text-slate-500">Consultez vos rendez-vous et demandez-en de nouveaux.</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="rounded-full bg-sky-600 px-6 py-2 text-sm font-semibold text-white hover:bg-sky-700 transition"
          >
            {showForm ? "Fermer" : "+ Nouveau rendez-vous"}
          </button>
        </div>
      </header>

      {showForm && (
        <div className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700">Type de rendez-vous *</label>
              <input
                type="text"
                value={newType}
                onChange={(e) => setNewType(e.target.value)}
                placeholder="Ex: Conseil bancaire, Activation carte..."
                className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-sky-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Description (optionnelle)</label>
              <textarea
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder="Précisez votre demande..."
                rows="2"
                className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-sky-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Date et heure souhaitées *</label>
              <input
                type="datetime-local"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-sky-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Lieu *</label>
              <input
                type="text"
                value={newPlace}
                onChange={(e) => setNewPlace(e.target.value)}
                placeholder="Agence, Visio, etc."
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
                {submitting ? "Envoi..." : "Demander le rendez-vous"}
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
          Chargement de vos rendez-vous...
        </div>
      ) : error ? (
        <div className="rounded-[24px] border border-red-200 bg-red-50 p-6 text-center text-red-700">
          {error}
          <button onClick={fetchAppointments} className="ml-4 text-sm font-semibold text-red-800 underline">
            Réessayer
          </button>
        </div>
      ) : appointments.length === 0 ? (
        <div className="rounded-[24px] border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-slate-500">
          Aucun rendez-vous pour le moment. Cliquez sur « Nouveau rendez-vous » pour en demander un.
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-4">
            {appointments.map((app) => {
              // ✅ Normalisation du statut : on passe en minuscule pour la recherche
              const statusKey = (app.status || "").toLowerCase();
              const statusInfo = statusMap[statusKey] || statusMap.default;
              return (
                <div
                  key={app.id}
                  className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900">{app.type}</h3>
                      {app.description && <p className="text-sm text-slate-500">{app.description}</p>}
                      <p className="text-sm text-slate-500">
                        {formatDate(app.date)} – {app.place}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-full px-3 py-1 text-sm font-medium ${statusInfo.className}`}>
                        {statusInfo.label}
                      </span>
                      {isAdmin && (
                        <div className="flex gap-1">
                          <button
                            onClick={() => updateStatus(app.id, "approved")}
                            className="rounded-full bg-green-100 px-2 py-1 text-xs text-green-700 hover:bg-green-200"
                            title="Approuver"
                          >
                            ✅
                          </button>
                          <button
                            onClick={() => updateStatus(app.id, "rejected")}
                            className="rounded-full bg-red-100 px-2 py-1 text-xs text-red-700 hover:bg-red-200"
                            title="Refuser"
                          >
                            ❌
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <aside className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">Besoin d’aide ?</h3>
            <p className="mt-3 text-sm text-slate-500">
              Si vous ne trouvez pas de créneau, contactez votre conseiller ou utilisez le formulaire pour demander un rendez-vous à une date précise.
            </p>
            <button
              onClick={() => setShowForm(true)}
              className="mt-6 w-full rounded-2xl bg-sky-600 px-4 py-3 text-sm font-semibold text-white hover:bg-sky-700 transition"
            >
              Prendre un rendez-vous
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}