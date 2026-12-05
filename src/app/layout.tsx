import type { Metadata } from "next";
import { Space_Grotesk, JetBrains_Mono } from "next/font/google";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Effects from "@/components/Effects";
import SchemaData from "@/components/SchemaData";
import PublicChrome from "@/components/PublicChrome";
import ChatWidget from "@/components/ChatWidget";
import SiteTracking from "@/components/SiteTracking";
import StickyMobileCTA from "@/components/StickyMobileCTA";
import Script from "next/script";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jetBrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://neoklyn.com"),
  title: {
    default: "AI-Accelerated Web & App Development Studio — NeoKlyn",
    template: "%s | NeoKlyn",
  },
  description:
    "AI-accelerated web apps, mobile apps, ecommerce & AI agents, reviewed line-by-line by a senior engineer. 40-60% below agency pricing. Krishnagiri, worldwide.",
  alternates: {
    canonical: "https://neoklyn.com",
  },
  openGraph: {
    title: "AI-Accelerated Web & App Development Studio — NeoKlyn",
    description:
      "AI-accelerated web apps, mobile apps, ecommerce and AI agents, built fast and reviewed line-by-line by a senior engineer. 40-60% below agency pricing.",
    url: "https://neoklyn.com",
    siteName: "NeoKlyn",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "NeoKlyn - AI-Accelerated Development Studio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@neoklyn",
    creator: "@neoklyn",
    title: "AI-Accelerated Web & App Development Studio — NeoKlyn",
    description:
      "AI-accelerated web apps, mobile apps, ecommerce and AI agents, built fast and reviewed line-by-line by a senior engineer.",
    images: ["/opengraph-image"],
  },
  // Replace with your actual code from Google Search Console > Settings > Ownership verification > HTML tag method
  verification: {
    google: "eae07f2fdc2af551",
    other: {
      "msvalidate.01": "F4C64E2701668A1315B564F7902724B9",
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
<html lang="en" data-scroll-behavior="smooth">
      <body className={`${spaceGrotesk.variable} ${jetBrainsMono.variable} antialiased`}>
        {/* Analytics: the Google tag below sends everything to GA4. A Google Tag Manager container
            (GTM-K4425M6M) used to be loaded here but it has no tags, so it only added ~330 KB per visit
            and a "tag stopped sending data" warning. Re-add the GTM snippet only if tags are put in it. */}

        {/* Google Tag (gtag.js) and Microsoft Clarity. Loaded on neoklyn.com only, never on /admin, and
            not in a browser that has opened /admin (the owner's), so reports show real visitors.
            Visit any page with ?nk_internal=off to count that browser again. */}
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            var nkTrack = location.hostname === 'neoklyn.com' || location.hostname === 'www.neoklyn.com';
            try {
              if (/[?&]nk_internal=off/.test(location.search)) localStorage.removeItem('nk_internal');
              if (location.pathname.indexOf('/admin') === 0) localStorage.setItem('nk_internal', '1');
              if (localStorage.getItem('nk_internal') === '1') nkTrack = false;
            } catch (e) {}
            if (location.pathname.indexOf('/admin') === 0) nkTrack = false;
            if (nkTrack) {
              window.dataLayer = window.dataLayer || [];
              window.gtag = function(){window.dataLayer.push(arguments);};
              window.gtag('js', new Date());
              window.gtag('config', 'G-C9FYRR791J');
              var g = document.createElement('script');
              g.async = true;
              g.src = 'https://www.googletagmanager.com/gtag/js?id=G-C9FYRR791J';
              document.head.appendChild(g);
            }
          `}
        </Script>

        <Script id="microsoft-clarity" strategy="afterInteractive">
          {`
            var nkClarity = location.hostname === 'neoklyn.com' || location.hostname === 'www.neoklyn.com';
            try { if (localStorage.getItem('nk_internal') === '1') nkClarity = false; } catch (e) {}
            if (location.pathname.indexOf('/admin') === 0) nkClarity = false;
            if (nkClarity) {
              (function(c,l,a,r,i,t,y){
                  c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                  t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i+"?ref=bwt";
                  y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
              })(window, document, "clarity", "script", "xht2x5b9vr");
            }
          `}
        </Script>

        {/* External Chat Widget Placeholder (Intercom, Crisp, Zendesk, etc.) */}
        {/* TODO: Uncomment and replace with your chat widget script */}
        {/* <Script strategy="lazyOnload">
          {`
            (function(){ var w=window; var ic=w.Intercom; if(typeof ic==="function"){ ic('reattach_activator'); ic('update',w.intercomSettings); } else{ var d=document; var i=function(){ i.c(arguments); }; i.q=[]; i.c=function(args){ i.q.push(args); }; w.Intercom=i; var l=function(){ var s=d.createElement('script'); s.type='text/javascript'; s.async=true; s.src='https://widget.intercom.io/widget/YOUR_APP_ID'; var x=d.getElementsByTagName('script')[0]; x.parentNode.insertBefore(s,x); }; if(w.attachEvent){ w.attachEvent('onload',l); } else{ w.addEventListener('load',l,false); } } })();
          `}
        </Script> */}

        <SchemaData />
        <SiteTracking />
        <PublicChrome>
          <Effects />
          <Navbar />
        </PublicChrome>
        {children}
        <PublicChrome>
          <Footer />
          <StickyMobileCTA />
          <ChatWidget />
        </PublicChrome>
      </body>
    </html>
  );
}
