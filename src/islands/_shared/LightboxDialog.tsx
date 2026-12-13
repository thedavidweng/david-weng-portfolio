import Lightbox from "yet-another-react-lightbox";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import "yet-another-react-lightbox/styles.css";
import { CLOSE_ICON_PATH } from "@/src/icons";

const MAX_ZOOM_PIXEL_RATIO = 3;

export type LightboxSlide = {
  alt: string;
  height: number;
  src: string;
  width: number;
};

export type LightboxDialogProps = {
  activeIndex: number;
  closeLabel: string;
  nextLabel: string;
  onClose: () => void;
  onIndexChange?: (index: number) => void;
  previousLabel: string;
  previewLabel: string;
  slides: LightboxSlide[];
};

export function LightboxDialog({
  activeIndex,
  closeLabel,
  nextLabel,
  onClose,
  onIndexChange,
  previousLabel,
  previewLabel,
  slides,
}: LightboxDialogProps) {
  return (
    <Lightbox
      carousel={{
        finite: slides.length <= 1,
        imageFit: "contain",
        padding: 0,
        spacing: 0,
      }}
      className="project-media__lightbox"
      close={onClose}
      controller={{
        aria: true,
        closeOnBackdropClick: true,
      }}
      index={activeIndex}
      labels={{
        Close: closeLabel,
        Next: nextLabel,
        Previous: previousLabel,
      }}
      on={{
        view: ({ index }) => onIndexChange?.(index),
      }}
      open
      plugins={[Zoom]}
      portal={{
        container: {
          "aria-label": previewLabel,
          role: "dialog",
        },
      }}
      render={{
        controls: () => (
          <button
            aria-label={closeLabel}
            className="project-media__lightbox-close"
            onClick={onClose}
            type="button"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="project-media__lightbox-close-icon"
            >
              <path d={CLOSE_ICON_PATH} fill="currentColor" />
            </svg>
          </button>
        ),
      }}
      slides={slides}
      toolbar={{ buttons: [] }}
      zoom={{
        maxZoomPixelRatio: MAX_ZOOM_PIXEL_RATIO,
        pinchZoomV4: true,
      }}
    />
  );
}
