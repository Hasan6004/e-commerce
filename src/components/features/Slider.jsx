"use client";

import React, { useState, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const Slider = ({ children }) => {
  const slides = React.Children.toArray(children);
  const [currentIndex, setCurrentIndex] = useState(0);
  const slidesLengthRef = useRef(slides.length);
  slidesLengthRef.current = slides.length;

  const handleNext = () => {
    const len = slidesLengthRef.current;
    if (len <= 1) return;
    setCurrentIndex((curr) => (curr >= len - 1 ? 0 : curr + 1));
  };

  const handlePrev = () => {
    const len = slidesLengthRef.current;
    if (len <= 1) return;
    setCurrentIndex((curr) => (curr === 0 ? len - 1 : curr - 1));
  };

  const handleJump = (i) => {
    setCurrentIndex(i);
  };

  useEffect(() => {
    const interval = setInterval(() => {
      const len = slidesLengthRef.current;
      if (len <= 1) return;
      setCurrentIndex((curr) => (curr >= len - 1 ? 0 : curr + 1));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div dir="ltr" className="relative overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-md">
      <div
        className="flex transition-transform duration-500 ease-out"
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {slides.map((child, index) => (
          <div key={index} className="w-full flex-shrink-0">
            {child}
          </div>
        ))}
      </div>

      {/* Subtle bottom gradient for indicator contrast */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/35 to-transparent" />

      {/* Navigation Arrows */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-between px-3 sm:px-4">
        <button
          type="button"
          aria-label="اسلاید قبلی"
          className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-black shadow-md backdrop-blur-sm transition hover:bg-white hover:scale-105 cursor-pointer"
          onClick={handlePrev}
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          aria-label="اسلاید بعدی"
          className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-black shadow-md backdrop-blur-sm transition hover:bg-white hover:scale-105 cursor-pointer"
          onClick={handleNext}
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Modern Pill Indicators */}
      <div className="absolute bottom-3.5 left-0 right-0 flex items-center justify-center gap-2">
        {slides.map((_, i) => (
          <button
            type="button"
            aria-label={`اسلاید ${i + 1}`}
            key={i}
            className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
              i === currentIndex
                ? "w-6 bg-white shadow-sm"
                : "w-2 bg-white/60 hover:bg-white/85"
            }`}
            onClick={() => handleJump(i)}
          />
        ))}
      </div>
    </div>
  );
};

export default Slider;
