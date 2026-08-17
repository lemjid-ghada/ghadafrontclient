import { useState, useEffect } from 'react';
import api from '../services/api';

export default function Profile() {
  const [user, setUser] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    birthDate: '',
    avatar: null,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordMessage, setPasswordMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/users/profile');
        setUser(res.data);
      } catch (err) {
        console.error(err);
        setMessage({ type: 'error', text: 'Impossible de charger le profil.' });
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setUser({ ...user, [e.target.name]: e.target.value });
  };

  // ✅ 1ère fonction : mise à jour du profil
 const handleSubmit = async (e) => {
  e.preventDefault();
  setSaving(true);
  setMessage({ type: '', text: '' });
  try {
    // On crée un objet sans l'avatar
    const { avatar, ...profileData } = user;
    const res = await api.put('/users/profile', profileData);
    setUser(res.data);
    setMessage({ type: 'success', text: 'Profil mis à jour avec succès.' });
  } catch (err) {
    setMessage({ type: 'error', text: err.response?.data?.message || 'Erreur lors de la mise à jour.' });
  } finally {
    setSaving(false);
  }
};

  // ✅ 2ème fonction : changement de mot de passe (renommée)
  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordMessage({ type: 'error', text: 'Les mots de passe ne correspondent pas.' });
      return;
    }
    try {
      await api.post('/users/password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });
      setPasswordMessage({ type: 'success', text: 'Mot de passe mis à jour.' });
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setPasswordMessage({ type: 'error', text: err.response?.data?.message || 'Erreur lors du changement.' });
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('avatar', file);
    try {
      const res = await api.post('/users/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setUser({ ...user, avatar: res.data.avatar });
      setMessage({ type: 'success', text: 'Photo de profil mise à jour.' });
    } catch (err) {
      setMessage({ type: 'error', text: 'Erreur lors du téléversement.' });
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[200px] items-center justify-center">
        <p className="text-slate-500">Chargement du profil...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-sky-600">Profil</p>
        <h2 className="mt-2 text-2xl font-semibold text-slate-900">Gérez vos informations personnelles</h2>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_2fr]">
        {/* Avatar */}
        <div className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm text-center">
          <div className="flex flex-col items-center">
            <div className="relative h-24 w-24 overflow-hidden rounded-full bg-slate-200">
              {user.avatar ? (
                <img src={user.avatar} alt="Avatar" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-4xl text-slate-400">
                  {user.fullName ? user.fullName.charAt(0).toUpperCase() : '?'}
                </div>
              )}
            </div>
            <h3 className="mt-3 text-lg font-semibold text-slate-900">{user.fullName || 'Nom non défini'}</h3>
            <p className="text-sm text-slate-500">{user.email}</p>

            <label className="mt-4 cursor-pointer rounded-full bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700 transition">
              Changer la photo
              <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
            </label>
          </div>
        </div>

        {/* Formulaire */}
        <div className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
          {message.text && (
            <div className={`mb-4 rounded-xl p-3 text-sm font-medium ${
              message.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-600'
            }`}>
              {message.text}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700">Nom complet</label>
              <input
                type="text"
                name="fullName"
                value={user.fullName || ''}
                onChange={handleChange}
                className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-sky-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Email</label>
              <input
                type="email"
                name="email"
                value={user.email || ''}
                onChange={handleChange}
                className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-sky-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Téléphone</label>
              <input
                type="tel"
                name="phone"
                value={user.phone || ''}
                onChange={handleChange}
                className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-sky-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Adresse</label>
              <input
                type="text"
                name="address"
                value={user.address || ''}
                onChange={handleChange}
                className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-sky-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Date de naissance</label>
              <input
                type="date"
                name="birthDate"
                value={user.birthDate || ''}
                onChange={handleChange}
                className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-sky-500"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-full bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700 transition disabled:opacity-50"
            >
              {saving ? 'Enregistrement...' : 'Enregistrer les modifications'}
            </button>
          </form>

          {/* Changement de mot de passe */}
          <div className="mt-6 border-t border-slate-200 pt-6">
            <h3 className="text-lg font-semibold text-slate-900">Changer le mot de passe</h3>
            {passwordMessage.text && (
              <div className={`mt-2 rounded-xl p-3 text-sm font-medium ${
                passwordMessage.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-600'
              }`}>
                {passwordMessage.text}
              </div>
            )}
            <form onSubmit={handlePasswordChange} className="mt-3 space-y-3">
              <div>
                <label className="block text-sm font-medium text-slate-700">Mot de passe actuel</label>
                <input
                  type="password"
                  value={passwordData.currentPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-sky-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Nouveau mot de passe</label>
                <input
                  type="password"
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-sky-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Confirmer le nouveau mot de passe</label>
                <input
                  type="password"
                  value={passwordData.confirmPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-sky-500"
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
              >
                Changer le mot de passe
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}