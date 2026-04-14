import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";
import { MapPin, Phone, Mail, Image as ImageIcon } from "lucide-react";

function FacebookIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
    </svg>
  );
}

function InstagramIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
    </svg>
  );
}

type Product = {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  images: string[];
  updatedAt: string;
};

type ProductDraft = {
  id?: string;
  name: string;
  description: string;
  category: string;
  price: string;
  imageUrl: string;
  images: string[];
};

type Notice = {
  type: "success" | "error";
  text: string;
} | null;

const STORAGE_KEY = "melamine-metallique-catalog-v1";

const currencyFormatter = {
  format: (value: number) => new Intl.NumberFormat("fr-FR").format(value) + " Ar",
};

function createId() {
  return `product-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function buildPlaceholder(title: string, accent: string, background: string) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="g" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stop-color="${background}" />
          <stop offset="100%" stop-color="${accent}" />
        </linearGradient>
      </defs>
      <rect width="1200" height="900" fill="url(#g)" rx="40" />
      <circle cx="980" cy="160" r="140" fill="rgba(255,255,255,0.12)" />
      <circle cx="210" cy="760" r="180" fill="rgba(255,255,255,0.08)" />
      <rect x="110" y="120" width="980" height="660" rx="44" fill="rgba(255,255,255,0.1)" stroke="rgba(255,255,255,0.2)" />
      <text x="600" y="400" font-family="Arial, Helvetica, sans-serif" font-size="72" font-weight="700" fill="white" text-anchor="middle">${title}</text>
      <text x="600" y="480" font-family="Arial, Helvetica, sans-serif" font-size="26" fill="rgba(255,255,255,0.7)" text-anchor="middle">Ajoutez vos propres photos depuis l'espace admin</text>
    </svg>
  `;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function cloneProducts(products: Product[]) {
  return products.map((product) => ({
    ...product,
    images: [...product.images],
  }));
}

const demoProducts: Product[] = [
  {
    id: "demo-1",
    name: "Bureau en L sur mesure",
    description:
      "Bureau d'angle spacieux en mélamine avec structure métallique renforcée. Finition élégante et robuste, idéal pour les espaces professionnels ou le télétravail.",
    category: "Bureaux",
    price: 450000,
    images: [
      buildPlaceholder("Bureau en L", "#00BCD4", "#2D3436"),
      buildPlaceholder("Détail Structure", "#00838F", "#1a1a2e"),
    ],
    updatedAt: "2026-04-01T10:00:00.000Z",
  },
  {
    id: "demo-2",
    name: "Étagère Industrielle",
    description:
      "Étagère à 5 niveaux alliant le bois mélaminé et l'acier noir. Parfait pour le salon ou le bureau. Dimensions ajustables sur demande.",
    category: "Étagères",
    price: 320000,
    images: [
      buildPlaceholder("Étagère Industrielle", "#26C6DA", "#2D3436"),
      buildPlaceholder("Zoom Planches", "#00BCD4", "#1a1a2e"),
    ],
    updatedAt: "2026-04-03T10:00:00.000Z",
  },
  {
    id: "demo-3",
    name: "Dressing Moderne",
    description:
      "Dressing ouvert sur mesure avec penderie, tiroirs et étagères. Structure métallique épurée pour un style contemporain.",
    category: "Dressings",
    price: 850000,
    images: [
      buildPlaceholder("Dressing Moderne", "#0097A7", "#2D3436"),
      buildPlaceholder("Détail Tiroirs", "#00BCD4", "#1a1a2e"),
    ],
    updatedAt: "2026-04-08T10:00:00.000Z",
  },
  {
    id: "demo-4",
    name: "Table de Conférence",
    description:
      "Grande table de réunion en mélamine premium. Structure métallique stable pour 8 à 12 personnes. Passe-câbles intégrés.",
    category: "Table de Reunion",
    price: 680000,
    images: [
      buildPlaceholder("Table Conférence", "#00ACC1", "#2D3436"),
    ],
    updatedAt: "2026-04-10T10:00:00.000Z",
  },
  {
    id: "demo-5",
    name: "Table Bureau Standard",
    description: "Bureau simple, pratique et robuste pour usage quotidien.",
    category: "Table Bureau",
    price: 250000,
    images: [buildPlaceholder("Table Bureau", "#00BCD4", "#2D3436")],
    updatedAt: "2026-04-11T10:00:00.000Z",
  },
  {
    id: "demo-6",
    name: "Table Call Center",
    description: "Table ergonomique avec séparateurs pour centres d'appels.",
    category: "Table Call center",
    price: 350000,
    images: [buildPlaceholder("Table Call Center", "#00BCD4", "#2D3436")],
    updatedAt: "2026-04-11T10:00:00.000Z",
  },
  {
    id: "demo-7",
    name: "Table pour Étudiant",
    description: "Table compacte avec rangement intégré pour les études.",
    category: "Table pour Etudiant",
    price: 180000,
    images: [buildPlaceholder("Table Etudiant", "#00BCD4", "#2D3436")],
    updatedAt: "2026-04-11T10:00:00.000Z",
  },
  {
    id: "demo-8",
    name: "Étagère de Rangement",
    description: "Étagère modulable pour optimiser votre espace.",
    category: "Etagère",
    price: 220000,
    images: [buildPlaceholder("Etagère", "#00BCD4", "#2D3436")],
    updatedAt: "2026-04-11T10:00:00.000Z",
  },
  {
    id: "demo-9",
    name: "Comptoir Accueil",
    description: "Comptoir élégant pour l'accueil de vos clients.",
    category: "Comptoir",
    price: 550000,
    images: [buildPlaceholder("Comptoir", "#00BCD4", "#2D3436")],
    updatedAt: "2026-04-11T10:00:00.000Z",
  },
  {
    id: "demo-10",
    name: "Dressing Moderne",
    description: "Dressing sur mesure avec finitions de qualité.",
    category: "Dressing et Commode",
    price: 900000,
    images: [buildPlaceholder("Dressing", "#00BCD4", "#2D3436")],
    updatedAt: "2026-04-11T10:00:00.000Z",
  },
];

function isValidProduct(value: unknown): value is Product {
  if (!value || typeof value !== "object") return false;
  const product = value as Product;
  return (
    typeof product.id === "string" &&
    typeof product.name === "string" &&
    typeof product.description === "string" &&
    typeof product.category === "string" &&
    typeof product.price === "number" &&
    Array.isArray(product.images) &&
    product.images.every((image) => typeof image === "string") &&
    typeof product.updatedAt === "string"
  );
}

function loadProducts() {
  if (typeof window === "undefined") return cloneProducts(demoProducts);
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (!saved) return cloneProducts(demoProducts);
  try {
    const parsed = JSON.parse(saved);
    if (Array.isArray(parsed) && parsed.every(isValidProduct)) return cloneProducts(parsed);
  } catch {
    // fallback
  }
  return cloneProducts(demoProducts);
}

function createEmptyDraft(): ProductDraft {
  return { name: "", description: "", category: "", price: "", imageUrl: "", images: [] };
}

function fileToDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error(`Impossible de lire ${file.name}`));
    reader.readAsDataURL(file);
  });
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/* ─── Logo SVG Component ─── */
function LogoMark({ className = "h-12 w-12" }: { className?: string }) {
  return (
    <img
      src="/images/logo.png"
      alt="Melamine & Metallique Logo"
      className={`${className} object-contain`}
    />
  );
}

