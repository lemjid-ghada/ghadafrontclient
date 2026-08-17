import { Link } from "react-router-dom";

const services = [
  {
    id: "transfer",
    title: "Virements",
    description: "Effectuez des virements en toute sécurité vers vos comptes ou ceux de tiers.",
    icon: "💸",
    color: "emerald",
    link: "/transfer",
  },
  {
    id: "cards",
    title: "Cartes bancaires",
    description: "Gérez vos cartes, activez-les et suivez vos dépenses en temps réel.",
    icon: "💳",
    color: "sky",
    link: "/cards",
  },
  {
    id: "savings",
    title: "Épargne",
    description: "Faites fructifier votre argent avec des offres d'épargne adaptées à vos projets.",
    icon: "🏦",
    color: "emerald",
    link: "/savings",
  },
  {
    id: "loans",
    title: "Crédits",
    description: "Simulez et demandez un crédit pour vos projets personnels ou professionnels.",
    icon: "📊",
    color: "purple",
    link: "/requests",
  },
  {
    id: "appointments",
    title: "Rendez-vous",
    description: "Planifiez un rendez-vous avec votre conseiller à distance ou en agence.",
    icon: "📅",
    color: "sky",
    link: "/appointments",
  },
  {
    id: "support",
    title: "Assistance",
    description: "Besoin d'aide ? Contactez notre service client disponible 24h/24.",
    icon: "🛟",
    color: "slate",
    link: "/support",
  },
];

export default function Services() {
  return (
    <div className="space-y-6">
      <header className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-emerald-600">Services</p>
        <h2 className="mt-2 text-2xl font-semibold text-slate-900">Tous nos services à portée de clic</h2>
        <p className="mt-2 text-sm text-slate-500">
          Découvrez l'ensemble des services que nous mettons à votre disposition.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {services.map((service) => (
          <Link
            key={service.id}
            to={service.link}
            className="group rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <div className="flex items-center gap-4">
              <span className="text-3xl">{service.icon}</span>
              <div>
                <h3 className="text-lg font-semibold text-slate-900">{service.title}</h3>
                <p className="mt-1 text-sm text-slate-500">{service.description}</p>
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm font-medium text-emerald-600">
              Accéder
              <svg className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}