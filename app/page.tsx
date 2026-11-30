import Contact from "./components/Contact";
import Hero from "./components/Hero";
import Projects from "./components/Projects";
import Works from "./components/Works";
import { SITE_URL, me, skills, works } from "./_lib/site";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: me.name,
  alternateName: me.handle,
  jobTitle: me.role,
  description: me.about,
  url: SITE_URL,
  email: `mailto:${me.email}`,
  address: { "@type": "PostalAddress", addressLocality: "Juiz de Fora", addressCountry: "BR" },
  sameAs: [me.linkedin, me.github],
  knowsAbout: skills,
  worksFor: { "@type": "Organization", name: works[0].company },
};

export default function Page() {
  return (
    <>
      <nav className="nav" aria-label="Main">
        <a href="#top">
          <b lang="ja">烏</b> {me.handle}
        </a>
        <a href="#work">Work</a>
        <a href="#projects">Projects</a>
        <a href="#contact">Contact</a>
      </nav>
      <main>
        <Hero />
        <Works />
        <Projects />
        <Contact />
      </main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
