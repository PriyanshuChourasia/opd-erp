import { useEffect, type ReactNode } from "react";
import { useRouterState } from "@tanstack/react-router";

import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

const META: Record<string, { title: string; description: string }> = {
  "/": {
    title: "Sonoscan Hospital (SHPL), Malda — Your Health, Our Mission",
    description:
      "Diagnostic, outdoor and hospital services across Kolkata, Malda, Balurghat and Gangarampur since 1990. Quality healthcare at an affordable cost.",
  },
  "/about": {
    title: "About Sonoscan Hospital | Since 1990",
    description:
      "The story of Sonoscan: from a diagnostic centre in Malda in 1990 to a multispecialty hospital and network across West Bengal.",
  },
  "/specialities": {
    title: "Specialities | Sonoscan Hospital",
    description:
      "General medicine, critical care, orthopaedics, ENT, neurosurgery and dialysis, supported by a wider consultant panel.",
  },
  "/doctors": {
    title: "Our Doctors | Sonoscan Hospital",
    description:
      "Meet the published Sonoscan consultant panel across medicine, surgery, neurosurgery, orthopaedics, paediatrics, chest medicine, ENT, dental and vascular care.",
  },
  "/tests": {
    title: "Diagnostic Tests | Sonoscan",
    description:
      "Search the Sonoscan diagnostic test catalogue. Catalogue pricing and turnaround in this build are sample data.",
  },
  "/packages": {
    title: "Health Packages | Sonoscan",
    description:
      "Curated health packages that group the panels most often reviewed together. Package data in this build is sample data.",
  },
  "/health-conditions": {
    title: "Health Conditions | Sonoscan",
    description:
      "Start with a health concern and explore the related sample tests and packages. General information, not a diagnosis.",
  },
  "/centres": {
    title: "Our Network | Sonoscan Hospital",
    description:
      "Sonoscan serves patients across Kolkata, Malda, Balurghat and Gangarampur, with a sample centre locator.",
  },
  "/home-collection": {
    title: "Home Collection | Sonoscan",
    description:
      "Request a home sample collection visit. This prototype demonstrates the flow with sample data.",
  },
  "/upload-prescription": {
    title: "Upload Prescription | Sonoscan",
    description:
      "Share a prescription and map the tests. This prototype keeps files in the browser and uploads nothing.",
  },
  "/reports": {
    title: "Access Reports | Sonoscan",
    description:
      "Open a structured sample report. The prototype is not connected to a real report store.",
  },
  "/contact": {
    title: "Contact | Sonoscan Hospital (SHPL), Malda",
    description:
      "Call Sonoscan Hospital on 9775992733 / 9775992744, email info@sonoscanhospital.com, or visit BG Road, Mokdumpur, Malda.",
  },
  "/privacy": {
    title: "Privacy Policy | Sonoscan",
    description: "Privacy information for the Sonoscan website prototype.",
  },
  "/terms": {
    title: "Terms & Conditions | Sonoscan",
    description: "Terms and conditions for the Sonoscan website prototype.",
  },
};

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  useEffect(() => {
    const detail = pathname.startsWith("/tests/")
      ? {
          title: "Diagnostic Test | Sonoscan",
          description:
            "A diagnostic test in the Sonoscan sample catalogue. Pricing, preparation and turnaround in this build are sample data.",
        }
      : pathname.startsWith("/packages/")
        ? {
            title: "Health Package | Sonoscan",
            description:
              "A health package in the Sonoscan sample catalogue. Package contents and pricing in this build are sample data.",
          }
        : pathname.startsWith("/health-conditions/")
          ? {
              title: "Health Condition | Sonoscan",
              description:
                "General information about a health condition and related sample tests. Not a diagnosis or a care plan.",
            }
          : null;
    const meta = META[pathname] ??
      detail ?? {
        title: "Page not found | Sonoscan",
        description: "This page is not part of the Sonoscan hospital website.",
      };
    document.title = meta.title;

    const setMeta = (selector: string, attribute: string, value: string) => {
      const element = document.querySelector<HTMLMetaElement>(selector);
      if (element) element.setAttribute(attribute, value);
    };

    setMeta('meta[name="description"]', "content", meta.description);
    setMeta('meta[property="og:title"]', "content", meta.title);
    setMeta('meta[property="og:description"]', "content", meta.description);
  }, [pathname]);

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main-content" className="flex-1">
        <div key={pathname} className="page-enter">
          {children}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
