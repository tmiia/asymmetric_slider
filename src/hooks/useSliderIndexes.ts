import { useCallback, useState } from "react";

type IndexPair = {
  small: number;
  big: number;
};

export type SliderIndexesChange = {
  current: IndexPair;
  next: IndexPair;
};

type SliderCallbacks = {
  onNext?: (change: SliderIndexesChange) => void;
  onPrev?: (change: SliderIndexesChange) => void;
};

export const useSliderIndexes = (nbSlides : number, { onNext, onPrev }: SliderCallbacks = {}) => {
  const [indexes, setIndexes] = useState({
    small: 0,
    big: nbSlides > 1 ? 1 : 0
  });

  const goToNext = useCallback(() => {
    if (nbSlides < 2) return;

    const currentSmall = indexes.small;
    const currentBig = indexes.big;
    const newSmall = (currentSmall + 1) % nbSlides;
    const newBig = (newSmall + 1) % nbSlides;

    if (onNext) {
      onNext({
        current: { small: currentSmall, big: currentBig },
        next: { small: newSmall, big: newBig }
      });
    }

    setIndexes({ small: newSmall, big: newBig });
  }, [indexes.small, indexes.big, nbSlides, onNext]);

  const goToPrev = useCallback(() => {
    if (nbSlides < 2) return;

    const currentSmall = indexes.small;
    const currentBig = indexes.big;
    const newBig = (currentBig - 1 + nbSlides) % nbSlides;
    const newSmall = (newBig - 1 + nbSlides) % nbSlides;

    if (onPrev) {
      onPrev({
        current: { small: currentSmall, big: currentBig },
        next: { small: newSmall, big: newBig }
      });
    }

    setIndexes({ small: newSmall, big: newBig });
  }, [indexes.small, indexes.big, nbSlides, onPrev]);

  return {
    smallActiveIndex: indexes.small,
    bigActiveIndex: indexes.big,
    goToNext,
    goToPrev
  };
};
