"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

export default function InvisibleAdminTrigger() {
  const [count, setCount] = useState(0);
  const startRef = useRef<number | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (count >= 5) {
      router.push("/admin");
      setCount(0);
      startRef.current = null;
    }
  }, [count, router]);

  function handleClick() {
    const now = Date.now();
    if (!startRef.current || now - startRef.current > 7000) {
      startRef.current = now;
      setCount(1);
    } else {
      setCount((c) => c + 1);
    }
  }

  return (
    <button
      aria-label="Admin access"
      title=" "
      onClick={handleClick}
      className="fixed bottom-2 right-2 h-10 w-10 opacity-0 focus:opacity-100 focus:outline-none"
      tabIndex={0}
    />
  );
}

