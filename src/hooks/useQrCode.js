import { useEffect, useState } from "react";
import QRCode from "qrcode";

// Renders client-side (no network call) so it still works on a venue TV
// with flaky wifi.
export function useQrCode(text) {
  const [dataUrl, setDataUrl] = useState(null);

  useEffect(() => {
    if (!text) {
      setDataUrl(null);
      return;
    }
    let cancelled = false;
    QRCode.toDataURL(text, { margin: 1, width: 160 })
      .then((url) => {
        if (!cancelled) setDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setDataUrl(null);
      });
    return () => {
      cancelled = true;
    };
  }, [text]);

  return dataUrl;
}
