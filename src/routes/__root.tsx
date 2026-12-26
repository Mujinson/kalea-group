import { useEffect } from "react";
import { QueryClientProvider, type QueryClient } from "@tanstack/react-query";
import {
  createRootRouteWithContext,
  HeadContent,
  Link,
  Outlet,
  Scripts,
  useRouter,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { MotionConfig } from "framer-motion";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { I18nProvider } from "@/i18n/context";
import ScrollToTop from "@/components/ScrollToTop";
import { AnalyticsRouteTracker, CrmHostGate } from "@/components/RouteHelpers";
import NotFound from "@/pages/NotFound";
import { reportLovableError } from "@/lib/lovable-error-reporting";
import appCss from "../styles.css?url";

const SITE_TITLE = "Kalēa – Surface Systems® | Fornitura e Posa Pavimentazioni";
const SITE_DESCRIPTION = "Kalēa – Surface Systems®: servizio chiavi in mano di fornitura e posa di pavimentazioni parquet, MgO, SPC, laminati e rivestimenti. Soluzioni complete per interni ed esterni, progettate e realizzate in Italia.";
const OG_IMAGE = "https://www.kalea.space/og-image.jpg";

// Google Consent Mode v2 — default denied, updated by the CookieConsent UI.
// MUST run before any gtag.js / GTM / Ads / Analytics tag.
const CONSENT_SCRIPT = "(function () {\n        window.dataLayer = window.dataLayer || [];\n        function gtag(){ dataLayer.push(arguments); }\n        window.gtag = gtag;\n\n        // Read any previously saved consent so returning visitors keep their choice.\n        var saved = null;\n        try { saved = JSON.parse(localStorage.getItem('cookie-consent') || 'null'); } catch (e) {}\n\n        var analytics    = saved && saved.analytics    ? 'granted' : 'denied';\n        var marketing    = saved && saved.marketing    ? 'granted' : 'denied';\n        var preferences  = saved && saved.preferences  ? 'granted' : 'denied';\n\n        gtag('consent', 'default', {\n          ad_storage:              marketing,\n          ad_user_data:            marketing,\n          ad_personalization:      marketing,\n          analytics_storage:       analytics,\n          functionality_storage:   preferences,\n          personalization_storage: preferences,\n          security_storage:        'granted',\n          wait_for_update:         500\n        });\n\n        // URL redaction on until Ads consent is granted (privacy-safe pings).\n        gtag('set', 'ads_data_redaction', marketing === 'granted' ? false : true);\n        gtag('set', 'url_passthrough', true);\n      })();";
const GTAG_CONFIG_SCRIPT = "gtag('js', new Date());\n      gtag('config', 'G-MBM532HJK6', { send_page_view: false });";
const META_PIXEL_SCRIPT = "!function(f,b,e,v,n,t,s)\n      {if(f.fbq)return;n=f.fbq=function(){n.callMethod?\n      n.callMethod.apply(n,arguments):n.queue.push(arguments)};\n      if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';\n      n.queue=[];t=b.createElement(e);t.async=!0;\n      t.src=v;s=b.getElementsByTagName(e)[0];\n      s.parentNode.insertBefore(t,s)}(window, document,'script',\n      'https://connect.facebook.net/en_US/fbevents.js');\n      fbq('init', '1896704511005791');\n      fbq('track', 'PageView');";
const ORGANIZATION_JSON_LD = "{\"@context\": \"https://schema.org\", \"@type\": \"Organization\", \"name\": \"Kalēa – Surface Systems®\", \"alternateName\": [\"Kalēa\", \"Kalea Group Srl\", \"Kalēa Surface Systems\"], \"legalName\": \"Kalea Group Srl\", \"slogan\": \"Kalēa – Surface Systems®\", \"url\": \"https://www.kalea.space\", \"logo\": \"https://www.kalea.space/favicon-k-512.png\", \"sameAs\": []}";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: ({ matches }) => {
    // Area riservata (accesso, CRM, aree operaio/ibrido/commerciale): icona e nome da app sul telefono.
    const pathname = matches[matches.length - 1]?.pathname ?? "/";
    const teamArea = /^\/(app|admin)(\/|$)/.test(pathname);
    return {
    meta: [
      { charSet: "utf-8" },
      { name: "google", content: "notranslate" },
      { name: "viewport", content: "width=device-width, initial-scale=1.0" },
      { title: SITE_TITLE },
      { name: "description", content: SITE_DESCRIPTION },
      { name: "keywords", content: "fornitura e posa pavimenti, pavimentazioni chiavi in mano, posa parquet, pavimenti MgO, pavimenti SPC, pavimenti laminati, rivestimenti interni, rivestimenti esterni, pavimenti di design, pavimenti luxury, pavimenti Made in Italy, pavimenti per ristrutturazione, pavimenti ecologici, pavimenti sostenibili" },
      { name: "author", content: "Kalēa" },
      { name: "p:domain_verify", content: "0992d0d1649a9f63155f5f51cb3c6455" },
      { name: "google-site-verification", content: "JqaFL6z_8lS-or3LYONKzAWOJP2gHck0poANgZx3n-4" },
      { property: "og:type", content: "website" },
      { property: "og:image", content: OG_IMAGE },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@Kalea" },
      { name: "twitter:image", content: OG_IMAGE },
      { property: "og:title", content: SITE_TITLE },
      { name: "twitter:title", content: SITE_TITLE },
      { property: "og:description", content: SITE_DESCRIPTION },
      { name: "twitter:description", content: SITE_DESCRIPTION },
      ...(teamArea
        ? [
            { name: "theme-color", content: "#f7f9fc" },
            { name: "mobile-web-app-capable", content: "yes" },
            { name: "apple-mobile-web-app-capable", content: "yes" },
            { name: "apple-mobile-web-app-title", content: "Kalēa" },
            { name: "apple-mobile-web-app-status-bar-style", content: "default" },
          ]
        : []),
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", type: "image/x-icon", href: "/favicon.ico" },
      { rel: "icon", type: "image/png", sizes: "48x48", href: "/favicon-48x48.png" },
      { rel: "icon", type: "image/png", sizes: "96x96", href: "/favicon-96x96.png" },
      { rel: "icon", type: "image/png", sizes: "192x192", href: "/favicon-k-192.png" },
      { rel: "apple-touch-icon", sizes: "180x180", href: teamArea ? "/app-icon-180.png" : "/favicon-k.png" },
      { rel: "manifest", href: teamArea ? "/app.webmanifest" : "/site.webmanifest" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "preconnect", href: "https://use.typekit.net", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&display=swap",
      },
      { rel: "stylesheet", href: "https://use.typekit.net/fwr1rbh.css" },
    ],
    scripts: [
      { children: CONSENT_SCRIPT },
      { src: "https://www.googletagmanager.com/gtag/js?id=G-MBM532HJK6", defer: true },
      { children: GTAG_CONFIG_SCRIPT },
      { children: META_PIXEL_SCRIPT },
      { type: "application/ld+json", children: ORGANIZATION_JSON_LD },
    ],
    };
  },
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFound,
  errorComponent: RootError,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it" translate="no" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            src="https://www.facebook.com/tr?id=1896704511005791&ev=PageView&noscript=1"
            alt=""
          />
        </noscript>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <MotionConfig reducedMotion="never">
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <I18nProvider>
            <ScrollToTop />
            <AnalyticsRouteTracker />
            <CrmHostGate />
            <Outlet />
          </I18nProvider>
        </TooltipProvider>
      </QueryClientProvider>
    </MotionConfig>
  );
}

function RootError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  useEffect(() => {
    console.error(error);
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6 text-foreground">
      <div className="max-w-md space-y-6 text-center">
        <h1 className="text-3xl font-semibold">This page didn't load</h1>
        <p className="text-muted-foreground">Something went wrong on our side. Please try again.</p>
        <div className="flex justify-center gap-3">
          <button
            type="button"
            className="rounded-md bg-primary px-5 py-2.5 text-primary-foreground"
            onClick={() => {
              router.invalidate();
              reset();
            }}
          >
            Try again
          </button>
          <Link to="/" className="rounded-md border border-border px-5 py-2.5">
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}
