/* eslint-disable react-hooks/refs -- counting renders means reading a ref during render, on purpose */
import { useRef } from 'react'

// Counts how many times a component function has run (used on the /performance demo page)
export default function useRenderCount() {
  const count = useRef(0)
  count.current += 1
  return count.current
}
