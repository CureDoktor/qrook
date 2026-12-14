"use client";

import { useState } from "react";

/** Direction of the last change to `value`: 1 when it grew, -1 when it shrank. `grew` is true only on the render where it increased. */
export function useDirection(value: number) {
  const [prev, setPrev] = useState(value);
  const [dir, setDir] = useState<1 | -1>(1);
  const [grew, setGrew] = useState(false);
  if (value !== prev) {
    setDir(value > prev ? 1 : -1);
    setGrew(value > prev);
    setPrev(value);
  }
  return { dir, grew };
}
