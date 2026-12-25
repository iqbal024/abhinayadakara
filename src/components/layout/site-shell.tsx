import { CtaSection } from "@/components/sections/cta-section";
import { Footer } from "./footer";
import { Navbar } from "./navbar";
import { ScrollToTop } from "./scroll-to-top";
import { TopBar } from "./top-bar";

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="contents print:hidden">
        <TopBar />
        <Navbar />
      </div>
      <main>{children}</main>
      <div className="contents print:hidden">
        <CtaSection />
        <Footer />
        <ScrollToTop />
      </div>
    </>
  );
}
