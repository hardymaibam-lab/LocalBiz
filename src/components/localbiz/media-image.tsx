import { useEffect, useState } from "react";
import { getPrivateMediaUrl } from "@/lib/localbiz-cloud";

export function LocalBizImage({
  src,
  alt,
  className,
  width,
  height,
  loading,
}: {
  src: string;
  alt: string;
  className?: string;
  width?: number;
  height?: number;
  loading?: "eager" | "lazy";
}) {
  const [resolved, setResolved] = useState(() =>
    src.startsWith("http") || src.startsWith("/") || src.startsWith("data:") ? src : "",
  );
  useEffect(() => {
    let active = true;
    if (!src || src.startsWith("http") || src.startsWith("/") || src.startsWith("data:")) {
      setResolved(src);
      return () => {
        active = false;
      };
    }
    setResolved("");
    void getPrivateMediaUrl(src).then((url) => {
      if (active && url) setResolved(url);
    });
    return () => {
      active = false;
    };
  }, [src]);

  if (!resolved) return <div aria-label={alt} className={className} />;
  return <img src={resolved} alt={alt} width={width} height={height} loading={loading} className={className} />;
}