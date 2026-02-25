import { useMemo, useState } from "react";
import clsx from "clsx";

type LogoProps = {
  className?: string;
  alt?: string;
};

export default function Logo({ className, alt = "Logo" }: LogoProps) {
  const candidates = useMemo(
    () => ["/logo.png", "/logo.jpg", "/logo.jpeg", "/logo.svg", "/logo.webp", "/logo", "/placeholder.svg"],
    []
  );
  const [index, setIndex] = useState(0);

  const handleError = () => {
    setIndex((i) => (i + 1 < candidates.length ? i + 1 : i));
  };

  return (
    <img
      src={candidates[index]}
      alt={alt}
      className={clsx("h-9 w-9 rounded-xl object-contain", className)}
      onError={handleError}
    />
  );
}
