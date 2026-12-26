import React from "react";
import { useHydrated } from "@shared/hooks/useHydrated";
import Icon from "@shared/ui/Icon/Icon";
import VehicleImage from "@features/inventory/VehicleImage/VehicleImage";
import styles from "@features/inventory/VehicleGallery/VehicleGallery.module.css";

export interface VehiclePhoto {
  src: string;
  alt: string;
  thumbnail?: string;
}

interface VehicleGalleryProps {
  images: readonly VehiclePhoto[];
  status: string;
}

const VehicleGallery: React.FC<VehicleGalleryProps> = ({ images, status }) => {
  const hydrated = useHydrated();
  const [index, setIndex] = React.useState(0);
  const viewer = React.useRef<HTMLDialogElement>(null);
  const strip = React.useRef<HTMLDivElement>(null);
  const touch = React.useRef<React.Touch | undefined>(undefined);
  const current = images[index];
  const multiple = images.length > 1;
  const move = (distance: number, thumbnail?: number) => {
    const next = ((thumbnail ?? index) + distance + images.length) % images.length;
    setIndex(next);
    if (thumbnail !== undefined) {
      strip.current?.querySelectorAll("a")[next]?.focus();
    }
  };

  React.useEffect(() => {
    // Reveal the current thumbnail without moving the page behind the viewer.
    const track = strip.current;
    const selected = track?.querySelector<HTMLElement>('[aria-current="true"]');
    if (track && selected) {
      track.scrollLeft = selected.offsetLeft - (track.clientWidth - selected.offsetWidth) / 2;
    }
  }, [index]);

  const onKeyDown = (event: React.KeyboardEvent, thumbnail?: number) => {
    if (!multiple || event.altKey || event.metaKey || event.ctrlKey) {
      return;
    }
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      move(event.key === "ArrowLeft" ? -1 : 1, thumbnail);
    }
  };
  const swipe = {
    onTouchStart: (event: React.TouchEvent) => {
      touch.current = event.touches.length === 1 ? event.touches[0] : undefined;
    },
    onTouchEnd: (event: React.TouchEvent) => {
      const start = touch.current;
      touch.current = undefined;
      const end = event.changedTouches[0];
      if (start && end && multiple) {
        const delta = end.clientX - start.clientX;
        if (Math.abs(delta) > Math.max(48, Math.abs(end.clientY - start.clientY))) {
          move(delta > 0 ? -1 : 1);
        }
      }
    },
  };

  const controls = multiple && hydrated && (
    <div className={styles.controls}>
      <button
        type="button"
        aria-label="Previous photo"
        onKeyDown={onKeyDown}
        onClick={() => move(-1)}
      >
        <Icon name="arrow" />
      </button>
      <output aria-live="polite" aria-atomic="true" aria-label="Photo">
        {index + 1} <span>/</span> {images.length}
      </output>
      <button type="button" aria-label="Next photo" onKeyDown={onKeyDown} onClick={() => move(1)}>
        <Icon name="arrow" />
      </button>
    </div>
  );

  return (
    <>
      <section className={styles.gallery} aria-label="Vehicle photos">
        <div className={styles.stage} {...swipe}>
          <VehicleImage src={current?.src ?? null} alt={current?.alt ?? ""} loading="eager" />
          <span className={styles.status}>{status}</span>
          {current && !hydrated && (
            <a className={styles.expand} aria-label="Open photo" href={current.src}>
              <span>
                <Icon name="expand" size={22} />
              </span>
            </a>
          )}
          {current && hydrated && (
            <button
              type="button"
              className={styles.expand}
              aria-label="Expand photo"
              aria-haspopup="dialog"
              onKeyDown={onKeyDown}
              onClick={() => viewer.current?.showModal()}
            >
              <span>
                <Icon name="expand" size={22} />
              </span>
            </button>
          )}
          {controls}
        </div>
        {multiple && (
          <div className={styles.strip} ref={strip}>
            {images.map(({ src, thumbnail }, position) => (
              <a
                key={src}
                href={src}
                aria-label={"Show photo " + (position + 1)}
                aria-current={position === index ? "true" : undefined}
                onClick={(event) => {
                  if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
                    event.preventDefault();
                    setIndex(position);
                  }
                }}
                onKeyDown={(event) => onKeyDown(event, position)}
              >
                <VehicleImage src={thumbnail ?? src} alt="" thumbnail />
              </a>
            ))}
          </div>
        )}
      </section>
      {current && hydrated && (
        <dialog ref={viewer} className={styles.viewer} aria-label="Vehicle photos">
          <button
            className={styles.close}
            type="button"
            aria-label="Close gallery"
            onKeyDown={onKeyDown}
            onClick={() => viewer.current?.close()}
          >
            <Icon name="close" size={24} />
          </button>
          <div className={styles.fullImage} {...swipe}>
            <VehicleImage src={current.src} alt={current.alt} />
          </div>
          {controls}
        </dialog>
      )}
    </>
  );
};

export default VehicleGallery;
