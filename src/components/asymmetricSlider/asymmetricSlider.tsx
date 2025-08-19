import { imgSlide } from "@/types/imgSlide"
import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "motion/react"
import { useAutoplay } from "@/hooks/useAutoplay";
import { useScreenWidth } from "@/hooks/useScreenWidth";
import { slideAnimations } from "@/utilities/slideAnimations";
import { useSliderIndexes } from "@/hooks/useSliderIndexes"

import type { SliderIndexesChange } from "@/hooks/useSliderIndexes";

type AsymmetricSliderProps = {
  slides : imgSlide[]
}

const AsymmetricSlider = ({ slides } : AsymmetricSliderProps) => {
  const [imagesLoaded, setImagesLoaded] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [isPageVisible, setIsPageVisible] = useState(true);

  const containerRef = useRef<HTMLUListElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const slideRefs = useRef<(HTMLLIElement | null)[]>([]);
  const screenWidth = useScreenWidth();


  const { ...anim } = slideAnimations;

  const NUMBER_SLIDES = slides.length;
  const INTERSECTION_THRESHOLD = 0.3;
  const AUTOPLAY_ANIM_DELAY = 1500;
  const AUTOPLAY_RESTART_DELAY = 500;

  const shouldAutoplay = isVisible &&
                         imagesLoaded === slides.length &&
                         screenWidth > 0 &&
                         isPageVisible;

  const handleNextAnimation = useCallback(({ current, next }: SliderIndexesChange) => {
    const prevSmallSlide = slideRefs.current[current.small];
    const newSmallSlide = slideRefs.current[next.small];
    const newBigSlide = slideRefs.current[next.big];

    slideRefs.current.forEach((slide) => {
      if (!slide) return;
      anim.moveToOffscreenRight(slide, screenWidth, { instant: true });
    });

    if (prevSmallSlide) anim.moveToHiddenLeft(prevSmallSlide);
    if (newSmallSlide) anim.moveToSmallPosition(newSmallSlide);
    if (newBigSlide) anim.moveToBigPosition(newBigSlide, screenWidth);
  }, [screenWidth, anim]);

  const handlePrevAnimation = useCallback(({ current, next }: SliderIndexesChange) => {
    const prevBigSlide = slideRefs.current[current.big];
    const newSmallSlide = slideRefs.current[next.small];
    const newBigSlide = slideRefs.current[next.big];

    slideRefs.current.forEach((slide) => {
      if (!slide) return;
      anim.moveToHiddenLeft(slide, { instant: true });
    });

    if (prevBigSlide) anim.moveToOffscreenRight(prevBigSlide, screenWidth);
    if (newBigSlide) anim.moveToBigPosition(newBigSlide, screenWidth);
    if (newSmallSlide) anim.moveToSmallPosition(newSmallSlide);
  }, [screenWidth, anim]);

  const { smallActiveIndex, bigActiveIndex, goToNext, goToPrev } = useSliderIndexes(NUMBER_SLIDES, {
    onNext: handleNextAnimation,
    onPrev: handlePrevAnimation
  });

  const { stop: stopAutoplay, restart: restartAutoplay } = useAutoplay({
    animDelay: AUTOPLAY_ANIM_DELAY,
    restartDelay: AUTOPLAY_RESTART_DELAY,
    isEnabled: shouldAutoplay,
    onNext: goToNext
  });

  const handleClickNext = useCallback(() => {
    stopAutoplay();
    goToNext();

    setTimeout(() => {
      if (isPageVisible) {
        restartAutoplay();
      }
    }, AUTOPLAY_RESTART_DELAY);
  }, [goToNext, stopAutoplay, restartAutoplay, isPageVisible]);

  const handleClickPrev = useCallback(() => {
    stopAutoplay();
    goToPrev();

    setTimeout(() => {
      if (isPageVisible) {
        restartAutoplay();
      }
    }, AUTOPLAY_RESTART_DELAY);
  }, [goToPrev, stopAutoplay, restartAutoplay, isPageVisible]);

  const init = useCallback(() => {
    slideRefs.current.forEach((slide, index) => {
      if (!slide) return;

      if (index === smallActiveIndex) {
        anim.moveToSmallPosition(slide)
      }
      else if (index === bigActiveIndex) {
        anim.moveToBigPosition(slide, screenWidth)
      }
      else {
        anim.moveToOffscreenRight(slide, screenWidth)
      }
    });
  }, [smallActiveIndex, bigActiveIndex, screenWidth, anim]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsPageVisible(!document.hidden);

      if (!isPageVisible) {
        stopAutoplay();
      } else if (isVisible && imagesLoaded === slides.length && screenWidth) {
        restartAutoplay();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isVisible, imagesLoaded, slides.length, screenWidth, isPageVisible, stopAutoplay, restartAutoplay]);

  useEffect(() => {
    if (!sectionRef.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      {
        threshold: INTERSECTION_THRESHOLD,
        rootMargin: '0px'
      }
    );

    observer.observe(sectionRef.current);

    return () => {
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!screenWidth) return;
    if (imagesLoaded !== slides.length) return;
    init();
  }, [imagesLoaded, screenWidth, slides.length]);

  return (
    <section ref={sectionRef} className="relative" aria-label="Slider of images">
      <header></header>
      <menu className="absolute z-10 flex items-center justify-between w-full h-full">
        <li className="flex-1 w-full h-full opacity-50"><button className="w-full h-full cursor-w-resize" onClick={handleClickPrev}><span className="sr-only">Go to prev</span></button></li>
        <li className="flex-1 w-full h-full opacity-50"><button className="w-full h-full cursor-e-resize" onClick={handleClickNext}><span className="sr-only">Go to next</span></button></li>
      </menu>
      <ul className="relative flex items-end h-screen overflow-hidden" ref={containerRef}>
        {slides.map((slide, index) => (
          <motion.li key={index} ref={(el) => { slideRefs.current[index] = el; }} className="absolute bottom-0 right-[-100%] max-h-screen aspect-[0.76] shrink-0 overflow-hidden items-end origin-bottom-left">
            <img src={slide.src} alt={slide.alt} onLoad={() => setImagesLoaded((prevNbImgLoaded) => prevNbImgLoaded + 1)} className="object-fill" />
          </motion.li>
        ))}
      </ul>
    </section>
  )
}

export default AsymmetricSlider
