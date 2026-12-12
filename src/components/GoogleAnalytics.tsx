"use client";

import { useEffect } from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { trackAnalyticsEvent } from "@/lib/analytics";

const MEASUREMENT_ID = "G-CXRBS4Q1YB";

export default function GoogleAnalytics() {
  const pathname = usePathname();

  useEffect(() => {
    trackAnalyticsEvent("page_view", {
      page_path: pathname,
      page_location: window.location.href,
      page_title: document.title,
    });
  }, [pathname]);

  useEffect(() => {
    function handleColorOnlineClick(event: MouseEvent) {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const link = target.closest<HTMLAnchorElement>('a[href*="/color-online/"]');
      if (!link) return;

      trackAnalyticsEvent("color_online_open", {
        link_url: link.href,
        link_text: link.textContent?.trim().slice(0, 100) || "Color Online",
      });
    }

    document.addEventListener("click", handleColorOnlineClick);
    return () => document.removeEventListener("click", handleColorOnlineClick);
  }, []);

  return (
    <Script
      id="google-analytics-4"
      strategy="afterInteractive"
      dangerouslySetInnerHTML={{
        __html: `
          window.dataLayer = window.dataLayer || [];
          window.gtag = window.gtag || function(){window.dataLayer.push(arguments);};
          window.gtag('js', new Date());
          window.gtag('config', '${MEASUREMENT_ID}', { send_page_view: false });
          (function() {
            var script = document.createElement('script');
            script.async = true;
            script.src = 'https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}';
            document.head.appendChild(script);
          })();
        `,
      }}
    />
  );
}
