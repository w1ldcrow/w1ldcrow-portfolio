import { SITE_URL, me, projects, skills, works } from "../_lib/site";

// llms.txt (https://llmstxt.org): a plain-markdown brief of the site.
export const dynamic = "force-static";

export function GET() {
  const body = [
    `# ${me.name} (${me.handle})`,
    "",
    `> ${me.role}, ${me.location}. ${me.about}`,
    "",
    "## Work",
    "",
    ...works.map((w) => `- ${w.company}, ${w.role} (${w.years}): ${w.text}`),
    "",
    "## Projects",
    "",
    ...projects.map((p) => `- ${p.href ? `[${p.name}](${p.href})` : p.name} (${p.kind}): ${p.line}`),
    "",
    "## Skills",
    "",
    skills.join(", "),
    "",
    "## Contact",
    "",
    `- Site: ${SITE_URL}`,
    `- Email: ${me.email}`,
    `- LinkedIn: ${me.linkedin}`,
    `- GitHub: ${me.github}`,
    "",
  ].join("\n");
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
