import { useCallback, useEffect, useRef, useState } from "react";

// Small in-page notifications that replace window.alert().
export function useToasts() {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());
  const nextIdRef = useRef(0);

  const dismiss = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id));
    clearTimeout(timersRef.current.get(id));
    timersRef.current.delete(id);
  }, []);

  // type: "info" | "success" | "error"
  const notify = useCallback(
    (message, type = "info") => {
      const id = ++nextIdRef.current;
      setToasts((list) => [...list, { id, message, type }]);
      const duration = type === "error" ? 10000 : 6000;
      timersRef.current.set(id, setTimeout(() => dismiss(id), duration));
    },
    [dismiss]
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => timers.forEach(clearTimeout);
  }, []);

  return { toasts, notify, dismiss };
}
