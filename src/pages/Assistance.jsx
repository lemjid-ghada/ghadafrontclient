import { useState } from "react";
import api from "../services/api";

export default function Assistance() {
  const [form, setForm] = useState({ subject: "", message: "" });
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.subject || !form.message) {
      setFeedback({ type: "error", text: "Veuillez remplir tous les champs." });
      return;
    }
    setLoading(true);
    try {
      await api.post("/support/contact", form);
      setFeedback({ type: "success", text: "Votre message a été envoyé. Nous vous répondrons dans les plus brefs délais." });
      setForm({ subject: "", message: "" });
    } catch (err) {
      setFeedback({ type: "error", text: err.response?.data?.message || "Une erreur est survenue." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <header className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-emerald-600">Assistance</p>
        <h2 className="mt-2 text-2xl font-semibold text-slate-900">Besoin d'aide ?</h2>
        <p className="mt-2 text-sm text-slate-500">
          Notre équipe est à votre disposition pour répondre à toutes vos questions.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Envoyez-nous un message</h3>
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700">Sujet</label>
              <input
                type="text"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-emerald-500"
                placeholder="Objet de votre demande"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Message</label>
              <textarea
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                rows="5"
                className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-emerald-500"
                placeholder="Décrivez votre demande..."
              />
            </div>
            {feedback.text && (
              <div className={`rounded-xl p-4 text-sm ${feedback.type === "success" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-600"}`}>
                {feedback.text}
              </div>
            )}
            <button
              type="submit"
              disabled={loading}
              className="rounded-full bg-emerald-600 px-6 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {loading ? "Envoi..." : "Envoyer"}
            </button>
          </form>
        </div>

        <div className="space-y-4">
          <div className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">📍 Nous contacter</h3>
            <div className="mt-4 space-y-3 text-sm">
              <p className="flex items-center gap-3">
                <span className="text-emerald-600">📞</span> 71 148 888
              </p>
              <p className="flex items-center gap-3">
                <span className="text-emerald-600">✉️</span> crc@amenbank.com.tn
              </p>
              <p className="flex items-center gap-3">
                <span className="text-emerald-600">🕐</span> 24h/24, 7j/7
              </p>
            </div>
          </div>

          <div className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">📱 Application mobile</h3>
            <p className="mt-2 text-sm text-slate-500">
              Téléchargez AmenPay pour effectuer vos paiements en toute simplicité.
            </p>
            <button className="mt-4 rounded-full bg-slate-900 px-6 py-2 text-sm font-semibold text-white hover:bg-slate-800">
              Télécharger
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}