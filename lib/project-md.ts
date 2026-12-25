import { getLocalizedText, getProjectPath } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site-config";
import type { Locale, ProjectItem } from "@/types/content";

export function generateProjectMd(project: ProjectItem, locale: Locale): string {
  return `# ${getLocalizedText(project.title, locale)}

**Category**: ${getLocalizedText(project.category, locale)}
**Year**: ${project.year}
**Type**: ${getLocalizedText(project.projectType, locale)}
**Roles**: ${project.roles[locale].join(", ")}

${getLocalizedText(project.summary, locale)}

## Highlights

${project.highlights[locale].map((h) => `- ${h}`).join("\n")}

---

[View full project](${SITE_URL}${getProjectPath(locale, project.slug)})
`;
}
