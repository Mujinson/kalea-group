import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, ChevronDown, ChevronRight, Clock, Instagram, Facebook, Linkedin } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { motion, AnimatePresence } from "framer-motion";
import logo from "@/assets/logo-kalea-cream.png";
import { useTranslation } from "@/i18n/useTranslation";
import type { Language } from "@/i18n/translations";

const TikTokIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.17-2.89-.6-4.11-1.46-.01 2.31 0 4.62-.01 6.93-.01 1.27-.19 2.53-.74 3.71-.56 1.28-1.54 2.39-2.75 3.12-1.37.8-2.93 1.18-4.51 1.13-1.41-.01-2.81-.35-4.04-1.05-1.44-.81-2.58-2.09-3.11-3.66-.56-1.64-.42-3.48.33-5.01.73-1.57 2.13-2.84 3.79-3.37 1.15-.38 2.37-.47 3.56-.25v4.11c-.72-.14-1.48-.11-2.16.14-.96.34-1.74 1.09-2.09 2.03-.39 1.03-.18 2.22.5 3.06.6.76 1.55 1.2 2.51 1.22.99.03 2.01-.31 2.74-1.02.66-.67.97-1.59.97-2.52V0h-.01z" />
  </svg>
);

const PinterestIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.162-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.966 1.406-5.966s-.359-.72-.359-1.781c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738.098.119.112.224.083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.261 7.929-7.261 4.164 0 7.398 2.967 7.398 6.93 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.631-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146 1.124.347 2.317.535 3.554.535 6.607 0 11.985-5.365 11.985-11.987C23.97 5.39 18.592.026 11.985.026L12.017 0z" />
  </svg>
);

interface ProductItem {
  label: string;
  path: string | null;
  comingSoon: boolean;
}

interface CategoryItem {
  label: string;
  products: ProductItem[];
}

interface EnvironmentItem {
  label: string;
  categories: CategoryItem[];
}

