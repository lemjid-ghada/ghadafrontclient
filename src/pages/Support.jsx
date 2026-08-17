const supportItems = [
  { title: "Aide 24/7", text: "Échangez directement avec notre assistant IA ou notre équipe." },
  { title: "Sécurité", text: "Protégez votre compte avec notre système de vérification renforcé." },
  { title: "Conseils", text: "Recevez des recommandations sur vos besoins bancaires." },
];

export default function Support() {
  return (
    <div className="space-y-6">
      <header className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-emerald-600">Support</p>
        <h2 className="mt-2 text-2xl font-semibold text-slate-900">Un accompagnement disponible à tout moment</h2>
      </header>

      <div className="grid gap-4 lg:grid-cols-3">
        {supportItems.map((item) => (
          <div key={item.title} className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">{item.title}</h3>
            <p className="mt-2 text-sm text-slate-500">{item.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
