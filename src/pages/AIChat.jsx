const suggestions = ["Ouvrir un compte", "Bloquer ma carte", "Demander un relevé", "Prendre rendez-vous"];

export default function AIChat() {
  return (
    <div className="space-y-6">
      <header className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-sky-600">Assistant IA</p>
        <h2 className="mt-2 text-2xl font-semibold text-slate-900">Comment pouvons-nous vous aider aujourd’hui ?</h2>
        <p className="mt-2 text-sm text-slate-500">Obtenez des réponses rapides pour vos demandes bancaires et vos services.</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="space-y-4">
            <div className="max-w-md rounded-2xl bg-sky-50 p-4 text-sm text-slate-700">
              Bonjour ! Je peux vous aider à gérer votre compte, vos cartes et vos rendez-vous.
            </div>
            <div className="ml-auto max-w-md rounded-2xl bg-slate-900 p-4 text-sm text-white">
              Je souhaite bloquer ma carte provisoirement.
            </div>
            <div className="max-w-md rounded-2xl bg-sky-50 p-4 text-sm text-slate-700">
              Bien sûr. Je peux bloquer la carte immédiatement et vous proposer un remplacement en 24h.
            </div>
          </div>

          <div className="mt-6 flex items-center gap-3 rounded-2xl border border-slate-200 px-4 py-3">
            <input
              className="flex-1 bg-transparent text-sm outline-none"
              placeholder="Écrivez votre demande ici..."
            />
            <button className="rounded-full bg-sky-600 px-4 py-2 text-sm font-semibold text-white">Envoyer</button>
          </div>
        </section>

        <aside className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Suggestions rapides</h3>
          <div className="mt-4 space-y-3">
            {suggestions.map((suggestion) => (
              <button key={suggestion} className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-left text-sm text-slate-700 transition hover:bg-slate-50">
                {suggestion}
              </button>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}