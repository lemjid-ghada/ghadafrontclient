import { useEffect, useState } from "react";
import api from "../services/api";

export default function Savings() {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchOffers = async () => {
      try {
        const response = await api.get("/savings/offers");
        setOffers(response.data);
      } catch (err) {
        console.error("Erreur chargement des offres", err);
        setError("Impossible de charger les offres d'épargne. Veuillez réessayer.");
      } finally {
        setLoading(false);
      }
    };

    fetchOffers();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[240px] items-center justify-center rounded-[24px] border border-slate-200 bg-white/80 text-slate-600 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent" />
          <span>Chargement des offres...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-[24px] border border-red-200 bg-red-50 p-6 text-center text-red-700">
        {error}
        <button
          onClick={() => window.location.reload()}
          className="ml-4 text-sm font-semibold text-red-800 underline"
        >
          Réessayer
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-emerald-600">Épargne</p>
        <h2 className="mt-2 text-2xl font-semibold text-slate-900">Faites fructifier vos économies avec confiance</h2>
        <p className="mt-2 text-sm text-slate-500">
          {offers.length} offre{offers.length > 1 ? "s" : ""} disponible{offers.length > 1 ? "s" : ""} pour vous.
        </p>
      </header>

      {offers.length === 0 ? (
        <div className="rounded-[24px] border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
          Aucune offre d’épargne n’est actuellement disponible. Revenez plus tard.
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-3">
          {offers.map((offer) => (
            <div
              key={offer.id}
              className="group rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <h3 className="text-lg font-semibold text-slate-900">{offer.title}</h3>
              <p className="mt-2 text-sm text-slate-500">{offer.description}</p>
              <div className="mt-4 rounded-2xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">
                Rendement : {offer.rate} %
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}