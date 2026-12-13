import {
  useCallback,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

type CategoryGroup = {
  id: string;
  startIndex: number;
};

export function useCarouselReel(
  categoryGroups: CategoryGroup[],
  slideCount: number,
) {
  const categoryKey = categoryGroups.map((group) => group.id).join("|");
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const slideRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const slideOffsetsRef = useRef<number[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [prevCategoryKey, setPrevCategoryKey] = useState(categoryKey);

  if (categoryKey !== prevCategoryKey) {
    setPrevCategoryKey(categoryKey);

    if (activeIndex !== 0) {
      setActiveIndex(0);
    }
  }

  const syncScrollState = useCallback(() => {
    const viewport = viewportRef.current;
    const slideOffsets = slideOffsetsRef.current;

    if (!viewport || slideOffsets.length === 0) {
      return;
    }

    const scrollLeft = viewport.scrollLeft;
    let closestIndex = 0;
    let closestDistance = Number.POSITIVE_INFINITY;

    slideOffsets.forEach((offsetLeft, index) => {
      const distance = Math.abs(offsetLeft - scrollLeft);

      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = index;
      }
    });

    setActiveIndex((currentIndex) =>
      currentIndex === closestIndex ? currentIndex : closestIndex,
    );
  }, []);

  const scheduleScrollSyncRef = useRef<() => void>(() => {});

  const measureSlideOffsets = useCallback(() => {
    slideRefs.current = slideRefs.current.slice(0, slideCount);
    slideOffsetsRef.current = slideRefs.current.map(
      (slide) => slide?.offsetLeft ?? 0,
    );
  }, [slideCount]);

  const scrollToIndex = useCallback(
    (index: number, behavior: ScrollBehavior = "smooth") => {
      const viewport = viewportRef.current;
      const clampedIndex = Math.max(0, Math.min(index, slideCount - 1));
      const slide = slideRefs.current[clampedIndex];
      const targetOffset =
        slideOffsetsRef.current[clampedIndex] ?? slide?.offsetLeft ?? 0;

      if (!viewport || !slide) {
        return;
      }

      setActiveIndex(clampedIndex);

      if (typeof viewport.scrollTo === "function") {
        viewport.scrollTo({ left: targetOffset, behavior });
      } else {
        viewport.scrollLeft = targetOffset;
      }

      scheduleScrollSyncRef.current();
    },
    [slideCount],
  );

  const prevMeasuredCategoryKeyRef = useRef(categoryKey);

  useLayoutEffect(() => {
    measureSlideOffsets();
    const viewport = viewportRef.current;

    if (prevMeasuredCategoryKeyRef.current !== categoryKey) {
      prevMeasuredCategoryKeyRef.current = categoryKey;

      if (viewport) {
        viewport.scrollLeft = 0;
      }
    }
  }, [categoryKey, measureSlideOffsets]);

  const measureOnResize = useEffectEvent(measureSlideOffsets);

  useEffect(() => {
    const viewport = viewportRef.current;

    if (!viewport) {
      return;
    }

    let pendingFrame: number | null = null;

    const scheduleScrollSync = () => {
      if (pendingFrame !== null) {
        return;
      }

      pendingFrame = window.requestAnimationFrame(() => {
        pendingFrame = null;
        syncScrollState();
      });
    };

    scheduleScrollSyncRef.current = scheduleScrollSync;

    const handleScroll = () => scheduleScrollSync();
    const handleResize = () => {
      measureOnResize();
      scheduleScrollSync();
    };

    viewport.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize);

    return () => {
      viewport.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);

      if (pendingFrame !== null) {
        window.cancelAnimationFrame(pendingFrame);
      }
    };
  }, [syncScrollState]);

  const scrollReel = useCallback(
    (direction: "next" | "previous") => {
      const delta = direction === "next" ? 1 : -1;
      scrollToIndex(activeIndex + delta);
    },
    [activeIndex, scrollToIndex],
  );

  const scrollToCategory = useCallback(
    (categoryId: string) => {
      const nextCategory = categoryGroups.find(
        (group) => group.id === categoryId,
      );

      if (!nextCategory) {
        return;
      }

      scrollToIndex(nextCategory.startIndex);
    },
    [categoryGroups, scrollToIndex],
  );

  return {
    viewportRef,
    slideRefs,
    activeIndex,
    scrollToIndex,
    scrollReel,
    scrollToCategory,
  };
}
