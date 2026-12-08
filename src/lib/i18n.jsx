import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { setDisplayCurrency } from "@/lib/format";

export const LOCALES = [
  { code: "en", label: "English", flag: "🇺🇸" },
  { code: "es", label: "Español", flag: "🇪🇸" },
  { code: "fr", label: "Français", flag: "🇫🇷" },
  { code: "de", label: "Deutsch", flag: "🇩🇪" },
  { code: "pt", label: "Português", flag: "🇵🇹" },
];

export const CURRENCIES = [
  { code: "USD", label: "US Dollar" },
  { code: "EUR", label: "Euro" },
  { code: "GBP", label: "British Pound" },
  { code: "CAD", label: "Canadian Dollar" },
  { code: "BRL", label: "Brazilian Real" },
];

const DICT = {
  en: {
    home: "Home", shop: "Shop", wishlist: "Wishlist", cart: "Bag", account: "Account",
    search: "Search products, brands and styles", newIn: "New In", sale: "Sale",
    women: "Women", men: "Men", kids: "Kids", sport: "Sport",
    help: "Help", company: "Company", quickLinks: "Quick links", newsletter: "Sign up for discounts + updates",
    language: "Language", currency: "Currency", close: "Close", done: "Done", shopNow: "Shop now",
  },
  es: {
    home: "Inicio", shop: "Tienda", wishlist: "Favoritos", cart: "Bolsa", account: "Cuenta",
    search: "Buscar productos, marcas y estilos", newIn: "Novedades", sale: "Rebajas",
    women: "Mujer", men: "Hombre", kids: "Niños", sport: "Deporte",
    help: "Ayuda", company: "Empresa", quickLinks: "Enlaces rápidos", newsletter: "Suscríbete para descuentos",
    language: "Idioma", currency: "Moneda", close: "Cerrar", done: "Listo", shopNow: "Comprar",
  },
  fr: {
    home: "Accueil", shop: "Boutique", wishlist: "Favoris", cart: "Panier", account: "Compte",
    search: "Rechercher produits, marques et styles", newIn: "Nouveautés", sale: "Soldes",
    women: "Femme", men: "Homme", kids: "Enfant", sport: "Sport",
    help: "Aide", company: "Entreprise", quickLinks: "Liens rapides", newsletter: "Inscrivez-vous pour des remises",
    language: "Langue", currency: "Devise", close: "Fermer", done: "Terminé", shopNow: "Acheter",
  },
  de: {
    home: "Start", shop: "Shop", wishlist: "Merkliste", cart: "Warenkorb", account: "Konto",
    search: "Produkte, Marken und Styles suchen", newIn: "Neu", sale: "Sale",
    women: "Damen", men: "Herren", kids: "Kinder", sport: "Sport",
    help: "Hilfe", company: "Unternehmen", quickLinks: "Schnellzugriff", newsletter: "Für Rabatte anmelden",
    language: "Sprache", currency: "Währung", close: "Schließen", done: "Fertig", shopNow: "Jetzt shoppen",
  },
  pt: {
    home: "Início", shop: "Loja", wishlist: "Favoritos", cart: "Sacola", account: "Conta",
    search: "Buscar produtos, marcas e estilos", newIn: "Novidades", sale: "Promoções",
    women: "Feminino", men: "Masculino", kids: "Infantil", sport: "Esporte",
    help: "Ajuda", company: "Empresa", quickLinks: "Links rápidos", newsletter: "Cadastre-se para descontos",
    language: "Idioma", currency: "Moeda", close: "Fechar", done: "Pronto", shopNow: "Comprar",
  },
};

const I18nContext = createContext(null);

export function I18nProvider({ children }) {
  const [locale, setLocale] = useState("en");
  const [currency, setCurrency] = useState("USD");

  useEffect(() => {
    const storedLocale = window.localStorage.getItem("dawine-locale");
    const storedCurrency = window.localStorage.getItem("dawine-currency");
    if (storedLocale && DICT[storedLocale]) setLocale(storedLocale);
    if (storedCurrency) {
      setCurrency(storedCurrency);
      setDisplayCurrency(storedCurrency);
    }
  }, []);

  const changeLocale = (next) => {
    setLocale(next);
    try {
      window.localStorage.setItem("dawine-locale", next);
    } catch {
      // Storage can be unavailable in private modes.
    }
  };

  const changeCurrency = (next) => {
    setCurrency(next);
    setDisplayCurrency(next);
    try {
      window.localStorage.setItem("dawine-currency", next);
    } catch {
      // Storage can be unavailable in private modes.
    }
  };

  const value = useMemo(() => {
    const table = DICT[locale] || DICT.en;
    return {
      locale,
      setLocale: changeLocale,
      currency,
      setCurrency: changeCurrency,
      t: (key) => table[key] || DICT.en[key] || key,
    };
  }, [locale, currency]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside <I18nProvider>");
  return ctx;
}