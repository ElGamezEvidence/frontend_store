import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { Fraunces, Manrope } from "next/font/google";
import { routing } from "@/i18n/routing";
import { storeApi } from "@/lib/store-api";
import Script from "next/script";
import { StoreHeader } from "@/components/store/header";
import { StoreFooter } from "@/components/store/footer";
import { MetaPixelProvider } from "@/components/store/meta-pixel-provider";
import { META_PIXEL_ID } from "@/lib/meta-pixel";

export const dynamic = "force-dynamic";

const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
});

const body = Manrope({
  subsets: ["latin"],
  variable: "--font-body",
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!routing.locales.includes(locale as "fr" | "ar" | "en")) notFound();

  setRequestLocale(locale);
  const messages = await getMessages();
  let storeName = "Soukly";
  try {
    const settings = await storeApi.getSettings();
    storeName = String(settings.storeName || storeName);
  } catch {
    /* backend may be offline — keep fallback brand */
  }
  const dir = locale === "ar" ? "rtl" : "ltr";

  return (
    <div
      lang={locale}
      dir={dir}
      className={`${display.variable} ${body.variable} min-h-screen overflow-x-hidden store-gradient`}
    >
      <NextIntlClientProvider messages={messages}>
        <Script id="meta-pixel-base" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
            n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init','${META_PIXEL_ID}');
            fbq('track','PageView');
            window.__SOUKLY_META_PIXEL_INIT__=true;
            window.__SOUKLY_META_BOOTSTRAP_PAGEVIEW__=true;
          `}
        </Script>
        <MetaPixelProvider />
        <StoreHeader storeName={storeName} />
        <main className="mx-auto min-h-[70vh] max-w-7xl px-4 py-0 md:px-6 md:py-0">
          <div className="py-6 md:py-10">{children}</div>
        </main>
        <StoreFooter storeName={storeName} />
      </NextIntlClientProvider>
    </div>
  );
}
