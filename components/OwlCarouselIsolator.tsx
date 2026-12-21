"use client";

import React, { useEffect, useRef } from "react";

interface OwlCarouselIsolatorProps {
  className: string;
  options: Record<string, any>;
  prevSelector?: string;
  nextSelector?: string;
  depsKey: string;
  children: React.ReactNode;
}

/**
 * Isolates jQuery/OwlCarousel DOM mutations from React's reconciler.
 * React.memo prevents parent state updates (e.g. isMobile, filters, country fetch)
 * from reconciling inside OwlCarousel's mutated DOM, preventing NotFoundError
 * (insertBefore / removeChild) crashes.
 */
const OwlCarouselIsolator = React.memo(
  function OwlCarouselIsolator({
    className,
    options,
    prevSelector,
    nextSelector,
    children,
  }: OwlCarouselIsolatorProps) {
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      let cancelled = false;
      let timerId: ReturnType<typeof setTimeout> | null = null;
      let attempts = 0;
      const maxAttempts = 50;

      const initOwl = () => {
        if (cancelled) return;
        attempts++;

        const el = containerRef.current;
        if (
          el &&
          typeof window !== "undefined" &&
          window.$ &&
          window.$.fn &&
          window.$.fn.owlCarousel
        ) {
          const $ = window.$;
          const $el = $(el);

          if ($el.hasClass("owl-loaded")) {
            try {
              $el.trigger("destroy.owl.carousel");
              $el.removeClass("owl-loaded");
              $el.find(".owl-stage-outer").children().unwrap();
            } catch {
              // Ignore cleanup errors during re-init
            }
          }

          $el.owlCarousel(options);

          if (nextSelector) {
            $(nextSelector)
              .off("click.owlIsolator")
              .on("click.owlIsolator", () => {
                $el.trigger("next.owl.carousel", [600]);
              });
          }

          if (prevSelector) {
            $(prevSelector)
              .off("click.owlIsolator")
              .on("click.owlIsolator", () => {
                $el.trigger("prev.owl.carousel", [600]);
              });
          }
        } else if (attempts < maxAttempts && !cancelled) {
          timerId = setTimeout(initOwl, 100);
        }
      };

      initOwl();

      return () => {
        cancelled = true;
        if (timerId) clearTimeout(timerId);
        const el = containerRef.current;
        if (
          el &&
          typeof window !== "undefined" &&
          window.$ &&
          window.$.fn &&
          window.$.fn.owlCarousel
        ) {
          const $ = window.$;
          const $el = $(el);
          if (nextSelector) $(nextSelector).off("click.owlIsolator");
          if (prevSelector) $(prevSelector).off("click.owlIsolator");
          if ($el.hasClass("owl-loaded")) {
            try {
              $el.trigger("destroy.owl.carousel");
              $el.removeClass("owl-loaded");
            } catch {
              // Ignore teardown errors on unmount
            }
          }
        }
      };
    }, [options, prevSelector, nextSelector]);

    return (
      <div ref={containerRef} className={className}>
        {children}
      </div>
    );
  },
  (prevProps, nextProps) =>
    prevProps.depsKey === nextProps.depsKey &&
    prevProps.className === nextProps.className
);

export default OwlCarouselIsolator;
