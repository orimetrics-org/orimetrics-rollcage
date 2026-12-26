import React from "react";
import Icon from "@shared/ui/Icon/Icon";
import styles from "@features/inventory/VehicleImage/VehicleImage.module.css";

interface VehicleImageProps {
  src: string | null;
  alt: string;
  loading?: "eager" | "lazy";
  thumbnail?: boolean;
}
const VehicleImage: React.FC<VehicleImageProps> = ({
  src,
  alt,
  loading = "lazy",
  thumbnail = false,
}) => {
  const [failedSrc, setFailedSrc] = React.useState<string | null>(null);
  const inspectImage = React.useCallback(
    (image: HTMLImageElement | null) => {
      // An SSR image can fail before React attaches its error listener.
      if (image?.complete && image.naturalWidth === 0) {
        setFailedSrc(src);
      }
    },
    [src],
  );
  if (thumbnail && (!src || src === failedSrc)) {
    return <Icon name="cameraOff" size={20} />;
  }
  return src && src !== failedSrc ? (
    <img
      ref={inspectImage}
      className={styles.image}
      src={src}
      alt={alt}
      width="768"
      height="512"
      loading={loading}
      onError={() => setFailedSrc(src)}
    />
  ) : (
    <div className={styles.placeholder}>
      <Icon name="cameraOff" size={32} />
      <span>Photo unavailable</span>
    </div>
  );
};
export default VehicleImage;
