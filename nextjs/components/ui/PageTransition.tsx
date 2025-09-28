"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export default function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [inState, setInState] = useState(false);
  useEffect(() => {
    setInState(false);
    const id = requestAnimationFrame(() => setInState(true));
    return () => cancelAnimationFrame(id);
  }, [pathname]);
  return <div key={pathname} className={`page-transition ${inState ? "is-in" : ""}`}>{children}</div>;
}

