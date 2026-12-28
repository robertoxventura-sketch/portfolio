import { useEffect, useLayoutEffect, useRef, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";

export function MediaLightbox({
  open,
  label,
  sourceRef,
  onClose,
  children,
}: {
  open: boolean;
  label: string;
  sourceRef: RefObject<HTMLElement | null>;
  onClose: () => void;
  children: ReactNode;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!open) return;
    const stage = stageRef.current;
    const source = sourceRef.current;
    if (!stage || !source) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      stage.style.transform = "none";
      return;
    }

    const from = source.getBoundingClientRect();
    const to = stage.getBoundingClientRect();
    if (from.width < 2 || to.width < 2 || to.height < 2) return;

    const dx = from.left + from.width / 2 - (to.left + to.width / 2);
    const dy = from.top + from.height / 2 - (to.top + to.height / 2);
    const sx = from.width / to.width;
    const sy = from.height / to.height;
    stage.style.transition = "none";
    stage.style.transform = `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`;
    stage.getBoundingClientRect();
    stage.style.transition = "";
    stage.style.transform = "translate(0, 0) scale(1)";
  }, [open, sourceRef]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    dialogRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      ref={dialogRef}
      className="cs-lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={label}
      tabIndex={-1}
      onClick={onClose}
    >
      <div
        ref={stageRef}
        className="cs-lightbox-stage"
        onClick={(event) => event.stopPropagation()}
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}
