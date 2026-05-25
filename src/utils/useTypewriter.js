import { useState, useEffect, useRef, useCallback } from "react";

export default function useTypewriter(text, speed = 28) {
  const [shown, setShown]       = useState("");
  const [done,  setDone]        = useState(false);
  const [textOpacity, setOpacity] = useState(0);
  const skipRef = useRef(false);

  useEffect(() => {
    setShown("");
    setDone(false);
    setOpacity(0);
    skipRef.current = false;

    const fadeTimer = setTimeout(() => setOpacity(1), 80);
    let i = 0;
    const interval = setInterval(() => {
      if (skipRef.current) {
        setShown(text);
        setDone(true);
        clearInterval(interval);
        return;
      }
      i++;
      setShown(text.slice(0, i));
      if (i >= text.length) { setDone(true); clearInterval(interval); }
    }, speed);

    return () => { clearInterval(interval); clearTimeout(fadeTimer); };
  }, [text, speed]);

  const skip = useCallback(() => { skipRef.current = true; }, []);

  return { shown, done, skip, textOpacity };
}
