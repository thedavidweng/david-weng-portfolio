import { projectSectionContent } from "@/content/project-section";
import { localized } from "@/lib/i18n";
import { getImageWidth } from "@/lib/image-dimensions";
import type { CarouselProjectItem, ProjectItem } from "@/types/content";

const SOFTWARE_COVER = "/projects/software/cover.svg";

export function buildSoftwareSlide(): CarouselProjectItem {
  const { software } = projectSectionContent;
  return {
    slug: "software",
    title: software.title,
    posterWord: software.posterWord,
    category: software.category,
    year: "2026",
    coverLabel: software.coverLabel,
    coverPalette: ["#0a0607", "#2a0b0d", "#e11d25"],
    coverImage: SOFTWARE_COVER,
    coverWidth: getImageWidth(SOFTWARE_COVER),
    teaser: software.teaser,
    href: localized("/software/", "/zh/software/"),
  };
}

export function buildCarouselProjects(source: ProjectItem[]): CarouselProjectItem[] {
  return source.map((project) => ({
    slug: project.slug,
    title: project.title,
    posterWord: project.posterWord,
    category: project.category,
    year: project.year,
    coverLabel: project.coverLabel,
    coverPalette: project.coverPalette,
    coverImage: project.coverImage,
    coverWidth: project.coverImage ? getImageWidth(project.coverImage) : undefined,
    teaser: project.teaser,
  }));
}
