import Link from "next/link";
import { constructMetadata, generateOrganizationSchema, serializeJsonLd } from "@/lib/seo";

export const metadata = constructMetadata({
  title: "About CraftColoring",
  description: "Meet CraftColoring, explore how we create and review printable coloring pages, and learn who our free activities are made for.",
  path: "/about/",
});

export default function About() {
  return (
    <main className="bg-[#fffaf0] px-4 py-12 text-[#2b2140] sm:px-6 sm:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(generateOrganizationSchema()) }} />
      <div className="mx-auto max-w-5xl space-y-12">
        <header className="max-w-3xl space-y-5">
          <span className="inline-flex rounded-full border-2 border-[#2b2140] bg-[#ffd23f] px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-[#2b2140] shadow-[3px_3px_0_#2b2140]">Our story</span>
          <h1 className="text-4xl font-black tracking-tight sm:text-5xl">A little creativity goes a long way.</h1>
          <p className="text-lg leading-8 text-[#514461]">
            CraftColoring is an independent creative website offering free printable coloring pages and simple online coloring activities for families, parents, caregivers, and teachers. We want it to be easy to find an enjoyable picture, print it, and make something your own.
          </p>
        </header>
        <section className="rounded-[2rem] border-2 border-[#2b2140] bg-[#e8f4ff] p-7 shadow-[6px_6px_0_rgba(43,33,64,0.16)] sm:p-10">
          <p className="text-xs font-black uppercase tracking-[0.14em] text-[#8654a7]">What we are here to do</p>
          <h2 className="mt-3 text-3xl font-black">Make creative time easier to start.</h2>
          <p className="mt-4 max-w-3xl leading-8 text-[#3d304d]">Whether a family needs a quiet afternoon activity or a teacher is preparing a classroom craft, CraftColoring aims to offer clear, accessible pages across a growing range of themes and difficulty levels. Browsing our public pages does not require an account.</p>
        </section>
        <section className="grid gap-5 md:grid-cols-2">
          <div className="rounded-3xl border-2 border-[#2b2140] bg-white p-7 shadow-[5px_5px_0_rgba(43,33,64,0.14)]">
            <h2 className="mb-3 text-xl font-black">How we create our pages</h2>
            <p className="leading-7 text-[#514461]">We develop themes and artwork using digital illustration tools, which may include AI-assisted image generation. Technology is one part of the process: pages are selected, prepared, and formatted for coloring and printing. We aim for clear outlines, useful page descriptions, and an enjoyable experience. We review and improve content before publication.</p>
          </div>
          <div className="rounded-3xl border-2 border-[#2b2140] bg-white p-7 shadow-[5px_5px_0_rgba(43,33,64,0.14)]">
            <h2 className="mb-3 text-xl font-black">Our content standards</h2>
            <p className="leading-7 text-[#514461]">We work to publish family-friendly material, accurate descriptions, and helpful page information. We respect the intellectual-property rights of artists and rights holders. If you believe a page uses material improperly or find an error, please contact us with the page URL and a clear explanation so we can review it.</p>
          </div>
          <div className="rounded-3xl border-2 border-[#2b2140] bg-white p-7 shadow-[5px_5px_0_rgba(43,33,64,0.14)]">
            <h2 className="mb-3 text-xl font-black">For families and educators</h2>
            <p className="leading-7 text-[#514461]">Our public coloring pages are intended for personal, family, and classroom activities, subject to the limits in our Terms of Use. Children should use art materials with age-appropriate adult supervision.</p>
          </div>
          <div className="rounded-3xl border-2 border-[#2b2140] bg-white p-7 shadow-[5px_5px_0_rgba(43,33,64,0.14)]">
            <h2 className="mb-3 text-xl font-black">Questions or corrections?</h2>
            <p className="leading-7 text-[#514461]">We welcome feedback about accessibility, broken links, artwork, and privacy. Visit our <Link href="/contact/" className="font-bold text-[#59398a] underline underline-offset-4">Contact page</Link> and include the relevant page address so we can understand your request.</p>
          </div>
        </section>
        <section className="rounded-3xl bg-white p-7 text-center shadow-sm sm:p-9">
          <h2 className="text-2xl font-black">Ready to make something colorful?</h2>
          <p className="mx-auto mt-3 max-w-2xl leading-7 text-[#514461]">Explore animals, seasons, nature, learning themes, and more in our growing collection of printable activities.</p>
          <Link href="/coloring-pages/" className="cc-sticker cc-sticker-red mt-6 inline-flex">Explore the coloring pages</Link>
        </section>
      </div>
    </main>
  );
}
