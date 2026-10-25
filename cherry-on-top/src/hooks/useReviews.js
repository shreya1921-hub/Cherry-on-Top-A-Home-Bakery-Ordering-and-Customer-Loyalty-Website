import { useMemo } from 'react'
import useFetch from './useFetch.js'
import { sampleReviews } from '../data/sampleReviews.js'

// Approved real feedback (verified) + sample reviews, newest verified first
export default function useReviews() {
  const { data, loading, error, retry } = useFetch('/feedback?status=approved&_sort=createdAt&_order=desc')

  const reviews = useMemo(() => {
    const real = (data ?? []).map((f) => ({
      id: `f${f.id}`, name: f.customerName, rating: f.rating, text: f.comment, photos: f.photos, verified: true,
    }))
    return [...real, ...sampleReviews]
  }, [data])

  return { reviews, loading, error, retry }
}
