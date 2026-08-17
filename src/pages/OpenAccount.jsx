import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

export default function OpenAccount() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    birthDate: "",
    cin: "",
    address: "",
  });
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const selected = Array.from(e.target.files);
    setFiles(selected);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      await api.post("/account-openings", {
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        birthDate: formData.birthDate,
        cin: formData.cin,
        address: formData.address,
      });
      setMessage({ type: "success", text: "Demande soumise avec succès !" });
      setStep(2);
    } catch (err) {
      console.error(err);
      setMessage({
        type: "error",
        text: err.response?.data?.message || "Une erreur est survenue.",
      });
    } finally {
      setLoading(false);
    }
  };

  // Dans le composant OpenAccount, modifier handleUpload
const handleUpload = async () => {
  if (files.length === 0) {
    setMessage({ type: "error", text: "Veuillez sélectionner au moins un fichier." });
    return;
  }
  setLoading(true);
  setMessage({ type: "", text: "" });

  try {
    // Récupérer l'ID de la demande d'ouverture (stocké après l'étape 1)
    const accountOpeningId = localStorage.getItem('accountOpeningId');
    if (!accountOpeningId) {
      setMessage({ type: "error", text: "Erreur: ID de demande manquant." });
      return;
    }

    const formData = new FormData();
    // Associer chaque fichier à un type
    const fileTypes = ['cin', 'kyc', 'convention', 'signature', 'adhesion'];
    files.forEach((file, index) => {
      formData.append('file', file);
      formData.append('type', fileTypes[index % fileTypes.length]);
      formData.append('accountOpeningId', accountOpeningId);
    });

    await api.post('/documents/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    setMessage({ type: "success", text: "Documents téléchargés avec succès." });
    setStep(3);
  } catch (err) {
    console.error(err);
    setMessage({ type: "error", text: "Erreur lors du téléchargement." });
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="space-y-6 max-w-4xl mx-auto px-4 py-8">
      <header className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-emerald-600">Ouvrir un compte</p>
        <h2 className="mt-2 text-2xl font-semibold text-slate-900">Ouvrez votre compte bancaire 100% en ligne</h2>
        <p className="mt-2 text-sm text-slate-500">
          Suivez les étapes ci-dessous pour ouvrir votre compte en quelques minutes.
        </p>
      </header>

      {/* Étapes */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className={`rounded-[24px] border p-5 shadow-sm ${step >= 1 ? "border-emerald-200 bg-emerald-50" : "border-slate-200 bg-white"}`}>
          <div className="flex items-center gap-3">
            <span className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${step >= 1 ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-600"}`}>1</span>
            <h3 className="font-semibold text-slate-900">Remplir le formulaire</h3>
          </div>
          <p className="mt-2 text-sm text-slate-500">Renseignez vos informations personnelles</p>
        </div>
        <div className={`rounded-[24px] border p-5 shadow-sm ${step >= 2 ? "border-emerald-200 bg-emerald-50" : "border-slate-200 bg-white"}`}>
          <div className="flex items-center gap-3">
            <span className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${step >= 2 ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-600"}`}>2</span>
            <h3 className="font-semibold text-slate-900">Télécharger les pièces</h3>
          </div>
          <p className="mt-2 text-sm text-slate-500">Joignez les documents requis</p>
        </div>
        <div className={`rounded-[24px] border p-5 shadow-sm ${step >= 3 ? "border-emerald-200 bg-emerald-50" : "border-slate-200 bg-white"}`}>
          <div className="flex items-center gap-3">
            <span className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${step >= 3 ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-600"}`}>3</span>
            <h3 className="font-semibold text-slate-900">Confirmation</h3>
          </div>
          <p className="mt-2 text-sm text-slate-500">Validez votre demande</p>
        </div>
      </div>

      {/* ÉTAPE 1 : FORMULAIRE */}
      {step === 1 && (
        <div className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-slate-700">Nom complet *</label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                  className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-emerald-500"
                  placeholder="Votre nom et prénom"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Email *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-emerald-500"
                  placeholder="votre@email.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Téléphone *</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-emerald-500"
                  placeholder="99 999 999"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Date de naissance *</label>
                <input
                  type="date"
                  name="birthDate"
                  value={formData.birthDate}
                  onChange={handleChange}
                  required
                  className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">CIN *</label>
                <input
                  type="text"
                  name="cin"
                  value={formData.cin}
                  onChange={handleChange}
                  required
                  className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-emerald-500"
                  placeholder="Carte d'identité nationale"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Adresse *</label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  required
                  className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-emerald-500"
                  placeholder="Votre adresse complète"
                />
              </div>
            </div>
            {message.text && (
              <div className={`rounded-xl p-4 text-sm ${message.type === "success" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-600"}`}>
                {message.text}
              </div>
            )}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="rounded-full bg-emerald-600 px-6 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                {loading ? "Envoi..." : "Continuer"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ÉTAPE 2 : TÉLÉCHARGEMENT */}
      {step === 2 && (
        <div className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Documents à fournir</h3>
          <ul className="mt-4 space-y-3 text-sm text-slate-600">
            <li className="rounded-2xl bg-slate-50 px-4 py-3">📄 Copie de la carte d'identité nationale (recto/verso)</li>
            <li className="rounded-2xl bg-slate-50 px-4 py-3">📄 Fiche KYC et questionnaire FATCA</li>
            <li className="rounded-2xl bg-slate-50 px-4 py-3">📄 Convention d'ouverture de compte</li>
            <li className="rounded-2xl bg-slate-50 px-4 py-3">📄 Spécimen de signature</li>
            <li className="rounded-2xl bg-slate-50 px-4 py-3">📄 Demande d'adhésion (Pack)</li>
          </ul>

          <div className="mt-6">
            <label className="block text-sm font-medium text-slate-700">Sélectionnez vos fichiers</label>
            <input
              type="file"
              multiple
              onChange={handleFileChange}
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm"
            />
            {files.length > 0 && (
              <p className="mt-2 text-sm text-emerald-600">{files.length} fichier(s) sélectionné(s)</p>
            )}
          </div>

          {message.text && (
            <div className={`mt-4 rounded-xl p-4 text-sm ${message.type === "success" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-600"}`}>
              {message.text}
            </div>
          )}

          <div className="mt-6 flex justify-end gap-3">
            <button
              onClick={() => setStep(1)}
              className="rounded-full border border-slate-300 px-6 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Retour
            </button>
            <button
              onClick={handleUpload}
              disabled={loading}
              className="rounded-full bg-emerald-600 px-6 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {loading ? "Téléchargement..." : "Télécharger les documents"}
            </button>
          </div>
        </div>
      )}

      {/* ÉTAPE 3 : CONFIRMATION */}
      {step === 3 && (
        <div className="rounded-[24px] border border-emerald-200 bg-emerald-50 p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-600 text-white">
            <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
          </div>
          <h3 className="text-xl font-semibold text-slate-900">Votre demande a été envoyée !</h3>
          <p className="mt-2 text-sm text-slate-600">
            Nous vous recontacterons dans les plus brefs délais pour finaliser l'ouverture de votre compte.
          </p>
          <button
            onClick={() => navigate("/")}
            className="mt-6 rounded-full bg-emerald-600 px-6 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Retourner à l'accueil
          </button>
        </div>
      )}
    </div>
  );
}