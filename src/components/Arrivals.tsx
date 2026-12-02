"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Marks [data-arrive] elements the first time they scroll into view; CSS plays the staggered rise.
export function Arrivals() {
  const pathname = usePathname();
  useEffect(() => {
    document.documentElement.classList.add("arrivals"); // tells the inline script not to unhide everything
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in");
      observer.unobserve(entry.target);
    }), { threshold: 0.15 });
    document.querySelectorAll("[data-arrive]:not(.in)").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pathname]);
  return null;
}