const Navbar = () => {
  const { language, setLanguage, t } = useTranslation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isIndoorExpanded, setIsIndoorExpanded] = useState(false);
  const [isOutdoorExpanded, setIsOutdoorExpanded] = useState(false);
  const [isMobileProductsExpanded, setIsMobileProductsExpanded] = useState(false);
  const [mobileIndoorExpanded, setMobileIndoorExpanded] = useState(false);
  const [mobileOutdoorExpanded, setMobileOutdoorExpanded] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isPastHero, setIsPastHero] = useState(false);
  const location = useLocation();
  const mobileMenuRef = React.useRef<HTMLDivElement>(null);
  const mobileMenuButtonRef = React.useRef<HTMLButtonElement>(null);

  const languages: Language[] = ['it', 'en', 'de', 'fr'];
  
  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
  };

  // Check if on homepage for hero visibility logic
  const isOnHomePage = location.pathname === '/' || /^\/[a-z]{2}$/.test(location.pathname);

  // Auto-hide navbar on scroll + detect scroll position for style change
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      // Update scrolled state for style change
      setIsScrolled(currentScrollY > 80);
      
      // On homepage, navbar appears immediately (no WindowHero animation)
      // Set isPastHero based on whether we've scrolled past the first screen
      const heroThreshold = isOnHomePage ? window.innerHeight * 0.8 : 0;
      const pastHero = currentScrollY > heroThreshold;
      setIsPastHero(pastHero);
      
      // Don't hide navbar if mobile menu is open
      if (isMobileMenuOpen) {
        return;
      }

      // Determine scroll direction (only after passing hero on homepage)
      if (currentScrollY > lastScrollY && currentScrollY > 80) {
        // Scrolling down & past navbar height
        setIsVisible(false);
      } else {
        // Scrolling up
        setIsVisible(true);
      }

      setLastScrollY(currentScrollY);
    };

    // Initial check
    handleScroll();

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY, isMobileMenuOpen, isOnHomePage]);

  const menuItems = [
    { label: "Discover Kalēa", path: `/${language}/discover-kalea` },
    { label: t('nav.technicalArea'), path: `/${language}/area-tecnica` },
    { label: t('nav.projects'), path: `/${language}/realizzazioni` },
    { label: "Visualizzatore", path: `/${language}/visualizzatore` },
    { label: t('nav.contacts'), path: `/${language}/contatti` },
  ];

  // Product menu: grouped by what Kalēa does (no Indoor/Outdoor split; each page states where it is used).
  const NL = {
    it: { prod: "Prodotti", serv: "Servizi", floors: "Pavimenti", walls: "Rivestimenti", out: "Esterni", acc: "Accessori", parquetSvc: "Servizi parquet", sopra: "SOPRAELEVATI", lam: "LAMINATI TECNICI", s1: "FORNITURA E POSA", s2: "RIGENERAZIONE PARQUET", s3: "LEVIGATURA E VERNICIATURA" },
    en: { prod: "Products", serv: "Services", floors: "Floors", walls: "Wall coverings", out: "Outdoor", acc: "Accessories", parquetSvc: "Parquet services", sopra: "RAISED FLOORS", lam: "TECHNICAL LAMINATES", s1: "SUPPLY AND INSTALLATION", s2: "PARQUET RESTORATION", s3: "SANDING AND LACQUERING" },
    de: { prod: "Produkte", serv: "Service", floors: "Böden", walls: "Verkleidungen", out: "Außen", acc: "Zubehör", parquetSvc: "Parkett-Service", sopra: "DOPPELBÖDEN", lam: "TECHNISCHES LAMINAT", s1: "LIEFERUNG UND VERLEGUNG", s2: "PARKETTSANIERUNG", s3: "SCHLEIFEN UND LACKIEREN" },
    fr: { prod: "Produits", serv: "Services", floors: "Sols", walls: "Bardages", out: "Extérieur", acc: "Accessoires", parquetSvc: "Services parquet", sopra: "PLANCHERS SURÉLEVÉS", lam: "STRATIFIÉS TECHNIQUES", s1: "FOURNITURE ET POSE", s2: "RÉNOVATION PARQUET", s3: "PONÇAGE ET VITRIFICATION" },
  } as const;
  const nl = NL[language as keyof typeof NL] ?? NL.it;
  const envPaths = [`/${language}/parquet`, `/${language}/servizi/fornitura-e-posa`];
  const productStructure: EnvironmentItem[] = [
    {
      label: nl.prod,
      categories: [
        { label: nl.floors, products: [
          { label: "PARQUET", path: `/${language}/parquet`, comingSoon: false },
          { label: nl.lam, path: `/${language}/indoor/laminati`, comingSoon: false },
          { label: nl.sopra, path: `/${language}/sopraelevati`, comingSoon: false },
        ] },
        { label: nl.walls, products: [
          { label: "CLADDING & CEILING", path: `/${language}/cladding`, comingSoon: false },
        ] },
        { label: nl.out, products: [
          { label: "DECKING EXTERNO", path: `/${language}/externo`, comingSoon: false },
          { label: "OUTDOOR SELECTION", path: `/${language}/externo`, comingSoon: false },
        ] },
        { label: nl.acc, products: [
          { label: "KALĒA ELEMENTS", path: `/${language}/kalea-elements`, comingSoon: false },
        ] },
      ],
    },
    {
      label: nl.serv,
      categories: [
        { label: nl.parquetSvc, products: [
          { label: nl.s1, path: `/${language}/servizi/fornitura-e-posa`, comingSoon: false },
          { label: nl.s2, path: `/${language}/servizi/rigenerazione-parquet`, comingSoon: false },
          { label: nl.s3, path: `/${language}/servizi/levigatura-verniciatura-oliatura`, comingSoon: false },
        ] },
      ],
    },
  ];

  // Check if current page is a product page
  const isProductPage = productStructure.some(env => 
    env.categories.some(cat => 
      cat.products.some(prod => prod.path === location.pathname)
    )
  );

  // Adaptive font size for DE/FR languages
  useEffect(() => {
    if (language === "de" || language === "fr") {
      document.body.classList.add("navbar-compact");
    } else {
      document.body.classList.remove("navbar-compact");
    }
    
    return () => {
      document.body.classList.remove("navbar-compact");
    };
  }, [language]);

  // Close mobile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        isMobileMenuOpen &&
        mobileMenuRef.current &&
        mobileMenuButtonRef.current &&
        !mobileMenuRef.current.contains(event.target as Node) &&
        !mobileMenuButtonRef.current.contains(event.target as Node)
      ) {
        setIsMobileMenuOpen(false);
        setMobileIndoorExpanded(false);
        setMobileOutdoorExpanded(false);
        setIsMobileProductsExpanded(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMobileMenuOpen]);

  // Pages that should always have dark navbar (no dark hero)
  const forceDarkNavbar = location.pathname.includes('/area-tecnica') || location.pathname.includes('/chi-siamo') || /^\/it\/blog/.test(location.pathname) || location.pathname === '/it/zone';
  
  // Homepage has dark hero background, so start with light navbar style (white text on transparent)
  const isHomePage = location.pathname === `/${language}` || location.pathname === `/${language}/`;
  
  // On homepage, detect when we're past the dark hero section (only 100vh now, no WindowHero animation)
  const [isPastDarkSections, setIsPastDarkSections] = useState(false);
  
  useEffect(() => {
    const handleDarkSectionDetection = () => {
      if (isHomePage) {
        // Dark sections on homepage: Hero (100vh) - switch to dark navbar after hero
        const darkSectionEnd = window.innerHeight * 0.8;
        setIsPastDarkSections(window.scrollY > darkSectionEnd);
      } else {
        setIsPastDarkSections(false);
      }
    };
    
    handleDarkSectionDetection();
    window.addEventListener("scroll", handleDarkSectionDetection, { passive: true });
    return () => window.removeEventListener("scroll", handleDarkSectionDetection);
  }, [isHomePage]);
  
  // Use scrolled style (light bg) if:
  // - Actually scrolled AND not on homepage OR
  // - On pages without dark hero OR
  // - On homepage AND past the dark sections
  const useDarkStyle = (isScrolled && !isHomePage) || forceDarkNavbar || (isHomePage && isPastDarkSections);

  // Dynamic color classes based on scroll state
  const textColor = useDarkStyle ? "text-[#3F3B33]" : "text-white";
  const textColorMuted = useDarkStyle ? "text-[#3F3B33]/70" : "text-white/90";
  const textColorActive = useDarkStyle ? "text-[#3F3B33]" : "text-white";
  const underlineColor = useDarkStyle ? "bg-[#3F3B33]" : "bg-white";
  const dividerColor = useDarkStyle ? "text-[#3F3B33]/30" : "text-white/30";

  const renderProductItem = (product: ProductItem, isDropdownItem: boolean, isMobileMenu: boolean = false) => {
    if (product.comingSoon) {
      if (isMobileMenu) {
        // Mobile/Tablet: Always show "Coming soon" text
        return (
          <div
            key={product.label}
            className="flex items-center justify-between px-4 py-2 text-sm cursor-not-allowed text-[#1a1a1a]/50"
          >
            <div className="flex items-center gap-2">
              <Clock size={12} />
              {product.label}
            </div>
            <span className="text-xs text-[#1a1a1a]/40 italic">Coming soon</span>
          </div>
        );
      }
      
      // Desktop: Show tooltip on hover
      return (
        <Tooltip key={product.label}>
          <TooltipTrigger asChild>
            <div
              className="flex items-center gap-2 px-4 py-2 text-sm cursor-not-allowed text-[#1a1a1a]/50 group/item"
            >
              <Clock size={12} />
              {product.label}
              <span className="text-xs text-[#1a1a1a]/40 italic opacity-0 group-hover/item:opacity-100 transition-opacity ml-auto">
                Coming soon
              </span>
            </div>
          </TooltipTrigger>
          <TooltipContent side="right" className="bg-foreground text-background text-xs px-3 py-1.5 rounded-lg">
            Coming soon
          </TooltipContent>
        </Tooltip>
      );
    }
    
    return (
      <Link
        key={product.path}
        to={product.path!}
        className={`block px-4 py-2 text-sm transition-all duration-200 ${
          location.pathname === product.path
            ? "text-[#1a1a1a] bg-[#EBE2D8]/50 font-medium"
            : "text-[#1a1a1a]/80 hover:text-[#1a1a1a] hover:bg-[#EBE2D8]/30"
        }`}
      >
        {product.label}
      </Link>
    );
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 px-4 md:px-8 lg:px-16 xl:px-32 transition-all duration-300 ${
        isVisible ? "translate-y-0 opacity-100" : "-translate-y-full opacity-0"
      }`}
    >
      <div 
        className={`max-w-[1280px] mx-auto rounded-b-[32px] transition-all duration-300 ${
          useDarkStyle 
            ? "bg-[rgba(255,255,255,0.94)] border-b border-x border-[#EBE2D8] shadow-[0_8px_32px_rgba(0,0,0,0.08)]" 
            : "bg-[rgba(255,255,255,0.08)] backdrop-blur-[18px] border-b border-x border-white/[0.08] shadow-[0_8px_32px_rgba(0,0,0,0.12)]"
        }`}
      >
        <div className="px-4 md:px-6 lg:px-8 xl:px-12">
          {/* Main flex container - no wrap */}
          <div className="flex items-center justify-between h-[80px] flex-nowrap">
            {/* Logo - Left - shrink-0 to prevent shrinking */}
            <Link
              to={`/${language}`}
              className="hover:opacity-80 transition-opacity duration-200 shrink-0"
            >
              <img 
                src={logo} 
                alt="Kalēa®" 
                className={`h-10 md:h-12 transition-all duration-300 ${
                  useDarkStyle ? "brightness-0" : "brightness-0 invert"
                }`} 
              />
            </Link>

            {/* Desktop Menu - Center */}
            <div className="hidden xl:flex items-center gap-5 2xl:gap-8 flex-nowrap shrink-0">
              <Link
                to={`/${language}`}
                className={`text-nav transition-all duration-200 relative whitespace-nowrap ${
                  location.pathname === `/${language}` || location.pathname === `/${language}/` 
                    ? textColorActive 
                    : `${textColorMuted} hover:${textColor}`
                }`}
              >
                {t('nav.home')}
                {(location.pathname === `/${language}` || location.pathname === `/${language}/`) && (
                  <div
                    className={`absolute -bottom-1 left-0 right-0 h-[1px] ${underlineColor} transition-colors duration-300`}
                  />
                )}
              </Link>

              {/* Products Mega Dropdown */}
              <div
                className="relative"
                onMouseEnter={() => setIsDropdownOpen(true)}
                onMouseLeave={() => {
                  setIsDropdownOpen(false);
                  setIsIndoorExpanded(false);
                  setIsOutdoorExpanded(false);
                }}
              >
                <button
                  className={`text-nav transition-all duration-200 flex items-center gap-1 whitespace-nowrap ${
                    isProductPage ? textColorActive : `${textColorMuted} hover:${textColor}`
                  }`}
                >
                  {t('nav.lines')}
                  <ChevronDown
                    size={16}
                    className={`transition-transform duration-200 ${isDropdownOpen ? "rotate-180" : ""}`}
                  />
                  {isProductPage && (
                    <div
                      className={`absolute -bottom-1 left-0 right-0 h-[1px] ${underlineColor} transition-colors duration-300`}
                    />
                  )}
                </button>

                <AnimatePresence>
                  {isDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className="absolute top-full left-1/2 -translate-x-1/2 mt-4 rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.12)] overflow-hidden z-50 bg-white border border-[#EBE2D8]"
                    >
                      <div className="flex min-w-[480px]">
                        {/* Left column - Indoor/Outdoor tabs */}
                        <div className="w-40 py-3 border-r border-[#EBE2D8]">
                          {productStructure.map((env, index) => (
                            <button
                              key={env.label}
                              onMouseEnter={() => {
                                if (index === 0) {
                                  setIsIndoorExpanded(true);
                                  setIsOutdoorExpanded(false);
                                } else {
                                  setIsOutdoorExpanded(true);
                                  setIsIndoorExpanded(false);
                                }
                              }}
                              onClick={() => {
                                const path = envPaths[index];
                                setIsDropdownOpen(false);
                                setIsIndoorExpanded(false);
                                setIsOutdoorExpanded(false);
                                window.location.href = path;
                              }}
                              className={`w-full flex items-center justify-between px-4 py-3 text-sm font-medium transition-all duration-200 ${
                                (index === 0 ? isIndoorExpanded : isOutdoorExpanded)
                                  ? "text-[#1a1a1a] bg-[#EBE2D8]/50"
                                  : "text-[#1a1a1a]/80 hover:text-[#1a1a1a] hover:bg-[#EBE2D8]/30"
                              }`}
                            >
                              {env.label}
                              <ChevronRight size={14} />
                            </button>
                          ))}
                        </div>

                        {/* Right column - Categories and products */}
                        <div className="w-[340px] py-3">
                          <AnimatePresence mode="wait">
                            {(isIndoorExpanded || isOutdoorExpanded) && (
                              <motion.div
                                key={isIndoorExpanded ? 'indoor' : 'outdoor'}
                                initial={{ opacity: 0, x: 10 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -10 }}
                                transition={{ duration: 0.15 }}
                              >
                                {productStructure[isIndoorExpanded ? 0 : 1].categories.map((category, catIndex) => (
                                  <div key={category.label} className={`${catIndex > 0 ? 'mt-3 pt-3 border-t border-[#EBE2D8]' : ''}`}>
                                    <div className="px-4 py-1 text-xs font-semibold uppercase tracking-wider text-[#1a1a1a]/60">
                                      {category.label}
                                    </div>
                                    {category.products.map(product => renderProductItem(product, true))}
                                  </div>
                                ))}
                              </motion.div>
                            )}
                            {!isIndoorExpanded && !isOutdoorExpanded && (
                              <div className="px-4 py-8 text-center text-sm text-[#1a1a1a]/60">
                                {t('nav.hoverToExplore')}
                              </div>
                            )}
                          </AnimatePresence>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {menuItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`text-nav transition-all duration-200 relative whitespace-nowrap ${
                    location.pathname === item.path 
                      ? textColorActive 
                      : `${textColorMuted} hover:${textColor}`
                  }`}
                >
                  {item.label}
                  {location.pathname === item.path && (
                    <div
                      className={`absolute -bottom-1 left-0 right-0 h-[1px] ${underlineColor} transition-colors duration-300`}
                    />
                  )}
                </Link>
              ))}
            </div>

            {/* Language Selector + CTA Button - Right */}
            <div className="hidden xl:flex items-center gap-4 shrink-0">
              {/* Language Selector */}
              <div className="flex items-center gap-1.5 text-nav whitespace-nowrap">
                {languages.map((lang, index) => (
                  <React.Fragment key={lang}>
                    <button
                      onClick={() => handleLanguageChange(lang)}
                      className={`transition-all duration-200 ${
                        language === lang 
                          ? `${textColorActive} font-semibold` 
                          : `${useDarkStyle ? "text-[#3F3B33]/60 hover:text-[#3F3B33]" : "text-white/70 hover:text-white"}`
                      }`}
                    >
                      {lang.toUpperCase()}
                    </button>
                    {index < languages.length - 1 && (
                      <span className={dividerColor}>|</span>
                    )}
                  </React.Fragment>
                ))}
              </div>

              {/* CTA Button */}
              <Link
                to={`/${language}/diventa-partner`}
                className={`inline-flex items-center justify-center px-5 py-2.5 rounded-xl text-button transition-all duration-150 whitespace-nowrap ${
                  useDarkStyle 
                    ? "bg-white text-[#3F3B33] border border-[#E0D7CB] hover:bg-[#EBE2D8]" 
                    : "bg-white text-[#111] hover:bg-[#F3F3F3] hover:shadow-[0_4px_16px_rgba(0,0,0,0.12)]"
                }`}
              >
                {t('nav.requestQuote')}
              </Link>
            </div>

            {/* Mobile Menu Button - shown on < xl */}
            <button
              ref={mobileMenuButtonRef}
              className={`xl:hidden p-2 transition-colors shrink-0 ${
                useDarkStyle ? "text-[#3F3B33] hover:text-[#3F3B33]/70" : "text-white hover:text-white/70"
              }`}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            ref={mobileMenuRef}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="xl:hidden mt-4 mx-4 md:mx-6 rounded-3xl shadow-[0_8px_32px_rgba(0,0,0,0.12)] max-h-[70vh] overflow-y-auto bg-white border border-[#EBE2D8]"
          >
            <div className="px-6 py-6 space-y-2">
              <Link
                to={`/${language}`}
                className={`block text-base font-medium transition-colors py-2 ${
                  location.pathname === `/${language}` || location.pathname === `/${language}/` 
                    ? "text-[#3F3B33]" 
                    : "text-[#3F3B33]/70 hover:text-[#3F3B33]"
                }`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {t('nav.home')}
              </Link>

              {/* Mobile Products Expandable */}
              <div>
                <button
                  onClick={() => setIsMobileProductsExpanded(!isMobileProductsExpanded)}
                  className={`flex items-center justify-between w-full text-base font-medium transition-colors py-2 ${
                    isProductPage ? "text-[#3F3B33]" : "text-[#3F3B33]/70 hover:text-[#3F3B33]"
                  }`}
                >
                  {t('nav.lines')}
                  <ChevronDown
                    size={16}
                    className={`transition-transform duration-200 ${isMobileProductsExpanded ? "rotate-180" : ""}`}
                  />
                </button>

                <AnimatePresence>
                  {isMobileProductsExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="pl-3 space-y-1 mt-2"
                    >
                      {/* Indoor Section */}
                      <div>
                        <button
                          onClick={() => {
                            if (mobileIndoorExpanded) {
                              setIsMobileMenuOpen(false);
                              setIsMobileProductsExpanded(false);
                              setMobileIndoorExpanded(false);
                              window.location.href = envPaths[0];
                            } else {
                              setMobileIndoorExpanded(!mobileIndoorExpanded);
                            }
                          }}
                          className="flex items-center justify-between w-full text-sm font-medium py-2 text-[#3F3B33]"
                        >
                          {nl.prod}
                          <ChevronDown
                            size={14}
                            className={`transition-transform duration-200 ${mobileIndoorExpanded ? "rotate-180" : ""}`}
                          />
                        </button>
                        
                        <AnimatePresence>
                          {mobileIndoorExpanded && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.15 }}
                              className="pl-3 space-y-2"
                            >
                              {productStructure[0].categories.map((category) => (
                                <div key={category.label}>
                                  <div className="text-xs font-semibold uppercase tracking-wider py-1 text-[#3F3B33]/50">
                                    {category.label}
                                  </div>
                                  {category.products.map((product) => (
                                    product.comingSoon ? (
                                      <div
                                        key={product.label}
                                        className="flex items-center justify-between py-1.5 text-sm cursor-not-allowed opacity-50 text-[#3F3B33]/60"
                                      >
                                        <div className="flex items-center gap-2">
                                          <Clock size={10} />
                                          {product.label}
                                        </div>
                                        <span className="text-xs italic">Coming soon</span>
                                      </div>
                                    ) : (
                                      <Link
                                        key={product.path}
                                        to={product.path!}
                                        className={`block py-1.5 text-sm transition-colors ${
                                          location.pathname === product.path 
                                            ? "text-[#3F3B33]" 
                                            : "text-[#3F3B33]/60 hover:text-[#3F3B33]"
                                        }`}
                                        onClick={() => {
                                          setIsMobileMenuOpen(false);
                                          setIsMobileProductsExpanded(false);
                                          setMobileIndoorExpanded(false);
                                        }}
                                      >
                                        {product.label}
                                      </Link>
                                    )
                                  ))}
                                </div>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      {/* Outdoor Section */}
                      <div>
                        <button
                          onClick={() => {
                            if (mobileOutdoorExpanded) {
                              setIsMobileMenuOpen(false);
                              setIsMobileProductsExpanded(false);
                              setMobileOutdoorExpanded(false);
                              window.location.href = envPaths[1];
                            } else {
                              setMobileOutdoorExpanded(!mobileOutdoorExpanded);
                            }
                          }}
                          className="flex items-center justify-between w-full text-sm font-medium py-2 text-[#3F3B33]"
                        >
                          {nl.serv}
                          <ChevronDown
                            size={14}
                            className={`transition-transform duration-200 ${mobileOutdoorExpanded ? "rotate-180" : ""}`}
                          />
                        </button>
                        
                        <AnimatePresence>
                          {mobileOutdoorExpanded && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.15 }}
                              className="pl-3 space-y-2"
                            >
                              {productStructure[1].categories.map((category) => (
                                <div key={category.label}>
                                  <div className="text-xs font-semibold uppercase tracking-wider py-1 text-[#3F3B33]/50">
                                    {category.label}
                                  </div>
                                  {category.products.map((product) => (
                                    product.comingSoon ? (
                                      <div
                                        key={product.label}
                                        className="flex items-center justify-between py-1.5 text-sm cursor-not-allowed opacity-50 text-[#3F3B33]/60"
                                      >
                                        <div className="flex items-center gap-2">
                                          <Clock size={10} />
                                          {product.label}
                                        </div>
                                        <span className="text-xs italic">Coming soon</span>
                                      </div>
                                    ) : (
                                      <Link
                                        key={product.path}
                                        to={product.path!}
                                        className={`block py-1.5 text-sm transition-colors ${
                                          location.pathname === product.path 
                                            ? "text-[#3F3B33]" 
                                            : "text-[#3F3B33]/60 hover:text-[#3F3B33]"
                                        }`}
                                        onClick={() => {
                                          setIsMobileMenuOpen(false);
                                          setIsMobileProductsExpanded(false);
                                          setMobileOutdoorExpanded(false);
                                        }}
                                      >
                                        {product.label}
                                      </Link>
                                    )
                                  ))}
                                </div>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {menuItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`block text-base font-medium transition-colors py-2 ${
                    location.pathname === item.path 
                      ? "text-[#3F3B33]" 
                      : "text-[#3F3B33]/70 hover:text-[#3F3B33]"
                  }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
              
              {/* Mobile Language Selector */}
              <div className="flex items-center justify-center gap-2 py-4 border-t mt-4 border-[#EBE2D8]">
                {languages.map((lang) => (
                  <button
                    key={lang}
                    onClick={() => {
                      handleLanguageChange(lang);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`px-3 py-1 rounded-lg transition-all text-xs ${
                      language === lang 
                        ? "bg-[#3F3B33] text-white font-semibold" 
                        : "text-[#3F3B33]/70 hover:text-[#3F3B33] hover:bg-[#EBE2D8]"
                    }`}
                  >
                    {lang.toUpperCase()}
                  </button>
                ))}
              </div>

              {/* Mobile Social Icons */}
              <div className="flex items-center justify-center gap-5 py-4 border-t border-[#EBE2D8]">
                <a
                  href="https://www.instagram.com/kalea.group/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#3F3B33]/70 hover:text-[#3F3B33] transition-all duration-200 hover:scale-110"
                  aria-label="Instagram"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <Instagram size={22} strokeWidth={1.5} />
                </a>
                <a
                  href="https://www.facebook.com/people/Kalea/61585013655612/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#3F3B33]/70 hover:text-[#3F3B33] transition-all duration-200 hover:scale-110"
                  aria-label="Facebook"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <Facebook size={22} strokeWidth={1.5} />
                </a>
                <a
                  href="https://it.pinterest.com/Kalea_Group/_created/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#3F3B33]/70 hover:text-[#3F3B33] transition-all duration-200 hover:scale-110"
                  aria-label="Pinterest"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <PinterestIcon className="w-[22px] h-[22px]" />
                </a>
                <a
                  href="https://www.linkedin.com/in/kalea-group-4bb7583b6/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#3F3B33]/70 hover:text-[#3F3B33] transition-all duration-200 hover:scale-110"
                  aria-label="LinkedIn"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <Linkedin size={22} strokeWidth={1.5} />
                </a>
                <a
                  href="#tiktok-url-needed"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#3F3B33]/70 hover:text-[#3F3B33] transition-all duration-200 hover:scale-110"
                  aria-label="TikTok"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <TikTokIcon className="w-[22px] h-[22px]" />
                </a>
              </div>

              <Link
                to={`/${language}/diventa-partner`}
                onClick={() => setIsMobileMenuOpen(false)}
                className="block w-full text-center px-6 py-2 rounded-xl text-sm transition-all duration-150 bg-[#3F3B33] text-white hover:bg-[#3F3B33]/90"
              >
                {t('nav.requestQuote')}
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
