import { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
// ❌ SUPPRIMER : import Navbar from "../components/Navbar";

// Données statiques enrichies
const homeData = {
  hero: {
    title: "Bienvenue à la Banque Amén",
    subtitle: "Votre partenaire de confiance pour vos projets",
    description:
      "Grâce à notre expertise, nous vous offrons un large choix de solutions, de produits et de services bancaires adaptés à chacun de vos besoins.",
    buttonText: "Devenir client",
    buttonLink: "/open-account",
    imageUrl: "/assets/hero-banner.jpg",
  },
  services: [
    { 
      id: 1, 
      title: "Comptes et épargne", 
      description: "Gérez vos comptes et faites fructifier votre épargne avec nos taux avantageux.", 
      icon: "🏦",
      gradient: "from-blue-500 to-blue-600"
    },
    { 
      id: 2, 
      title: "Cartes bancaires", 
      description: "Une gamme complète de cartes premium pour vos paiements nationaux et internationaux.", 
      icon: "💳",
      gradient: "from-purple-500 to-purple-600"
    },
    { 
      id: 3, 
      title: "Crédits et financements", 
      description: "Des solutions de financement flexibles pour tous vos projets et ambitions.", 
      icon: "📊",
      gradient: "from-orange-500 to-orange-600"
    },
    { 
      id: 4, 
      title: "Banque digitale", 
      description: "@mennet et Amen Mobile pour gérer vos comptes 24/7 en toute sécurité.", 
      icon: "📱",
      gradient: "from-green-500 to-green-600"
    },
  ],
  products: [
    {
      id: 1,
      title: "Compte & Package",
      description: "Ouvrez votre compte dépôt en toute simplicité et accédez à toute une panoplie de produits et services adaptés à vos besoins.",
      link: "/accounts",
      image: "🏢",
      features: ["Ouverture rapide", "Zéro frais de tenue", "Avantages exclusifs"]
    },
    {
      id: 2,
      title: "Cartes Bancaires",
      description: "Nous vous offrons une gamme de cartes bancaires très riche ; choisissez celles qui conviendront le mieux à vos différents besoins.",
      link: "/cards",
      image: "💎",
      features: ["Paiement sans contact", "Cashback", "Assurances incluses"]
    },
    {
      id: 3,
      title: "Crédits",
      description: "Besoin d'un prêt ? Simulez vos crédits directement en ligne ou prenez contact avec un chargé clientèle AMEN BANK.",
      link: "/requests",
      image: "🚀",
      features: ["Approbation rapide", "Taux compétitifs", "Conseil personnalisé"]
    },
  ],
  stats: [
    { label: "Clients satisfaits", value: 100000, suffix: "+", icon: "👥" },
    { label: "Agences en Tunisie", value: 85, suffix: "", icon: "🏪" },
    { label: "Années d'expertise", value: 50, suffix: "+", icon: "⭐" },
  ],
  testimonials: [
    {
      id: 1,
      name: "Ahmed Ben Sliman",
      role: "Entrepreneur",
      message: "AMEN Bank a été essentielle pour le financement de mon projet. Service exceptionnel!",
      avatar: "👨‍💼",
      rating: 5
    },
    {
      id: 2,
      name: "Fatma Khalil",
      role: "Étudiante",
      message: "L'application mobile est intuitive et sécurisée. Je gère mes comptes facilement.",
      avatar: "👩‍🎓",
      rating: 5
    },
    {
      id: 3,
      name: "Mohamed Gharbi",
      role: "Commerçant",
      message: "Meilleure banque pour les professionnels. Support client réactif et professionnel.",
      avatar: "👨‍💼",
      rating: 5
    },
  ],
  features: [
    {
      id: 1,
      title: "Sécurité maximale",
      description: "Vos données sont protégées par les dernières technologies de chiffrement.",
      icon: "🔒"
    },
    {
      id: 2,
      title: "Accès 24/7",
      description: "Gérez vos finances à tout moment, depuis n'importe où.",
      icon: "⏰"
    },
    {
      id: 3,
      title: "Transactions rapides",
      description: "Virements et paiements traités en temps réel.",
      icon: "⚡"
    },
    {
      id: 4,
      title: "Support réactif",
      description: "Nos experts disponibles pour vous aider et vous conseiller.",
      icon: "💬"
    },
  ],
  news: [
    {
      id: 1,
      title: "AMEN BANK élue meilleure banque digitale",
      date: "15 juin 2024",
      excerpt: "AMEN BANK remporte le prix de la meilleure banque digitale en Tunisie pour la 3ème année consécutive.",
      image: "🏆",
      link: "/news/1"
    },
    {
      id: 2,
      title: "Nouvelle application mobile AMEN",
      date: "10 mai 2024",
      excerpt: "Découvrez la nouvelle version de l'application AMEN Mobile avec des fonctionnalités innovantes.",
      image: "📱",
      link: "/news/2"
    },
    {
      id: 3,
      title: "AMEN BANK soutient l'entrepreneuriat",
      date: "2 avril 2024",
      excerpt: "Lancement d'un nouveau programme d'accompagnement pour les jeunes entrepreneurs tunisiens.",
      image: "🚀",
      link: "/news/3"
    },
  ],
  faq: [
    {
      id: 1,
      question: "Comment ouvrir un compte AMEN Bank?",
      answer: "C'est simple ! Visitez notre site, remplissez le formulaire et validez votre identité en ligne. Vous pouvez ouvrir votre compte en moins de 5 minutes."
    },
    {
      id: 2,
      question: "Quel est le coût mensuel de tenue de compte?",
      answer: "Aucun! Les frais de tenue de compte sont gratuits pour la plupart de nos offres. Des frais peuvent s'appliquer selon le type de compte choisi."
    },
    {
      id: 3,
      question: "Comment puis-je contacter le support client?",
      answer: "Vous pouvez nous contacter 24/7 via notre application mobile, notre chat en ligne, ou en appelant notre numéro client."
    },
    {
      id: 4,
      question: "Est-ce que mes données sont sécurisées?",
      answer: "Oui, absolument! Nous utilisons les meilleurs systèmes de chiffrement et respectons les normes bancaires internationales."
    },
  ],
};

// Composants d'animation...

const FadeInSection = ({ children, delay = 0, parallax = false }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [offsetY, setOffsetY] = useState(0);
  const ref = useRef();

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!parallax) return;
    const handleScroll = () => {
      if (ref.current) {
        const rect = ref.current.getBoundingClientRect();
        setOffsetY(rect.top * 0.5);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [parallax]);

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
      }`}
      style={{ transitionDelay: `${delay}ms`, transform: parallax ? `translateY(${offsetY}px)` : undefined }}
    >
      {children}
    </div>
  );
};

const AnimatedCounter = ({ target, suffix = "" }) => {
  const [count, setCount] = useState(0);
  const ref = useRef();
  const hasRun = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasRun.current) {
          hasRun.current = true;
          let start = 0;
          const duration = 2000;
          const step = target / (duration / 16);
          const timer = setInterval(() => {
            start += step;
            if (start >= target) {
              setCount(target);
              clearInterval(timer);
            } else {
              setCount(Math.floor(start));
            }
          }, 16);
          observer.disconnect();
        }
      },
      { threshold: 0.5 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target]);

  return (
    <span ref={ref}>
      {count}
      {suffix}
    </span>
  );
};

const ServiceCard = ({ service, index }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <FadeInSection delay={index * 80} key={service.id}>
      <div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`group relative h-full rounded-2xl overflow-hidden transition-all duration-500 cursor-pointer transform ${
          isHovered ? "scale-105 shadow-2xl" : "shadow-lg"
        }`}
      >
        <div className={`absolute inset-0 bg-gradient-to-br ${service.gradient}`} />
        <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        <div className="relative p-6 h-full flex flex-col justify-between text-white">
          <div>
            <div className={`text-5xl mb-4 transition-transform duration-500 ${isHovered ? "scale-125 rotate-12" : ""}`}>
              {service.icon}
            </div>
            <h3 className="text-xl font-bold mb-2">{service.title}</h3>
            <p className="text-white/90 text-sm leading-relaxed">{service.description}</p>
          </div>
          
          <div className={`flex items-center text-sm font-semibold transition-all duration-500 ${isHovered ? "translate-x-2" : ""}`}>
            Découvrir <span className="ml-2 text-lg">→</span>
          </div>
        </div>
      </div>
    </FadeInSection>
  );
};

const ProductCard = ({ product, index }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <FadeInSection key={product.id} delay={index * 100}>
      <div
        className="rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-lg transition-all duration-500 hover:shadow-2xl hover:-translate-y-3 h-full flex flex-col cursor-pointer group"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className={`h-48 bg-gradient-to-br from-emerald-100 to-cyan-100 flex items-center justify-center text-6xl transition-transform duration-500 ${
          isHovered ? "scale-110" : ""
        }`}>
          {product.image}
        </div>

        <div className="p-6 flex-1 flex flex-col">
          <h3 className="text-xl font-bold text-slate-900 mb-2">{product.title}</h3>
          <p className="text-sm text-slate-600 mb-4 flex-1">{product.description}</p>

          <div className="mb-4 space-y-2">
            {product.features.map((feature, idx) => (
              <div key={idx} className="flex items-center text-xs text-slate-600">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 mr-2" />
                {feature}
              </div>
            ))}
          </div>

          <Link
            to={product.link}
            className="inline-flex items-center justify-center w-full py-2.5 px-4 rounded-lg bg-emerald-600 text-white text-sm font-semibold transition-all duration-300 hover:bg-emerald-700 transform hover:scale-105"
          >
            Accéder
            <svg className={`ml-2 h-4 w-4 transition-transform duration-300 ${isHovered ? "translate-x-1" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </Link>
        </div>
      </div>
    </FadeInSection>
  );
};

