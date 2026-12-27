import { useState } from "react";
import DEFAULT_IMAGE from "../assets/images/boutique-placeholder.webp";

export default function ImageWithFallback({ src, alt, className, ...props }) {
  const [image, setImage] = useState(src || DEFAULT_IMAGE);

  return (
    <img
      src={image}
      alt={alt}
      className={className}
      onError={() => setImage(DEFAULT_IMAGE)}
      {...props}
    />
  );
}
