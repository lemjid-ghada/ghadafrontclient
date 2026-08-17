import { useEffect, useState } from "react";
import api from "../services/api";

// Mask card number (show last 4 digits)
const maskCardNumber = (number) => {
  if (!number) return "•••• •••• •••• ••••";
  const last4 = number.slice(-4);
  return `•••• •••• •••• ${last4}`;
};

// Format expiry (from MM/YY or MM/YYYY to MM/YY)
const formatExpiry = (expiry) => {
  if (!expiry) return "MM/YY";
  if (expiry.length === 7 && expiry.includes("/")) return expiry; // MM/YYYY
  return expiry; // assume already MM/YY
};

export default function Cards() {
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch cards on mount
  const fetchCards = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get("/cards");
      setCards(response.data);
    } catch (err) {
      console.error("Error fetching cards", err);
      setError("Impossible de charger vos cartes. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCards();
  }, []);

  // Helper to determine card type from number (Visa, Mastercard, etc.)
  const getCardType = (number) => {
    if (!number) return "Carte";
    const firstDigit = number.charAt(0);
    if (firstDigit === "4") return "Visa";
    if (firstDigit === "5") return "Mastercard";
    if (firstDigit === "3") return "Amex";
    return "Carte";
  };

  // Helper for gradient based on type
  const getCardGradient = (type) => {
    switch (type) {
      case "Visa":
        return "from-blue-600 via-blue-700 to-indigo-900";
      case "Mastercard":
        return "from-red-600 via-orange-600 to-yellow-700";
      default:
        return "from-slate-700 via-slate-800 to-slate-900";
    }
  };

  return (
    <div className="space-y-6">
      <header className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-sky-600">Mes cartes</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-900">Des cartes pensées pour votre quotidien</h2>
            <p className="mt-2 text-sm text-slate-500">Consultez les cartes associées à vos comptes.</p>
          </div>
        </div>
      </header>

      {loading ? (
        <div className="flex min-h-[200px] items-center justify-center rounded-[24px] border border-slate-200 bg-white/80 text-slate-600 shadow-sm">
          Chargement de vos cartes...
        </div>
      ) : error ? (
        <div className="rounded-[24px] border border-red-200 bg-red-50 p-6 text-center text-red-700">
          {error}
          <button onClick={fetchCards} className="ml-4 text-sm font-semibold text-red-800 underline">
            Réessayer
          </button>
        </div>
      ) : cards.length === 0 ? (
        <div className="rounded-[24px] border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-slate-500">
          Vous ne possédez pas encore de carte bancaire.
          <br />
          Pour en demander une, rendez-vous dans la section <strong>« Mes demandes »</strong> et créez une demande de type « Carte ».
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => {
            const cardType = getCardType(card.cardNumber);
            const gradient = getCardGradient(cardType);
            return (
              <div
                key={card.id}
                className={`relative rounded-[28px] bg-gradient-to-br ${gradient} p-6 text-white shadow-xl transition hover:shadow-2xl hover:-translate-y-1`}
              >
                {/* Card chip icon */}
                <div className="mb-4 flex justify-between">
                  <div className="w-10 h-8 bg-yellow-300 rounded-md opacity-80" />
                  <span className="text-xs uppercase tracking-wider text-white/60">{cardType}</span>
                </div>
                <div className="mt-2">
                  <p className="text-lg font-semibold tracking-wider">{maskCardNumber(card.cardNumber)}</p>
                </div>
                <div className="mt-4 flex justify-between">
                  <div>
                    <p className="text-xs text-white/60">Titulaire</p>
                    <p className="text-sm font-medium">
                      {card.cardHolderName || 'Client'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-white/60">Expiration</p>
                    <p className="text-sm font-medium">{formatExpiry(card.expiryDate)}</p>
                  </div>
                </div>
                <div className="mt-2 text-xs text-white/40">
                  Statut: <span className={`${card.status === 'active' ? 'text-green-300' : 'text-red-300'}`}>
                    {card.status === 'active' ? 'Actif' : card.status}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}