const TestimonialCard = ({ testimonial, index }) => {
  return (
    <FadeInSection key={testimonial.id} delay={index * 100}>
      <div className="rounded-2xl bg-gradient-to-br from-white to-slate-50 p-6 shadow-lg border border-slate-200 transition-all hover:shadow-xl hover:-translate-y-1">
        <div className="flex items-center mb-4">
          {[...Array(testimonial.rating)].map((_, i) => (
            <span key={i} className="text-yellow-400 text-lg">★</span>
          ))}
        </div>

        <p className="text-slate-700 font-medium italic mb-4">"{testimonial.message}"</p>

        <div className="flex items-center">
          <div className="text-3xl mr-3">{testimonial.avatar}</div>
          <div>
            <p className="font-semibold text-slate-900">{testimonial.name}</p>
            <p className="text-xs text-slate-500">{testimonial.role}</p>
          </div>
        </div>
      </div>
    </FadeInSection>
  );
};

const FAQItem = ({ item, index }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <FadeInSection key={item.id} delay={index * 50}>
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden transition-all hover:border-emerald-300 hover:shadow-md">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors"
        >
          <h3 className="font-semibold text-slate-900 text-left">{item.question}</h3>
          <svg
            className={`h-5 w-5 text-slate-600 transition-transform duration-300 ${
              isOpen ? "rotate-180" : ""
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </button>
        {isOpen && (
          <div className="border-t border-slate-200 p-4 bg-gradient-to-r from-emerald-50 to-cyan-50">
            <p className="text-slate-600">{item.answer}</p>
          </div>
        )}
      </div>
    </FadeInSection>
  );
};

// ======================= COMPOSANT PRINCIPAL =======================
export default function Home() {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % homeData.news.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Gestion du scroll vers services (pour le bouton "Découvrir")
  const handleScrollToServices = (e) => {
    e.preventDefault();
    const servicesSection = document.getElementById("services");
    if (servicesSection) {
      servicesSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-white overflow-hidden">
      {/* ❌ SUPPRIMÉ : <Navbar /> (elle est déjà globale dans App.jsx) */}

      {/* ===== HERO ===== */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-600 via-teal-700 to-cyan-800 text-white pt-20 pb-32">
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <FadeInSection parallax>
            <div className="grid items-center gap-12 lg:grid-cols-2">
              <div className="space-y-6">
                <div className="inline-block">
                  <p className="text-sm font-bold uppercase tracking-[0.3em] text-emerald-200 bg-white/10 backdrop-blur px-4 py-2 rounded-full">
                    🚀 Bienvenue à Amen Bank
                  </p>
                </div>
                <h1 className="text-5xl md:text-6xl lg:text-7xl font-black leading-tight">
                  {homeData.hero.title}
                </h1>
                <p className="text-xl text-emerald-100 font-semibold">{homeData.hero.subtitle}</p>
                <p className="text-lg text-emerald-50/80 leading-relaxed max-w-xl">
                  {homeData.hero.description}
                </p>
                <div className="flex flex-wrap gap-4 pt-4">
                  <Link
                    to={homeData.hero.buttonLink}
                    className="rounded-full bg-white px-8 py-4 text-base font-bold text-emerald-700 transition-all duration-300 transform hover:scale-110 hover:shadow-2xl active:scale-95 flex items-center gap-2"
                  >
                    {homeData.hero.buttonText}
                    <span>→</span>
                  </Link>
                  <button
                    onClick={handleScrollToServices}
                    className="rounded-full border-2 border-white/40 backdrop-blur px-8 py-4 text-base font-semibold text-white transition-all duration-300 hover:bg-white/10 hover:border-white hover:scale-105"
                  >
                    Découvrir
                  </button>
                </div>
              </div>

              {/* Hero Image */}
              <div className="flex justify-center relative">
                <div className="relative w-full max-w-md h-80">
                  <div className="absolute inset-0 rounded-full bg-gradient-to-br from-emerald-200/20 to-cyan-200/20 blur-2xl animate-pulse" />
                  <div className="absolute inset-4 rounded-full border-2 border-white/20 animate-spin" style={{ animationDuration: "20s" }} />
                  <div className="absolute inset-0 flex items-center justify-center rounded-full bg-gradient-to-br from-white/5 to-transparent backdrop-blur-sm">
                    <div className="text-center">
                      <div className="text-9xl mb-4 animate-bounce" style={{ animationDuration: "2s" }}>🏦</div>
                      <p className="text-white/80 font-semibold">Confiance & Sécurité</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </FadeInSection>
        </div>

        {/* Vague */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" className="w-full" preserveAspectRatio="none">
            <path
              fill="#ffffff"
              d="M0,64L80,58.7C160,53,320,43,480,48C640,53,800,75,960,80C1120,85,1280,75,1360,69.3L1440,64L1440,120L1360,120C1280,120,1120,120,960,120C800,120,640,120,480,120C320,120,160,120,80,120L0,120Z"
            />
          </svg>
        </div>
      </section>

      {/* ===== STATISTIQUES ===== */}
      <section className="relative -mt-2 bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 sm:grid-cols-3">
            {homeData.stats.map((stat, index) => (
              <FadeInSection key={stat.label} delay={index * 100}>
                <div className="group rounded-3xl border-2 border-slate-200 bg-gradient-to-br from-white to-slate-50 p-8 text-center shadow-lg transition-all duration-500 hover:shadow-2xl hover:-translate-y-2 hover:border-emerald-300 cursor-pointer">
                  <div className="text-5xl mb-4 group-hover:scale-125 transition-transform duration-300">{stat.icon}</div>
                  <p className="text-5xl md:text-6xl font-black bg-gradient-to-r from-emerald-600 to-cyan-600 bg-clip-text text-transparent">
                    <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                  </p>
                  <p className="mt-2 text-sm font-semibold text-slate-600 uppercase tracking-wide">{stat.label}</p>
                </div>
              </FadeInSection>
            ))}
          </div>
        </div>
      </section>

      {/* ===== SERVICES ===== */}
      <section id="services" className="relative py-20 bg-gradient-to-b from-white via-slate-50 to-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeInSection>
            <div className="text-center mb-16">
              <p className="inline-block text-sm font-bold uppercase tracking-[0.3em] text-emerald-600 bg-emerald-50 px-4 py-2 rounded-full mb-4">
                ✨ Nos Services
              </p>
              <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-4">
                Des solutions adaptées à vos besoins
              </h2>
              <p className="max-w-2xl mx-auto text-lg text-slate-600">
                Grâce à notre expertise reconnue, nous vous offrons un large choix de solutions bancaires innovantes.
              </p>
            </div>
          </FadeInSection>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {homeData.services.map((service, index) => (
              <ServiceCard key={service.id} service={service} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* ===== AVANTAGES ===== */}
      <section className="py-20 bg-slate-900 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeInSection>
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-black mb-4">
                Pourquoi choisir AMEN Bank?
              </h2>
              <p className="text-xl text-slate-300 max-w-2xl mx-auto">
                Nous combinons innovation, sécurité et service client excellence.
              </p>
            </div>
          </FadeInSection>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {homeData.features.map((feature, index) => (
              <FadeInSection key={feature.id} delay={index * 80}>
                <div className="group p-6 rounded-2xl bg-gradient-to-br from-white/10 to-white/5 backdrop-blur border border-white/20 hover:border-emerald-400/50 transition-all duration-300 hover:shadow-2xl hover:-translate-y-2">
                  <div className="text-4xl mb-4 transform group-hover:scale-125 group-hover:rotate-12 transition-transform duration-300">
                    {feature.icon}
                  </div>
                  <h3 className="text-lg font-bold mb-2">{feature.title}</h3>
                  <p className="text-slate-300 text-sm leading-relaxed">{feature.description}</p>
                </div>
              </FadeInSection>
            ))}
          </div>
        </div>
      </section>

      {/* ===== PRODUITS ===== */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeInSection>
            <div className="text-center mb-16">
              <p className="inline-block text-sm font-bold uppercase tracking-[0.3em] text-emerald-600 bg-emerald-50 px-4 py-2 rounded-full mb-4">
                💎 Nos Offres Premium
              </p>
              <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-4">
                Des produits pensés pour vous
              </h2>
            </div>
          </FadeInSection>

          <div className="grid gap-8 md:grid-cols-3">
            {homeData.products.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* ===== TÉMOIGNAGES ===== */}
      <section className="py-20 bg-gradient-to-b from-slate-50 to-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeInSection>
            <div className="text-center mb-16">
              <p className="inline-block text-sm font-bold uppercase tracking-[0.3em] text-emerald-600 bg-white px-4 py-2 rounded-full mb-4">
                🗣️ Témoignages
              </p>
              <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-4">
                Nos clients nous font confiance
              </h2>
              <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                Découvrez les histoires de succès de nos clients satisfaits.
              </p>
            </div>
          </FadeInSection>

          <div className="grid gap-6 md:grid-cols-3">
            {homeData.testimonials.map((testimonial, index) => (
              <TestimonialCard key={testimonial.id} testimonial={testimonial} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* ===== ACTUALITÉS (Carrousel) ===== */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeInSection>
            <div className="text-center mb-16">
              <p className="inline-block text-sm font-bold uppercase tracking-[0.3em] text-emerald-600 bg-emerald-50 px-4 py-2 rounded-full mb-4">
                📰 Actualités
              </p>
              <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-4">
                Restez informés
              </h2>
            </div>
          </FadeInSection>

          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-50 to-cyan-50 shadow-2xl border border-emerald-200">
            <div className="relative h-96 overflow-hidden">
              <div
                className="flex transition-transform duration-700 ease-in-out h-full"
                style={{ transform: `translateX(-${currentSlide * 100}%)` }}
              >
                {homeData.news.map((item) => (
                  <div key={item.id} className="w-full flex-shrink-0 flex items-center px-8 md:px-16 py-12">
                    <div className="grid md:grid-cols-2 gap-8 items-center w-full">
                      <div className="text-6xl md:text-8xl animate-bounce" style={{ animationDelay: `${currentSlide * 0.2}s` }}>
                        {item.image}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-2">{item.date}</p>
                        <h3 className="text-2xl md:text-3xl font-black text-slate-900 mb-4 leading-tight">{item.title}</h3>
                        <p className="text-slate-600 text-lg leading-relaxed mb-6">{item.excerpt}</p>
                        <Link
                          to={item.link}
                          className="inline-flex items-center px-6 py-2 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition-all hover:scale-105"
                        >
                          Lire plus
                          <svg className="ml-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                          </svg>
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between px-8 py-6 bg-white border-t border-emerald-200">
              <div className="flex gap-2">
                {homeData.news.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentSlide(idx)}
                    className={`transition-all duration-300 rounded-full ${
                      idx === currentSlide
                        ? "bg-emerald-600 w-8 h-3"
                        : "bg-slate-300 w-3 h-3 hover:bg-slate-400"
                    }`}
                  />
                ))}
              </div>
              <div className="flex gap-4">
                <button
                  onClick={() => setCurrentSlide((prev) => (prev - 1 + homeData.news.length) % homeData.news.length)}
                  className="p-2 rounded-full bg-slate-200 hover:bg-emerald-600 hover:text-white transition-all"
                >
                  ←
                </button>
                <button
                  onClick={() => setCurrentSlide((prev) => (prev + 1) % homeData.news.length)}
                  className="p-2 rounded-full bg-slate-200 hover:bg-emerald-600 hover:text-white transition-all"
                >
                  →
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section className="py-20 bg-slate-50">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <FadeInSection>
            <div className="text-center mb-16">
              <p className="inline-block text-sm font-bold uppercase tracking-[0.3em] text-emerald-600 bg-white px-4 py-2 rounded-full mb-4">
                ❓ FAQ
              </p>
              <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-4">
                Questions fréquemment posées
              </h2>
              <p className="text-lg text-slate-600">
                Trouvez les réponses à vos questions les plus courantes.
              </p>
            </div>
          </FadeInSection>

          <div className="space-y-4">
            {homeData.faq.map((item, index) => (
              <FAQItem key={item.id} item={item} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* ===== APPEL À L'ACTION ===== */}
      <section className="relative py-20 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 text-white overflow-hidden">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-20 -right-20 w-80 h-80 bg-white/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-white/5 rounded-full blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <FadeInSection>
            <h2 className="text-4xl md:text-5xl font-black mb-4">Prêt à rejoindre AMEN Bank?</h2>
            <p className="text-xl text-emerald-50 mb-8">
              Ouvrez votre compte en ligne en quelques minutes et profitez de tous nos services premium.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/open-account"
                className="inline-flex items-center justify-center rounded-full bg-white px-10 py-4 text-lg font-bold text-emerald-700 transition-all hover:shadow-2xl hover:scale-110 active:scale-95 group"
              >
                Ouvrir un compte
                <span className="ml-2 transform group-hover:translate-x-1 transition-transform">→</span>
              </Link>
              <Link
                to="/support"
                className="inline-flex items-center justify-center rounded-full border-2 border-white px-10 py-4 text-lg font-bold text-white transition-all hover:bg-white/10 hover:scale-105"
              >
                Contact Support
              </Link>
            </div>
          </FadeInSection>
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer className="relative bg-slate-900 py-12 text-slate-400">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <h3 className="text-white font-bold mb-4">AMEN Bank</h3>
              <p className="text-sm">Votre partenaire de confiance pour tous vos besoins bancaires.</p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Services</h4>
              <ul className="space-y-2 text-sm">
                <li><Link to="/accounts" className="hover:text-white transition">Comptes</Link></li>
                <li><Link to="/cards" className="hover:text-white transition">Cartes</Link></li>
                <li><Link to="/requests" className="hover:text-white transition">Crédits</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Légal</h4>
              <ul className="space-y-2 text-sm">
                <li><Link to="/legal" className="hover:text-white transition">CGV</Link></li>
                <li><Link to="/privacy" className="hover:text-white transition">Politique</Link></li>
                <li><Link to="/security" className="hover:text-white transition">Sécurité</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Contact</h4>
              <p className="text-sm">📞 +216 XX XXX XXX</p>
              <p className="text-sm">📧 contact@amenbank.tn</p>
            </div>
          </div>

          <div className="border-t border-slate-700 pt-8 text-center text-sm">
            <p>© 2024 AMEN Bank. Tous droits réservés.</p>
            <p className="mt-2 text-xs">Banque agréée par la Banque Centrale de Tunisie • Licence N°XXXX</p>
          </div>
        </div>
      </footer>
    </div>
  );
}