import { useEffect, useState } from "react";

// navigator.connection is Chromium-only and missing from the DOM types, so it is typed by hand here.
type Connection = { saveData?: boolean; addEventListener?: (type: string, listener: () => void) => void; removeEventListener?: (type: string, listener: () => void) => void };
/** True on machines with 4 or fewer CPU cores, or when the visitor has Data Saver turned on. */
export const isLowPowerDevice = () => {
  const connection = (navigator as Navigator & { connection?: Connection }).connection;
  return (navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4) || connection?.saveData === true;
};

/**
 * Decides whether the decorative canvases (globe, letter glitch, slats) should draw a single still
 * frame instead of animating. Returns true on low-power devices and follows Data Saver if it's
 * switched on or off while the page is open.
 */
export function useScenePolicy() {
  const [staticScene, setStaticScene] = useState(isLowPowerDevice);
  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: Connection }).connection;
    const update = () => setStaticScene(isLowPowerDevice());
    connection?.addEventListener?.("change", update);
    return () => connection?.removeEventListener?.("change", update);
  }, []);
  return staticScene;
}
