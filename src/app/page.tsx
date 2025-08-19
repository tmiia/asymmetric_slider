'use client'
import Image from "next/image";
import AsymetricSlider from "@/components/asymmetricSlider/asymmetricSlider";
import { imgSlide } from "@/types/imgSlide";

export default function Home() {

  const listSliderImg: imgSlide[] = [
  {
    src: "https://picsum.photos/seed/philippines/1080/1920",
    alt: "random picture for test"
  },
  {
    src: "https://picsum.photos/seed/tailand/1080/1920",
    alt: "random picture for test"
  },
  {
    src: "https://picsum.photos/seed/japan/1080/1920",
    alt: "random picture for test"
  },
  {
    src: "https://picsum.photos/seed/china/1080/1920",
    alt: "random picture for test"
  },
  {
    src: "https://picsum.photos/seed/asia/1080/1920",
    alt: "random picture for test"
  }
]

  return (
    <>
      <AsymetricSlider slides={listSliderImg} />
    </>
  );
}
