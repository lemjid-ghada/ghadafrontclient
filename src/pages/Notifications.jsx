import React, { useState, useEffect } from 'react';
import api from '../services/api';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchNotifications = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data);
      const count = res.data.filter((n) => !n.read).length;
      setUnreadCount(count);
    } catch (err) {
      console.error(err);
      setError('Impossible de charger vos notifications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAsRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
      setUnreadCount((prev) => Math.max(prev - 1, 0));
    } catch (err) {
      console.error(err);
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error(err);
    }
  };

  const deleteNotification = async (id) => {
    try {
      await api.delete(`/notifications/${id}`);
      const wasUnread = notifications.find((n) => n.id === id)?.read === false;
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      if (wasUnread) setUnreadCount((prev) => Math.max(prev - 1, 0));
    } catch (err) {
      console.error(err);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <header className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-sky-600">Notifications</p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-900">Chargement...</h2>
        </header>
        {[1, 2, 3].map((i) => (
          <div key={i} className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm animate-pulse">
            <div className="h-5 w-32 bg-slate-200 rounded"></div>
            <div className="mt-3 h-4 w-64 bg-slate-100 rounded"></div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <header className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-red-600">Erreur</p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-900">{error}</h2>
          <button
            onClick={fetchNotifications}
            className="mt-4 rounded-full bg-sky-600 px-4 py-2 text-sm text-white hover:bg-sky-700"
          >
            Réessayer
          </button>
        </header>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-sky-600">
              🔔 Notifications
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-900">
              Restez informé en temps réel
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {unreadCount} non lue{unreadCount > 1 ? 's' : ''}
            </p>
          </div>
          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Tout marquer comme lu
            </button>
          )}
        </div>
      </header>

      {notifications.length === 0 ? (
        <div className="rounded-[24px] border border-dashed border-slate-200 bg-slate-50 p-12 text-center text-slate-500">
          <p className="text-6xl">🔔</p>
          <p className="mt-4 text-lg font-medium">Aucune notification</p>
          <p className="text-sm">Vous serez informé ici dès qu’une action sera effectuée.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notif) => (
            <div
              key={notif.id}
              className={`rounded-[24px] border p-5 shadow-sm transition hover:shadow-md ${
                notif.read ? 'bg-white border-slate-200' : 'bg-sky-50 border-sky-200'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-semibold text-slate-900">{notif.title}</h3>
                    {!notif.read && (
                      <span className="inline-block h-2 w-2 rounded-full bg-sky-600"></span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-slate-600">{notif.message}</p>
                  <p className="mt-2 text-xs text-slate-400">🕐 {formatDate(notif.createdAt)}</p>
                  {notif.link && (
                    <a
                      href={notif.link}
                      className="mt-2 inline-block text-sm text-sky-600 hover:underline"
                    >
                      Voir les détails →
                    </a>
                  )}
                </div>
                <div className="flex items-start gap-1 sm:flex-shrink-0">
                  {!notif.read && (
                    <button
                      onClick={() => markAsRead(notif.id)}
                      className="rounded-full p-1.5 text-sky-600 hover:bg-sky-100"
                      title="Marquer comme lue"
                    >
                      ✅
                    </button>
                  )}
                  <button
                    onClick={() => deleteNotification(notif.id)}
                    className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-red-600"
                    title="Supprimer"
                  >
                    ❌
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}