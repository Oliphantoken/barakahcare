"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

const slides = [
  {
    image: null,
    title: "Find practical help when you need it.",
    text: "Women helping women with everyday life — across backgrounds and beliefs.",
  },
  {
    image: null,
    title: "Ask for what you need.",
    text: "Describe your request, choose paid, volunteering or trading offer, and review offers on your terms.",
  },
  {
    image: null,
    title: "Your skills. Your time. Your choice.",
    text: "Offer a paid or trading service, or just a little of your time. One account lets you do all of them.",
  },
];

const AUTOPLAY_MS = 3000;

export default function LandingSlides() {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (paused || reduceMotion) return;

    const intervalId = setInterval(() => {
      setCurrent((index) => (index + 1) % slides.length);
    }, AUTOPLAY_MS);

    return () => clearInterval(intervalId);
  }, [paused]);

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {/* All slides share one grid cell, so the height never jumps */}
      <div className="grid">
        {slides.map((slide, index) => (
          <div
            key={slide.title}
            aria-hidden={index !== current}
            className={`col-start-1 row-start-1 flex flex-col transition-opacity duration-500 ${
              index === current ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
          >
            <div className="flex h-60 items-center justify-center">
              {slide.image ? (
                <Image
                  src={slide.image}
                  alt=""
                  width={400}
                  height={300}
                  priority={index === 0}
                  className="h-full w-auto object-contain"
                />
              ) : (
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <span className="badge-accepted px-4 py-2">Paid service</span>
                  <span className="badge-pending px-4 py-2">A little time</span>
                  <span className="badge-todo px-4 py-2">One account</span>
                </div>
              )}
            </div>

            <h1 className="mt-8">{slide.title}</h1>
            <p className="lead mt-3">{slide.text}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex gap-2" role="tablist" aria-label="Slides">
        {slides.map((slide, index) => (
          <button
            key={slide.title}
            type="button"
            role="tab"
            aria-selected={index === current}
            aria-label={`Show slide ${index + 1}`}
            onClick={() => setCurrent(index)}
            className={`h-1.5 rounded-full transition-all ${
              index === current ? "w-6 bg-brand" : "w-1.5 bg-line"
            }`}
          />
        ))}
      </div>
    </div>
  );
}