"use client";

import { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import { getItem, setItem } from "@/lib/storage";

export function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((prev: T) => T)) => void] {
  const [stored, setStored] = useState<T>(initialValue);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setStored(getItem<T>(key, initialValue));
    setMounted(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      setStored((prev) => {
        const next = typeof value === "function" ? (value as (p: T) => T)(prev) : value;
        const ok = setItem(key, next);
        if (!ok) toast.error("Couldn't save — storage may be full.");
        return next;
      });
    },
    [key]
  );

  return [mounted ? stored : initialValue, setValue];
}
