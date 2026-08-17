import { useEffect, useState } from "react";
import api from "../services/api";
import { requestTransfer, confirmTransfer } from "../services/transactions";

export default function Transfer() {
  const [accounts, setAccounts] = useState([]);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [toManual, setToManual] = useState("");
  const [isManualTo, setIsManualTo] = useState(false);
  const [amount, setAmount] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState(1);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadAccounts = async () => {
      try {
        const res = await api.get("/accounts");
        console.log("Comptes reçus :", res.data);
        setAccounts(res.data);
      } catch (err) {
        console.error("Erreur chargement comptes :", err);
        setError("Impossible de charger vos comptes.");
      }
    };
    loadAccounts();
  }, []);

  const handleRequestOTP = async () => {
    if (!from || !to || !amount || Number(from) === Number(to) || Number(amount) <= 0) {
      setMessage({ type: "error", text: "Choisissez deux comptes différents et un montant valide." });
      return;
    }
    setLoading(true);
    setMessage({ type: "", text: "" });
    try {
      const response = await requestTransfer(Number(from), Number(to), Number(amount));
      setMessage({ type: "success", text: "Code OTP envoyé. Vérifiez votre email." });
      setStep(2);
    } catch (error) {
      setMessage({
        type: "error",
        text: error.response?.data?.message || "Impossible d’initialiser le virement.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async () => {
    if (!otp) {
      setMessage({ type: "error", text: "Veuillez saisir votre code OTP." });
      return;
    }
    setLoading(true);
    setMessage({ type: "", text: "" });
    try {
      await confirmTransfer(Number(from), Number(to), Number(amount), otp);
      setMessage({ type: "success", text: "Virement effectué avec succès." });
      setStep(1);
      setAmount("");
      setOtp("");
      setFrom("");
      setTo("");
      setToManual("");
      setIsManualTo(false);
    } catch (error) {
      setMessage({ type: "error", text: error.response?.data?.message || "OTP invalide." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <header className="rounded-[32px] border border-emerald-100 bg-gradient-to-br from-emerald-700 via-teal-700 to-cyan-700 p-6 text-white shadow-[0_24px_70px_-22px_rgba(16,185,129,0.55)]">
        <p className="text-sm font-semibold uppercase tracking-[0.35em] text-emerald-100">Virement</p>
        <h2 className="mt-2 text-3xl font-semibold">Transférez de l’argent en toute sécurité</h2>
        <p className="mt-2 max-w-2xl text-sm text-emerald-50">
          Lancez un transfert rapide, confirmez par OTP et gardez un suivi transparent de chaque opération.
        </p>
      </header>

      {error && (
        <div className="rounded-2xl bg-red-50 p-4 text-center text-red-600">
          {error}
          <button onClick={() => window.location.reload()} className="ml-4 underline">
            Réessayer
          </button>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.28em] text-slate-500">Étapes</p>
          <div className="mt-4 space-y-4">
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="font-semibold text-slate-900">1. Sélectionner les comptes</p>
              <p className="mt-1 text-sm text-slate-500">Choisissez votre compte source et votre destinataire.</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="font-semibold text-slate-900">2. Confirmer par OTP</p>
              <p className="mt-1 text-sm text-slate-500">Un code de sécurité vous sera envoyé immédiatement.</p>
            </div>
          </div>
        </div>

        <div className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
          {message.text && (
            <div
              className={`rounded-2xl px-4 py-3 text-sm font-medium ${
                message.type === "success" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-600"
              }`}
            >
              {message.text}
            </div>
          )}

          {step === 1 ? (
            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Compte source</label>
                <select
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500"
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                >
                  <option value="">Sélectionner un compte</option>
                  {accounts.map((account) => (
                    <option key={account.id} value={account.id}>
                      {account.accountNumber || account.id} - {account.balance || 0} TND
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Compte destination</label>
                <select
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500"
                  value={to}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === "other") {
                      setIsManualTo(true);
                      setTo("");
                    } else {
                      setIsManualTo(false);
                      setTo(val);
                    }
                  }}
                >
                  <option value="">Sélectionner un compte</option>
                  {accounts.map((account) => (
                    <option key={account.id} value={account.id}>
                      {account.accountNumber || account.id} - {account.balance || 0} TND
                    </option>
                  ))}
                  <option value="other">Autre compte (saisir manuellement)</option>
                </select>
              </div>

              {isManualTo && (
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">Numéro de compte externe</label>
                  <input
                    type="text"
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500"
                    placeholder="Entrez le numéro de compte"
                    value={toManual}
                    onChange={(e) => {
                      setToManual(e.target.value);
                      setTo(e.target.value); // on utilise `to` pour le montant, mais on peut stocker le numéro
                    }}
                  />
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Montant</label>
                <input
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500"
                  type="number"
                  min="1"
                  placeholder="Ex. 500"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>

              <button
                type="button"
                onClick={handleRequestOTP}
                disabled={loading}
                className="w-full rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-emerald-300"
              >
                {loading ? "Traitement..." : "Demander l’OTP"}
              </button>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Code OTP</label>
                <input
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500"
                  type="text"
                  placeholder="Saisir le code reçu"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                />
              </div>

              <button
                type="button"
                onClick={handleConfirm}
                disabled={loading}
                className="w-full rounded-2xl bg-cyan-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-cyan-800 disabled:cursor-not-allowed disabled:bg-cyan-300"
              >
                {loading ? "Vérification..." : "Confirmer le virement"}
              </button>

              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Revenir à l’étape précédente
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}