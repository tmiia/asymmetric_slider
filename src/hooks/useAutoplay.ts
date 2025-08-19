import { useCallback, useEffect, useRef } from "react";

interface UseAutoplayOptions {
  animDelay: number;
  restartDelay: number;
  isEnabled: boolean;
  onNext: () => void;
}

interface UseAutoplayReturn {
  start: () => void;
  stop: () => void;
  restart: () => void;
  isPlaying: boolean;
}

export const useAutoplay = ({
  animDelay,
  restartDelay,
  isEnabled,
  onNext
}: UseAutoplayOptions): UseAutoplayReturn => {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isPlayingRef = useRef(false);

  const onNextRef = useRef(onNext);
  const isEnabledRef = useRef(isEnabled);
  const animDelayRef = useRef(animDelay);

  useEffect(() => { onNextRef.current = onNext; }, [onNext]);
  useEffect(() => { isEnabledRef.current = isEnabled; }, [isEnabled]);
  useEffect(() => { animDelayRef.current = animDelay; }, [animDelay]);

  const clear = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const stop = useCallback(() => {
    isPlayingRef.current = false;
    clear();
  }, [clear]);

  const tick = useCallback(() => {
    if (!isPlayingRef.current || !isEnabledRef.current) return;
    onNextRef.current();
    timerRef.current = setTimeout(tick, animDelayRef.current);
  }, []);

  const start = useCallback(() => {
    if (isPlayingRef.current || !isEnabledRef.current) return;
    stop();
    isPlayingRef.current = true;
    tick();
  }, [stop, tick]);

  const restart = useCallback(() => {
    stop();
    if (!isEnabledRef.current) return;
    timerRef.current = setTimeout(() => {
      if (!isEnabledRef.current) return;
      start();
    }, restartDelay);
  }, [restartDelay, start, stop]);

  useEffect(() => {
    if (isEnabled) start();
    else stop();
    return stop;
  }, [isEnabled, start, stop]);

  return { start, stop, restart, isPlaying: isPlayingRef.current };
};
