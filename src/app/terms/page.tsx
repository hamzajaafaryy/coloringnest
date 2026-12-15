import Link from "next/link";
import { constructMetadata } from "@/lib/seo";

export const metadata = constructMetadata({
  title: "Terms of Use",
  description: "Read the terms for using CraftColoring printable coloring pages, online coloring tools, and website content.",
  path: "/terms/",
});

export default function Terms() {
  return (
    <article className="cc-content-page mx-auto my-8 max-w-3xl rounded-[2rem] border-2 border-[#2b2140] bg-white px-5 py-8 shadow-[6px_6px_0_rgba(43,33,64,0.16)] sm:px-8 sm:py-10">
      <h1 className="text-4xl">Terms of Use</h1>
      <p><strong>Last updated: December 15, 2026</strong></p>
      <p>Welcome to CraftColoring. These Terms of Use apply to your access to and use of craftcoloring.com, including our printable coloring pages, downloads, articles, and online coloring features. By using the website, you agree to these terms. If you do not agree, please stop using the website.</p>
      <h2>1. Who the website is for</h2>
      <p>CraftColoring offers family-friendly creative resources for parents, guardians, caregivers, teachers, and children using the site with appropriate adult guidance. Adults are responsible for supervising children’s use of the website and choosing age-appropriate art materials and activities.</p>
      <h2>2. Personal and classroom use</h2>
      <p>Unless a particular page states different terms, you may view, download, and print CraftColoring pages for your own personal, family, and non-commercial classroom activities. You may display a finished coloring project in your home or classroom. You may not sell, sublicense, bundle, redistribute, or publish our uncolored files as a competing collection or claim that our files are your own work.</p>
      <h2>3. Artwork, copyright, and third-party rights</h2>
      <p>Website text, design, branding, and artwork identified as CraftColoring content are owned by or licensed to CraftColoring to the extent permitted by applicable law. Some artwork may be developed with digital tools, including AI-assisted tools, and reviewed or edited for publication. AI assistance does not give us rights to third-party characters, trademarks, or protected artwork. We do not grant permission to use any third-party material beyond the rights we actually hold. If you believe content infringes your rights, please use our <Link href="/contact/" className="font-bold underline">Contact page</Link> and provide the page URL and details of the work concerned.</p>
      <h2>4. Online coloring tools and downloads</h2>
      <p>Online coloring, printing, and download features are provided on an “as available” basis and may change or be unavailable from time to time. Work saved only in your browser may be lost if you clear browser data, change devices, or use a private browsing session. You are responsible for saving copies of work you want to keep. Check your printer settings and paper size before printing.</p>
      <h2>5. Acceptable use</h2>
      <p>You must not misuse the website, attempt unauthorized access, interfere with its operation, introduce malware, scrape or overload the service, bypass security controls, or use the website or its content in a way that violates applicable law or another person’s rights.</p>
      <h2>6. Educational information</h2>
      <p>Articles and activity suggestions are provided for general informational and creative purposes. They are not medical, developmental, educational, or professional diagnoses or a substitute for advice from a qualified professional who understands your circumstances. Children develop at different rates; use your judgment and seek professional guidance when needed.</p>
      <h2>7. Third-party services and advertising</h2>
      <p>The website may link to third-party resources and may display advertising, including Google AdSense advertisements when enabled. Third-party websites, advertisers, and services operate under their own terms and privacy policies. CraftColoring does not control third-party content, products, or services. Advertising does not constitute an endorsement by CraftColoring.</p>
      <h2>8. Availability and changes</h2>
      <p>We aim to keep the website useful and accessible, but we do not guarantee uninterrupted availability, error-free operation, or that every page or download will remain available. We may correct, update, move, or remove content and features when reasonably necessary.</p>
      <h2>9. Disclaimer and limitation</h2>
      <p>To the extent permitted by applicable law, the website and its content are provided without warranties of any kind, whether express or implied. CraftColoring is not responsible for losses arising from temporary unavailability, device or printer issues, or use of third-party websites. Nothing in these terms excludes rights or liabilities that cannot legally be excluded under applicable law.</p>
      <h2>10. Changes to these terms</h2>
      <p>We may revise these terms as the website changes. The updated date at the top indicates the latest version. Continued use of the website after an update means you accept the revised terms, to the extent permitted by law.</p>
      <h2>11. Contact</h2>
      <p>If you have a question about these terms, a copyright concern, or a problem with a page, please visit our <Link href="/contact/" className="font-bold underline">Contact page</Link>.</p>
    </article>
  );
}
