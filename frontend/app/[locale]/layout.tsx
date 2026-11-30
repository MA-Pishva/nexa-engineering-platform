import type { Metadata } from "next";
import { Roboto, Vazirmatn } from "next/font/google";
import "@/app/globals.css";

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/footer/Footer";
import QueryProvider from "@/app/provider/query-provider";

import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";

const roboto = Roboto({
  subsets: ["latin"],               
  weight: ["400", "500", "700"],    
  style: ["normal", "italic"],      
  variable: "--font-roboto"
});

const vazir = Vazirmatn({
  subsets: ["arabic", "latin"],     
  variable: "--font-vazirmatn"
});

export const metadata: Metadata = {
  title: "Nexa Engineering",
  description: "Engineering services",
};
export const viewport = { width: "device-width", initialScale: 1 };

export default async function LocaleLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <html
      lang={locale}
      dir={locale === "fa" ? "rtl" : "ltr"}
      className={`${roboto.variable} ${vazir.variable}`}   
    >
      <head>
        <link
          href="https://cdn.jsdelivr.net/npm/remixicon@4.2.0/fonts/remixicon.css"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased overflow-x-hidden">
        <QueryProvider>
          <NextIntlClientProvider locale={locale} messages={messages}>
            <Header />
            <main>{children}</main>
            <Footer />
          </NextIntlClientProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
