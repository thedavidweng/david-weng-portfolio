import { lazy, Suspense, useMemo } from "react";
import type { Locale, LocalizedText, ProjectMediaItem } from "@/types/content";
import { projectDetailContent } from "@/content/project-detail";
import { getLocalizedText } from "@/lib/i18n";
import { isPreviewImageItem } from "@/src/islands/_shared/preview-image";

const LightboxDialog = lazy(() =>
  import("@/src/islands/_shared/LightboxDialog").then((module) => ({
    default: module.LightboxDialog,
  })),
);

const DEFAULT_SLIDE_HEIGHT = 900;
const DEFAULT_SLIDE_WIDTH = 1600;

type ProjectMediaLightboxProps = {
  activeIndex: number | null;
  closePreviewLabel: LocalizedText;
  items: ProjectMediaItem[];
  locale: Locale;
  onClose: () => void;
  onIndexChange?: (index: number) => void;
  previewDialogLabel: LocalizedText;
};

export function ProjectMediaLightbox({
  activeIndex,
  closePreviewLabel,
  items,
  locale,
  onClose,
  onIndexChange,
  previewDialogLabel,
}: ProjectMediaLightboxProps) {
  const slides = useMemo(
    () =>
      items
        .filter(isPreviewImageItem)
        .map((item) => ({
          alt: getLocalizedText(item.title, locale),
          height: item.height ?? DEFAULT_SLIDE_HEIGHT,
          src: item.src,
          width: item.width ?? DEFAULT_SLIDE_WIDTH,
        })),
    [items, locale],
  );
  const isOpen =
    activeIndex !== null && activeIndex >= 0 && activeIndex < slides.length;

  if (!isOpen) {
    return null;
  }

  return (
    <Suspense fallback={null}>
      <LightboxDialog
        activeIndex={activeIndex ?? 0}
        closeLabel={getLocalizedText(closePreviewLabel, locale)}
        nextLabel={getLocalizedText(projectDetailContent.nextPreviewLabel, locale)}
        onClose={onClose}
        onIndexChange={onIndexChange}
        previousLabel={getLocalizedText(
          projectDetailContent.previousPreviewLabel,
          locale,
        )}
        previewLabel={getLocalizedText(previewDialogLabel, locale)}
        slides={slides}
      />
    </Suspense>
  );
}
