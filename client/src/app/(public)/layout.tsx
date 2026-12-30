import { Suspense } from "react";
import { CompareProvider } from "@/context/CompareContext";
import { CompareFloatingBar } from "@/components/properties/CompareFloatingBar";
import { Header, HeaderFallback } from "@/components/layout/Header";
import { Footer, FooterFallback } from "@/components/layout/Footer";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CompareProvider>
      <Suspense fallback={<HeaderFallback />}>
        <Header />
      </Suspense>
      <main className="flex-1">{children}</main>
      <Suspense fallback={<FooterFallback />}>
        <Footer />
      </Suspense>
      <Suspense fallback={null}>
        <CompareFloatingBar />
      </Suspense>
    </CompareProvider>
  );
}
