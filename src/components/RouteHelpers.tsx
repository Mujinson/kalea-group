import { useEffect } from "react";
import { Navigate, useLocation } from "@/lib/router-compat";
import { isCrmHost } from "@/lib/host";
import { initAnalytics, trackPageView, trackSiteVisit } from "@/lib/analytics";

// Moved here from the former src/App.tsx so route files and the root layout can share them.

// GA4 page_view on every navigation. Init runs once.
export const AnalyticsRouteTracker = () => {
  const location = useLocation();
  useEffect(() => { initAnalytics(); }, []);
  useEffect(() => {
    trackPageView(location.pathname + location.search);
    trackSiteVisit(location.pathname);
  }, [location.pathname, location.search]);
  return null;
};

// Component to handle SEO meta tags
export const SEOHandler = () => {
  useEffect(() => {
    // Add hreflang tags
    const languages = ['it', 'en', 'de', 'fr'];
    const currentPath = window.location.pathname.replace(/^\/(it|en|de|fr)/, '');
    const baseUrl = window.location.origin;

    // Remove existing hreflang tags
    document.querySelectorAll('link[hreflang]').forEach(el => el.remove());

    // Add hreflang tags for each language
    languages.forEach(lang => {
      const link = document.createElement('link');
      link.rel = 'alternate';
      link.hreflang = lang;
      link.href = `${baseUrl}/${lang}${currentPath}`;
      document.head.appendChild(link);
    });

    // Add x-default hreflang
    const xDefault = document.createElement('link');
    xDefault.rel = 'alternate';
    xDefault.hreflang = 'x-default';
    xDefault.href = `${baseUrl}/en${currentPath}`;
    document.head.appendChild(xDefault);
  }, []);

  return null;
};

// On crm.kalea.space: force every non-admin path into /admin
// and inject a noindex meta tag so the CRM isn't crawled.
export const CrmHostGate = () => {
  const location = useLocation();

  useEffect(() => {
    if (!isCrmHost()) return;
    let tag = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    if (!tag) {
      tag = document.createElement("meta");
      tag.name = "robots";
      document.head.appendChild(tag);
    }
    tag.content = "noindex,nofollow";
  }, []);

  if (!isCrmHost()) return null;

  const previewCrmPrefix = "/crm.kalea.space";
  const isPreviewCrmPath =
    location.pathname === previewCrmPrefix ||
    location.pathname.startsWith(`${previewCrmPrefix}/`);
  const p = isPreviewCrmPath
    ? location.pathname.slice(previewCrmPrefix.length) || "/"
    : location.pathname;
  const allowed =
    p === "/admin" ||
    p.startsWith("/admin/") ||
    p === "/app" ||
    p.startsWith("/app/") ||
    p === "/cantieri-app" ||
    p.startsWith("/cantieri-app/") ||
    p.startsWith("/.lovable/");

  if (allowed) return null;

  // Root → admin overview
  if (p === "/" || p === "") {
    return <Navigate to="/admin" replace />;
  }

  // Block public-site language prefixes on the CRM host
  if (/^\/(it|en|de|fr)(\/|$)/.test(p)) {
    return <Navigate to="/admin" replace />;
  }

  // Clean URL rewrite: crm.kalea.space/leads → /admin/leads
  return <Navigate to={`/admin${p}${location.search}${location.hash}`} replace />;
};
