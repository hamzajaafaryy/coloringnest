import Link from "next/link";
import { constructMetadata } from "@/lib/seo";

export const metadata = constructMetadata({
  title: "Contact CraftColoring",
  description: "Contact CraftColoring about coloring pages, corrections, accessibility, privacy, or copyright concerns.",
  path: "/contact/",
});

export default function Contact() {
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim();
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:py-16">
      <section className="space-y-6 rounded-[2rem] border-2 border-[#2b2140] bg-white p-6 shadow-[6px_6px_0_rgba(43,33,64,0.16)] sm:p-10">
        <span className="inline-flex rounded-full border-2 border-[#2b2140] bg-[#e8f4ff] px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-[#2b2140]">We welcome your feedback</span>
        <h1 className="text-4xl font-black text-[#2b2140]">Contact CraftColoring</h1>
        <p className="leading-7 text-[#514461]">Have a question, found a broken link, need to report an accessibility issue, or want to raise a copyright or privacy concern? Please contact our team. Including the page URL and a clear description will help us review your message.</p>
        {email ? (
          <div className="rounded-2xl border-2 border-[#2b2140] bg-[#fff3d6] p-5 text-[#2b2140] shadow-[4px_4px_0_#2b2140]">
            <p className="font-bold">Email CraftColoring</p>
            <a className="mt-2 inline-block break-all text-lg font-bold underline underline-offset-4" href={`mailto:${email}`}>{email}</a>
            <p className="mt-3 text-sm leading-6">For copyright reports, include the exact page URL and explain which material you believe is affected. For privacy requests, write “Privacy Request” in your subject line.</p>
          </div>
        ) : (
          <div className="rounded-2xl border-2 border-[#2b2140] bg-[#fff3d6] p-5 leading-7 text-[#2b2140] shadow-[4px_4px_0_#2b2140]">
            <p className="font-bold">Contact email not configured yet</p>
            <p className="mt-2">The site owner must add the official support address as the <code>NEXT_PUBLIC_CONTACT_EMAIL</code> environment variable in the production hosting settings. We do not publish an unverified email address.</p>
          </div>
        )}
        <p className="text-sm leading-6 text-[#514461]">Please do not send passwords, payment details, or unnecessary personal information about children. Read our <Link href="/privacy-policy/" className="font-bold underline underline-offset-4">Privacy Policy</Link> to learn how information is handled.</p>
      </section>
    </main>
  );
}
