import { useEffect, useState, useCallback, useId } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Button from "@/components/atoms/buttons";
import Header from "@/components/atoms/header"; 

const STORAGE_KEY = "ageVerifiedAt";
const DAYS_VALID = 30;

const OVERLAY_CLASSES = "fixed inset-0 z-[9998] bg-white/70 backdrop-blur-lg";
const CARD_CLASSES =
  "w-full max-w-md rounded-lg border-2 border-black bg-white p-8 shadow-lg text-black";

function isValid(ts: string | null) {
  if (!ts) return false;
  const then = Number(ts);
  const days = (Date.now() - then) / (1000 * 60 * 60 * 24);
  return days < DAYS_VALID;
}

export default function AgeGate({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [underageMsg, setUnderageMsg] = useState(false);
  const titleId = useId();

  useEffect(() => {
    const ts = localStorage.getItem(STORAGE_KEY);
    const shouldOpen = !isValid(ts);
    console.log("[AgeGate] ts=", ts, "isValid=", isValid(ts), "open=", shouldOpen);
    setOpen(shouldOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const confirmOver21 = useCallback(() => {
    localStorage.setItem(STORAGE_KEY, String(Date.now()));
    setOpen(false);
  }, []);

  const under21 = useCallback(() => {
    setUnderageMsg(true);
  }, []);

  return (
    <>
      <div className={open ? "pointer-events-none select-none" : ""}>
        {children}
      </div>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className={OVERLAY_CLASSES}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              aria-hidden="true"
            />

            <motion.div
              className="fixed inset-0 z-[9999] grid place-items-center p-4"
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
            >
              <div className={CARD_CLASSES}>
                
                <div className="mb-4 flex items-center gap-2 text-2xl">
                  <span className="text-yellow-500" aria-hidden>⚠️</span>
                  <span className="text-yellow-500" aria-hidden>⚠️</span>
                </div>

                
                <Header
                  id={titleId}
                  text="YOU MUST BE OVER 21 TO USE AND VIEW THIS WEBSITE."
                  size="medium"
                  className="mb-6 text-left uppercase leading-snug"
                />

                
                <div className="flex items-center gap-4">
                  <Button
                    text="I’M UNDER 21"
                    variant="secondary"
                    size="md"
                    onClick={under21}
                    className="flex-1 border-2 border-purple-800 text-purple-800 hover:bg-purple-50"
                  />
                  <Button
                    text="I’M OVER 21"
                    variant="deep"
                    size="md"
                    onClick={confirmOver21}
                    className="flex-1 bg-purple-800 hover:opacity-90"
                  />
                </div>

              
                {underageMsg && (
                  <p className="mt-4 text-sm font-medium text-red-600 text-center">
                    Sorry, this site is for 21+ only.
                  </p>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