export default function App() {
  const [products, setProducts] = useState<Product[]>(() => loadProducts());
  const [draft, setDraft] = useState<ProductDraft>(() => createEmptyDraft());
  const [notice, setNotice] = useState<Notice>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("Tous");
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    if (!notice) return undefined;
    const timeout = window.setTimeout(() => setNotice(null), 3500);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedProductId(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const categories = useMemo(
    () => ["Tous", ...new Set(products.map((p) => p.category))],
    [products],
  );

  const filteredProducts = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return products.filter((p) => {
      const matchCat = activeCategory === "Tous" || p.category === activeCategory;
      const matchSearch =
        !query ||
        p.name.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query);
      return matchCat && matchSearch;
    });
  }, [activeCategory, products, searchTerm]);

  const totalImages = useMemo(
    () => products.reduce((c, p) => c + p.images.length, 0),
    [products],
  );

  const galleryImages = useMemo(
    () =>
      filteredProducts.flatMap((product) =>
        product.images.map((image, index) => ({ product, image, index })),
      ),
    [filteredProducts],
  );

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === selectedProductId) ?? null,
    [products, selectedProductId],
  );

  const featuredProduct = filteredProducts[0] ?? products[0] ?? null;

  useEffect(() => {
    if (selectedProduct && selectedImageIndex >= selectedProduct.images.length) {
      setSelectedImageIndex(0);
    }
  }, [selectedImageIndex, selectedProduct]);

  const openProduct = (productId: string, imageIndex = 0) => {
    setSelectedProductId(productId);
    setSelectedImageIndex(imageIndex);
  };

  const resetDraft = () => setDraft(createEmptyDraft());

  const startEditing = (product: Product) => {
    setDraft({
      id: product.id,
      name: product.name,
      description: product.description,
      category: product.category,
      price: String(product.price),
      imageUrl: "",
      images: [...product.images],
    });
    document.getElementById("admin")?.scrollIntoView({ behavior: "smooth", block: "start" });
    setNotice({ type: "success", text: `Modification prête pour « ${product.name} ».` });
  };

  const addImageUrl = () => {
    const url = draft.imageUrl.trim();
    if (!url) return;
    setDraft((c) => ({ ...c, imageUrl: "", images: [...c.images, url] }));
  };

  const handleFileUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    if (!files.length) return;
    try {
      const encoded = await Promise.all(files.map(fileToDataUrl));
      setDraft((c) => ({ ...c, images: [...c.images, ...encoded] }));
      setNotice({ type: "success", text: `${files.length} image(s) ajoutée(s) au brouillon.` });
    } catch {
      setNotice({ type: "error", text: "Impossible de charger une ou plusieurs images." });
    } finally {
      event.target.value = "";
    }
  };

  const removeDraftImage = (idx: number) => {
    setDraft((c) => ({ ...c, images: c.images.filter((_, i) => i !== idx) }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = draft.name.trim();
    const description = draft.description.trim();
    const category = draft.category.trim() || "Non classé";
    const price = Number(draft.price.replace(",", "."));

    if (!name || !description || !Number.isFinite(price) || price < 0 || draft.images.length === 0) {
      setNotice({ type: "error", text: "Ajoutez un nom, une description, un prix valide et au moins une image." });
      return;
    }

    const nextProduct: Product = {
      id: draft.id ?? createId(),
      name,
      description,
      category,
      price,
      images: [...draft.images],
      updatedAt: new Date().toISOString(),
    };

    setProducts((cur) => {
      if (draft.id) return cur.map((p) => (p.id === draft.id ? nextProduct : p));
      return [nextProduct, ...cur];
    });

    setNotice({
      type: "success",
      text: draft.id ? "Produit mis à jour avec succès." : "Nouveau produit ajouté au catalogue.",
    });
    resetDraft();
  };

  const handleDelete = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;
    if (!window.confirm(`Supprimer « ${product.name} » du catalogue ?`)) return;
    setProducts((cur) => cur.filter((p) => p.id !== productId));
    if (selectedProductId === productId) setSelectedProductId(null);
    if (draft.id === productId) resetDraft();
    setNotice({ type: "success", text: `« ${product.name} » a été supprimé.` });
  };

  const handleDownloadBackup = () => {
    const blob = new Blob([JSON.stringify(products, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "melamine-metallique-catalogue.json";
    link.click();
    URL.revokeObjectURL(url);
    setNotice({ type: "success", text: "Sauvegarde JSON téléchargée." });
  };

  const restoreDemoCatalog = () => {
    if (!window.confirm("Réinitialiser le catalogue avec les exemples de démonstration ?")) return;
    setProducts(cloneProducts(demoProducts));
    setActiveCategory("Tous");
    setSearchTerm("");
    resetDraft();
    setNotice({ type: "success", text: "Catalogue réinitialisé." });
  };

  /* ═══════════════════════════════════════════
     RENDER
     ═══════════════════════════════════════════ */
  return (
    <div className="min-h-screen bg-[#f7f8fa] text-[#2D3436] font-sans">

      {/* ────── TOP CONTACT BAR ────── */}
      <div className="bg-[#2D3436] text-gray-300 text-xs font-medium hidden md:block">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-2 flex justify-between items-center">
          <div className="flex gap-6">
            <span className="flex items-center gap-2">
              <MapPin className="w-3 h-3 text-[#00BCD4]" />
              Antananarivo, Madagascar
            </span>
            <a href="tel:+261340000000" className="flex items-center gap-2 hover:text-white transition">
              <Phone className="w-3 h-3 text-[#00BCD4]" />
              +261 34 00 000 00
            </a>
            <a href="mailto:contact@lemurtsena.mg" className="flex items-center gap-2 hover:text-white transition">
              <Mail className="w-3 h-3 text-[#00BCD4]" />
              contact@lemurtsena.mg
            </a>
          </div>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:text-[#00BCD4] transition"><FacebookIcon className="w-3.5 h-3.5" /></a>
            <a href="#" className="hover:text-[#00BCD4] transition"><InstagramIcon className="w-3.5 h-3.5" /></a>
            <span className="text-gray-500">|</span>
            <span>Meubles sur mesure — Mélamine & Structure Métallique</span>
          </div>
        </div>
      </div>

      {/* ────── HEADER / NAV ────── */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xl border-b border-gray-200 shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <a href="#accueil" className="flex items-center gap-3 group">
            <LogoMark className="h-14 w-14 rounded-xl shadow-md group-hover:scale-105 transition-transform" />
            <div className="hidden sm:block">
              <h1 className="text-lg font-black tracking-tight text-[#2D3436]">
                <span className="text-[#00BCD4]">Melamine</span> & <span className="text-[#2D3436]">Metallique</span>
              </h1>
              <p className="text-[10px] font-bold text-gray-500 tracking-[0.2em] uppercase">by Lemur Tsena</p>
            </div>
          </a>
          <nav className="flex items-center gap-1 sm:gap-4">
            {[
              ["Accueil", "#accueil"],
              ["Catalogue", "#catalogue"],
              ["Galerie", "#galerie"],
              ["Admin", "#admin"],
            ].map(([label, href]) => (
              <a
                key={href}
                href={href}
                className="rounded-full px-3 py-2 text-sm font-bold text-gray-600 hover:bg-gray-100 hover:text-[#00BCD4] transition"
              >
                {label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main>
        {/* ═══════ HERO ═══════ */}
        <section id="accueil" className="relative overflow-hidden bg-[#2D3436] py-24 sm:py-32">
          <div className="absolute inset-0 bg-gradient-to-br from-[#00BCD4]/20 via-transparent to-transparent" />
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10 text-center">
            <p className="text-sm font-bold uppercase tracking-widest text-[#00BCD4] mb-4">Artisanat local</p>
            <h2 className="text-4xl sm:text-6xl font-black text-white font-serif mb-6 leading-tight">
              Design Industriel & <br />
              Mélamine Sur Mesure
            </h2>
            <p className="mx-auto max-w-2xl text-lg text-gray-400 mb-10">
              Transformez vos espaces avec nos solutions d'aménagement robustes et élégantes, conçues à Antananarivo.
            </p>
            <a
              href="#catalogue"
              className="inline-block rounded-full bg-[#00BCD4] px-10 py-4 font-bold text-white transition hover:bg-[#00ACC1] shadow-lg shadow-[#00BCD4]/20"
            >
              Découvrir le catalogue
            </a>
          </div>
        </section>

        {/* ═══════ CATALOGUE ═══════ */}
        <section id="catalogue" className="py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div>
                <p className="text-sm font-bold uppercase tracking-wider text-[#00BCD4] mb-2">Notre sélection</p>
                <h2 className="text-3xl font-black text-[#2D3436] font-serif">Catalogue</h2>
              </div>
              <div className="flex gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`rounded-full px-4 py-2 text-sm font-bold transition ${
                      activeCategory === cat
                        ? "bg-[#2D3436] text-white"
                        : "bg-white border border-gray-200 text-gray-600 hover:border-gray-300"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredProducts.length > 0 ? (
                filteredProducts.map((product) => (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => openProduct(product.id)}
                    className="group flex flex-col overflow-hidden rounded-[2rem] border border-gray-200 bg-white shadow-sm hover:shadow-xl transition-shadow"
                  >
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="h-60 w-full object-cover"
                    />
                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="text-lg font-black text-[#2D3436] font-serif leading-tight">
                        {product.name}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-sm text-gray-500 flex-1">{product.description}</p>
                      <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
                        <p className="font-bold text-[#00838F] text-lg">{currencyFormatter.format(product.price)}</p>
                        <span className="text-sm font-semibold text-[#00BCD4] group-hover:underline">Détails →</span>
                      </div>
                    </div>
                  </button>
                ))
              ) : (
                <div className="col-span-full py-16 text-center text-gray-400">
                  <p className="text-lg font-semibold text-gray-600">Aucun produit trouvé</p>
                  <p className="mt-1 text-sm">Modifiez vos filtres de recherche.</p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ═══════ GALERIE ═══════ */}
        <section id="galerie" className="border-t border-gray-200 bg-[#f7f8fa]">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="mb-12 text-center">
              <p className="text-sm font-bold uppercase tracking-wider text-[#00BCD4] mb-2">Nos réalisations</p>
              <h2 className="text-3xl font-black text-[#2D3436] font-serif">Bibliothèque d'images</h2>
              <p className="mt-2 text-gray-500">L'ensemble de nos créations en un coup d'œil.</p>
            </div>

            <div className="columns-1 gap-5 sm:columns-2 lg:columns-3 xl:columns-4">
              {galleryImages.map(({ product, image, index }) => (
                <button
                  key={`${product.id}-gal-${index}`}
                  type="button"
                  onClick={() => openProduct(product.id, index)}
                  className="group relative mb-5 block w-full overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm hover:shadow-lg transition-shadow"
                >
                  <div className="absolute inset-0 z-10 bg-[#2D3436]/0 transition-colors group-hover:bg-[#2D3436]/50" />
                  <img
                    src={image}
                    alt={`${product.name} - Vue ${index + 1}`}
                    className="w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute bottom-0 left-0 z-20 w-full translate-y-full bg-gradient-to-t from-[#2D3436]/90 p-4 transition-transform group-hover:translate-y-0">
                    <p className="text-sm font-bold text-white">{product.name}</p>
                    <p className="text-xs text-[#00BCD4] font-semibold">{currencyFormatter.format(product.price)}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* ═══════ ADMIN ═══════ */}
        <section id="admin" className="border-t border-gray-200 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="mb-10">
              <p className="text-sm font-bold uppercase tracking-wider text-[#00BCD4] mb-2">Gestion</p>
              <h2 className="text-3xl font-black text-[#2D3436] font-serif">Espace Administration</h2>
              <p className="mt-2 text-gray-500">
                Gérez votre catalogue (données sauvegardées localement).
              </p>
            </div>

            {isAdminLoggedIn ? (
              <>
                <div className="flex justify-end mb-4">
                  <button
                    onClick={() => setIsAdminLoggedIn(false)}
                    className="text-sm font-semibold text-red-600 hover:underline"
                  >
                    Déconnexion
                  </button>
                </div>
                {/* ── Add / Edit Form ── */}
                <div className="mb-10 rounded-[2rem] border border-gray-200 bg-[#f7f8fa] p-6 shadow-sm sm:p-8">
                  <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                    <h3 className="text-xl font-bold text-[#2D3436]">
                      {draft.id ? "✏️ Modifier le meuble" : "➕ Ajouter un meuble"}
                    </h3>
                    {draft.id && (
                      <button
                        type="button"
                        onClick={resetDraft}
                        className="rounded-full border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-600 shadow-sm transition hover:bg-gray-50"
                      >
                        Annuler
                      </button>
                    )}
                  </div>

                  <form className="space-y-6" onSubmit={handleSubmit}>
                    <div className="grid gap-6 md:grid-cols-2">
                      <label className="space-y-2 text-sm text-gray-700">
                        <span className="font-semibold">Nom du meuble</span>
                        <input
                          type="text"
                          value={draft.name}
                          onChange={(e) => setDraft((c) => ({ ...c, name: e.target.value }))}
                          placeholder="Ex. Bureau d'angle, Étagère suspendue..."
                          className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-[#2D3436] outline-none placeholder:text-gray-400 focus:border-[#00BCD4] focus:ring-1 focus:ring-[#00BCD4] transition"
                        />
                      </label>
                      <label className="space-y-2 text-sm text-gray-700">
                        <span className="font-semibold">Catégorie</span>
                        <input
                          type="text"
                          value={draft.category}
                          onChange={(e) => setDraft((c) => ({ ...c, category: e.target.value }))}
                          placeholder="Ex. Bureaux, Dressings, Tables..."
                          className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-[#2D3436] outline-none placeholder:text-gray-400 focus:border-[#00BCD4] focus:ring-1 focus:ring-[#00BCD4] transition"
                        />
                      </label>
                    </div>

                    <label className="block space-y-2 text-sm text-gray-700">
                      <span className="font-semibold">Description et dimensions</span>
                      <textarea
                        value={draft.description}
                        onChange={(e) => setDraft((c) => ({ ...c, description: e.target.value }))}
                        placeholder="Décrivez les matériaux, les dimensions et l'usage."
                        rows={4}
                        className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-[#2D3436] outline-none placeholder:text-gray-400 focus:border-[#00BCD4] focus:ring-1 focus:ring-[#00BCD4] transition"
                      />
                    </label>

                    <div className="grid gap-6 md:grid-cols-[0.5fr_1fr]">
                      <label className="space-y-2 text-sm text-gray-700">
                        <span className="font-semibold">Prix (Ar)</span>
                        <input
                          type="number"
                          min="0"
                          step="1"
                          value={draft.price}
                          onChange={(e) => setDraft((c) => ({ ...c, price: e.target.value }))}
                          placeholder="0"
                          className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-[#2D3436] outline-none placeholder:text-gray-400 focus:border-[#00BCD4] focus:ring-1 focus:ring-[#00BCD4] transition"
                        />
                      </label>
                      <div className="space-y-2 text-sm text-gray-700">
                        <span className="font-semibold">Ajouter une image par URL</span>
                        <div className="flex flex-col gap-3 sm:flex-row">
                          <input
                            type="url"
                            value={draft.imageUrl}
                            onChange={(e) => setDraft((c) => ({ ...c, imageUrl: e.target.value }))}
                            placeholder="https://lien-vers-mon-image.jpg"
                            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-[#2D3436] outline-none placeholder:text-gray-400 focus:border-[#00BCD4] focus:ring-1 focus:ring-[#00BCD4] transition"
                          />
                          <button
                            type="button"
                            onClick={addImageUrl}
                            className="rounded-xl border border-gray-300 bg-white px-5 py-3 font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 whitespace-nowrap"
                          >
                            Ajouter
                          </button>
                        </div>
                      </div>
                    </div>

                    <label className="block space-y-2 text-sm text-gray-700">
                      <span className="font-semibold">Importer depuis votre appareil</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleFileUpload}
                        className="block w-full rounded-xl border border-dashed border-gray-300 bg-white px-4 py-4 text-sm text-gray-500 file:mr-4 file:rounded-full file:border-0 file:bg-[#00BCD4]/10 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-[#00838F] hover:file:bg-[#00BCD4]/20 cursor-pointer"
                      />
                    </label>

                    {/* Draft Images Preview */}
                    <div className="space-y-3 pt-4 border-t border-gray-200">
                      <div className="flex items-center justify-between gap-4">
                        <p className="text-sm font-bold text-[#2D3436]">Images du meuble</p>
                        <p className="text-sm font-medium text-gray-400">{draft.images.length} image(s)</p>
                      </div>
                      {draft.images.length > 0 ? (
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                          {draft.images.map((image, index) => (
                            <div key={`${image.slice(0, 30)}-${index}`} className="group relative overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                              <img src={image} alt={`Aperçu ${index + 1}`} className="h-40 w-full object-cover" />
                              <div className="absolute inset-0 bg-[#2D3436]/60 opacity-0 transition-opacity group-hover:opacity-100 flex items-center justify-center">
                                <button
                                  type="button"
                                  onClick={() => removeDraftImage(index)}
                                  className="rounded-full bg-red-500 px-4 py-2 text-xs font-bold text-white shadow-lg transition hover:bg-red-600"
                                >
                                  Retirer
                                </button>
                              </div>
                              <div className="absolute top-2 left-2 rounded-md bg-white/90 px-2 py-1 text-[10px] font-bold uppercase text-gray-700 backdrop-blur-md">
                                Vue {index + 1}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-8 text-center text-sm text-gray-400">
                          <ImageIcon className="mx-auto h-8 w-8 mb-2 opacity-30" />
                          Aucune image ajoutée.
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-3 pt-4">
                      <button
                        type="submit"
                        className="rounded-full bg-[#00BCD4] px-8 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#00BCD4]/30 transition hover:bg-[#00ACC1]"
                      >
                        {draft.id ? "Enregistrer les modifications" : "Publier dans le catalogue"}
                      </button>
                      <button
                        type="button"
                        onClick={resetDraft}
                        className="rounded-full border border-gray-300 bg-white px-8 py-3.5 text-sm font-bold text-gray-600 shadow-sm transition hover:bg-gray-50"
                      >
                        Vider le formulaire
                      </button>
                    </div>
                  </form>
                </div>

                {/* ── Product List ── */}
                <div className="space-y-6">
                  <div className="rounded-[2rem] border border-gray-200 bg-white p-6 shadow-sm">
                    <div className="mb-6 flex items-center justify-between gap-3">
                      <div>
                        <h3 className="text-xl font-bold text-[#2D3436]">Meubles en catalogue</h3>
                        <p className="mt-1 text-sm text-gray-400">{products.length} élément(s)</p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      {products.length > 0 ? (
                        products.map((product) => (
                          <article
                            key={product.id}
                            className="flex flex-col gap-4 rounded-2xl border border-gray-200 bg-[#f7f8fa] p-4 sm:flex-row sm:items-center"
                          >
                            <img
                              src={product.images[0]}
                              alt={product.name}
                              className="h-24 w-24 rounded-xl object-cover border border-gray-200 bg-white shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                                <div className="min-w-0">
                                  <p className="truncate text-base font-bold text-[#2D3436]">{product.name}</p>
                                  <p className="text-sm font-medium text-[#00BCD4]">{product.category}</p>
                                  <p className="mt-1 text-sm font-bold text-[#00838F]">
                                    {currencyFormatter.format(product.price)}
                                  </p>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                  <button
                                    type="button"
                                    onClick={() => startEditing(product)}
                                    className="rounded-full border border-gray-300 bg-white px-4 py-2 text-xs font-bold text-gray-700 shadow-sm transition hover:bg-gray-100"
                                  >
                                    ✏️ Modifier
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDelete(product.id)}
                                    className="rounded-full bg-red-50 px-4 py-2 text-xs font-bold text-red-600 transition hover:bg-red-100"
                                  >
                                    🗑️ Supprimer
                                  </button>
                                </div>
                              </div>
                              <p className="mt-2 text-xs font-semibold text-gray-400">
                                {product.images.length} image(s) • Mis à jour le {formatDate(product.updatedAt)}
                              </p>
                            </div>
                          </article>
                        ))
                      ) : (
                        <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-8 text-center text-sm text-gray-400">
                          Catalogue vide. Ajoutez votre premier meuble ci-dessus.
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Backup & Restore */}
                  <div className="rounded-[2rem] border border-gray-200 bg-[#f7f8fa] p-6 shadow-sm">
                    <h3 className="text-lg font-bold text-[#2D3436]">Sauvegarde & Restauration</h3>
                    <p className="mt-2 text-sm leading-6 text-gray-500">
                      Exportez votre catalogue en JSON ou rechargez les données de démonstration.
                    </p>
                    <div className="mt-5 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={handleDownloadBackup}
                        className="rounded-xl border border-gray-300 bg-white px-5 py-2.5 text-sm font-bold text-gray-700 shadow-sm transition hover:bg-gray-100"
                      >
                        💾 Télécharger la sauvegarde
                      </button>
                      <button
                        type="button"
                        onClick={restoreDemoCatalog}
                        className="rounded-xl bg-[#2D3436] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#636E72]"
                      >
                        🔄 Recharger la démo
                      </button>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="mx-auto max-w-md rounded-[2rem] border border-gray-200 bg-white p-8 shadow-sm">
                <h3 className="text-xl font-bold text-[#2D3436] mb-6">🔒 Connexion Admin</h3>
                <form
                  className="space-y-4"
                  onSubmit={(e: FormEvent<HTMLFormElement>) => {
                    e.preventDefault();
                    const password = (e.currentTarget.elements.namedItem("password") as HTMLInputElement).value;
                    if (password === "LemurTsena2026!") {
                      setIsAdminLoggedIn(true);
                    } else {
                      alert("Mot de passe incorrect");
                    }
                  }}
                >
                  <input
                    type="password"
                    name="password"
                    placeholder="Entrez le mot de passe"
                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-[#2D3436] outline-none placeholder:text-gray-400 focus:border-[#00BCD4] focus:ring-1 focus:ring-[#00BCD4]"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#00BCD4] px-4 py-3 font-bold text-white transition hover:bg-[#00ACC1]"
                  >
                    Se connecter
                  </button>
                </form>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* ════════ FOOTER ════════ */}
      <footer className="bg-[#2D3436] text-gray-400 border-t-4 border-[#00BCD4]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 grid gap-10 md:grid-cols-3">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-5">
              <LogoMark className="h-14 w-14 rounded-xl bg-white/10 p-1" />
              <div>
                <h4 className="text-lg font-black text-white leading-tight">
                  <span className="text-[#00BCD4]">Melamine</span> &{" "}
                  <span className="text-white">Metallique</span>
                </h4>
                <p className="text-[10px] font-semibold text-gray-500 tracking-[0.2em] uppercase">by Lemur Tsena</p>
              </div>
            </div>
            <p className="text-sm leading-relaxed">
              Fabrication et vente de meubles en mélamine à structure métallique sur mesure à Madagascar. Bureaux, étagères, tables, dressings et plus encore.
            </p>
          </div>

          {/* Contacts */}
          <div>
            <h4 className="text-lg font-bold text-white mb-5">Contacts</h4>
            <ul className="space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#00BCD4] shrink-0 mt-0.5" />
                <span>Antananarivo<br />Madagascar</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-[#00BCD4] shrink-0" />
                <a href="tel:+261340000000" className="hover:text-white transition">+261 34 00 000 00</a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-[#00BCD4] shrink-0" />
                <a href="mailto:contact@lemurtsena.mg" className="hover:text-white transition">contact@lemurtsena.mg</a>
              </li>
            </ul>
            <div className="flex gap-3 mt-5">
              <a href="#" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-gray-400 hover:bg-[#00BCD4] hover:text-white transition">
                <FacebookIcon className="w-4 h-4" />
              </a>
              <a href="#" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-gray-400 hover:bg-[#00BCD4] hover:text-white transition">
                <InstagramIcon className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-bold text-white mb-5">Navigation</h4>
            <ul className="space-y-3 text-sm">
              {[
                ["Accueil", "#accueil"],
                ["Catalogue", "#catalogue"],
                ["Galerie", "#galerie"],
                ["Espace Admin", "#admin"],
              ].map(([label, href]) => (
                <li key={href}>
                  <a href={href} className="hover:text-[#00BCD4] transition flex items-center gap-2">
                    <span className="text-[#00BCD4]">→</span> {label}
                  </a>
                </li>
              ))}
            </ul>
            <a
              href="#admin"
              className="inline-block mt-6 rounded-full bg-[#00BCD4] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#00ACC1] transition shadow-lg shadow-[#00BCD4]/20"
            >
              Gérer le catalogue
            </a>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
            <p>&copy; {new Date().getFullYear()} Melamine & Metallique by Lemur Tsena — Tous droits réservés.</p>
            <p>Meubles sur mesure • Antananarivo, Madagascar</p>
          </div>
        </div>
      </footer>

      {/* ════════ PRODUCT DETAIL MODAL ════════ */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D3436]/90 p-4 backdrop-blur-md"
          onClick={() => setSelectedProductId(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-6xl overflow-hidden rounded-[2rem] border border-gray-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="grid max-h-[92vh] lg:grid-cols-[1.2fr_0.8fr]">
              {/* Images */}
              <div className="overflow-y-auto bg-[#f7f8fa] p-4 sm:p-6 border-r border-gray-200">
                <img
                  src={selectedProduct.images[selectedImageIndex] ?? selectedProduct.images[0]}
                  alt={selectedProduct.name}
                  className="h-[30rem] w-full rounded-[1.5rem] object-cover shadow-sm bg-white"
                />
                <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
                  {selectedProduct.images.map((image, index) => {
                    const active = index === selectedImageIndex;
                    return (
                      <button
                        key={`${selectedProduct.id}-thumb-${index}`}
                        type="button"
                        onClick={() => setSelectedImageIndex(index)}
                        className={`overflow-hidden rounded-xl border-2 transition ${
                          active
                            ? "border-[#00BCD4] ring-2 ring-[#00BCD4]/20"
                            : "border-transparent hover:border-gray-300"
                        }`}
                      >
                        <img src={image} alt={`miniature ${index + 1}`} className="h-24 w-full object-cover bg-white" />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Details */}
              <div className="overflow-y-auto p-6 sm:p-8 flex flex-col">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="inline-block rounded-full bg-[#00BCD4]/10 border border-[#00BCD4]/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#00838F] mb-3">
                      {selectedProduct.category}
                    </p>
                    <h3 className="text-3xl font-black text-[#2D3436] font-serif leading-tight">
                      {selectedProduct.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedProductId(null)}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-400 transition hover:bg-gray-200 hover:text-gray-700"
                  >
                    ✕
                  </button>
                </div>

                <p className="mt-6 text-4xl font-black text-[#00838F]">
                  {currencyFormatter.format(selectedProduct.price)}
                </p>

                <div className="mt-8 flex-1">
                  <h4 className="text-sm font-bold text-[#2D3436] mb-2 uppercase tracking-wide">Description</h4>
                  <p className="text-base leading-relaxed text-gray-600 whitespace-pre-wrap">
                    {selectedProduct.description}
                  </p>
                </div>

                <div className="mt-8 grid grid-cols-2 gap-4">
                  <div className="rounded-xl border border-gray-200 bg-[#f7f8fa] p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Galerie</p>
                    <p className="mt-1 text-lg font-black text-[#2D3436]">{selectedProduct.images.length} photos</p>
                  </div>
                  <div className="rounded-xl border border-gray-200 bg-[#f7f8fa] p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Mise à jour</p>
                    <p className="mt-1 text-lg font-black text-[#2D3436]">{formatDate(selectedProduct.updatedAt)}</p>
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap gap-3 pt-6 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedProductId(null);
                      startEditing(selectedProduct);
                    }}
                    className="flex-1 rounded-xl bg-[#2D3436] px-6 py-4 text-center text-sm font-bold text-white transition hover:bg-[#636E72]"
                  >
                    ✏️ Modifier ce produit
                  </button>
                  <a
                    href="#galerie"
                    onClick={() => setSelectedProductId(null)}
                    className="flex-1 rounded-xl border border-gray-300 bg-white px-6 py-4 text-center text-sm font-bold text-gray-700 transition hover:bg-gray-50"
                  >
                    📸 Voir la galerie
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
