import Link from "next/link";
import { constructMetadata } from "@/lib/seo";

export const metadata = constructMetadata({
  title: "Privacy Policy",
  description: "Read how CraftColoring handles website information, analytics, cookies, advertising, and privacy requests.",
  path: "/privacy-policy/",
});

export default function Privacy() {
  return (
    <article className="cc-content-page mx-auto my-8 max-w-3xl rounded-[2rem] border-2 border-[#2b2140] bg-white px-5 py-8 shadow-[6px_6px_0_rgba(43,33,64,0.16)] sm:px-8 sm:py-10">
      <h1 className="text-4xl">Privacy Policy</h1>
      <p><strong>Last updated: December 15, 2026</strong></p>
      <p>CraftColoring provides printable coloring pages and creative activities for families and educators. This Privacy Policy explains what information may be processed when you visit craftcoloring.com, how it is used, and the choices available to you. Public coloring pages can be browsed without creating an account.</p>
      <h2>1. Information you provide</h2>
      <p>If you contact us, we may process the email address and the information you choose to include in your message so we can respond, investigate a report, or address a copyright or privacy concern. Please do not send sensitive personal information or information about a child unless it is necessary to explain your request.</p>
      <h2>2. Information processed when you visit</h2>
      <p>Our hosting, security, database, storage, and analytics providers may process technical information needed to operate and protect the website. Depending on the service and configuration, this may include IP address, device and browser information, requested pages, referral information, approximate location derived from an IP address, and timestamps. We use Google Analytics 4 to understand aggregate website usage and improve the site. Analytics technologies may use cookies or similar identifiers where enabled.</p>
      <h2>3. Cookies and browser storage</h2>
      <p>Cookies and similar technologies may be used for essential site functions, security, remembering preferences, analytics, and advertising. Some coloring features, such as favorites or saved progress, may use local browser storage on your device. Clearing browser data may remove locally saved information. You can manage or block cookies through your browser settings; some features may not work as intended if essential storage is disabled.</p>
      <h2>4. Advertising and Google AdSense</h2>
      <p>CraftColoring may display advertisements provided by Google AdSense after the site is approved and advertising is enabled. Google and its advertising partners may use cookies, web beacons, IP addresses, or similar technologies to serve, measure, and limit advertisements, prevent fraud, and, where permitted by your settings and applicable law, personalize advertising. Third-party vendors, including Google, may use information about visits to this and other websites to provide advertising services.</p>
      <p>For information about how Google uses information from sites or apps that use its services, visit <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">How Google uses information from sites or apps that use our services</a>. You can review or manage Google's advertising settings at <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer">Google Ads Settings</a>. You may also learn about broader online advertising choices at <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer">YourAdChoices</a>.</p>
      <h2>5. Children and family privacy</h2>
      <p>CraftColoring is designed for family-friendly use, but the website is operated for parents, guardians, caregivers, and educators as well as children. We do not knowingly ask children to create public accounts or knowingly collect personal information directly from children through the public coloring experience. Parents or guardians who believe a child has provided personal information can contact us so we can review the request. Where applicable, we take steps required by children's privacy laws and advertising rules.</p>
      <p>Advertising on child-directed pages may be limited or treated as child-directed where required. We do not knowingly use interest-based advertising to target children under 13 or build advertising profiles from their activity on child-directed content.</p>
      <h2>6. Service providers and external links</h2>
      <p>We rely on service providers for website hosting, database and file storage, security, analytics, and advertising. They may process information on our behalf or under their own privacy terms when providing their services. Links to third-party websites are provided for reference; those websites have their own privacy practices, which we do not control.</p>
      <h2>7. Site administration and Pinterest integration</h2>
      <p>CraftColoring administrators may connect a Pinterest account to manage publishing from the site's private Creator Studio. If an administrator enables this integration, Pinterest may provide limited permissions to read the administrator's boards and create Pins that the administrator reviews and approves. The site stores the integration credentials, encrypted at rest, and related publishing records in its private database for this administrative function. These credentials are not intended to be visible to public visitors. An administrator can disconnect the integration in Creator Studio; the site then removes the saved Pinterest credentials and cancels pending approved Pins. Pins already published remain subject to Pinterest's own controls and privacy policy. This integration is for site administration, not for public visitor accounts.</p>
      <h2>8. Data retention and security</h2>
      <p>We retain information for as long as reasonably necessary for the purpose for which it was collected, including responding to requests, maintaining security, meeting legal obligations, and resolving disputes. We use reasonable technical and organizational measures intended to protect information, but no internet transmission or storage system can be guaranteed to be completely secure.</p>
      <h2>9. Your privacy choices and rights</h2>
      <p>You can manage browser cookies and local storage through your device settings and review Google's advertising controls using the links above. Depending on where you live, you may have rights to request access to, correction of, deletion of, or restriction of certain personal information, or to object to certain processing. We will review requests in accordance with applicable law and may need to verify your identity before responding.</p>
      <h2>10. Changes to this policy</h2>
      <p>We may update this policy when our website, services, or legal obligations change. The date at the top indicates when this version was last updated. Please check this page periodically.</p>
      <h2>11. Contact</h2>
      <p>For privacy questions or requests, visit our <Link href="/contact/" className="font-bold underline">Contact page</Link>. Please include “Privacy Request” in the subject of your message and identify the page or service involved where relevant.</p>
    </article>
  );
}
