'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

const Star = ({ value, selected, onClick }: { value: number; selected: boolean; onClick: () => void }) => (
  <button
    type="button"
    onClick={onClick}
    className={`w-8 h-8 rounded flex items-center justify-center transition-colors ${
      selected
        ? 'bg-[#d97706] text-white'
        : 'bg-white text-[#cbd5e1] border border-[#cbd5e1] hover:bg-[#d97706] hover:text-white hover:border-[#d97706]'
    }`}
    aria-label={`Rate ${value} stars`}
    aria-pressed={selected}
  >
    {selected ? (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    ) : (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    )}
  </button>
)

export default function ReviewPage({ params }: { params: Promise<{ restaurantId: string }> }) {
  const router = useRouter()
  const [restaurantId, setRestaurantId] = useState<string>('')
  const [restaurantName, setRestaurantName] = useState<string>('')
  const [rating, setRating] = useState<number | null>(null)
  const [comment, setComment] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let cancelled = false
    params.then(p => {
      if (cancelled) return
      setRestaurantId(p.restaurantId)
      fetch(`/api/restaurants/${p.restaurantId}`)
        .then(res => res.json())
        .then(data => {
          if (!cancelled) setRestaurantName(data.name || 'Restaurant')
        })
    })
    return () => { cancelled = true }
  }, [])

  const canSubmit = rating !== null && comment.trim() !== ''

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ restaurantId: Number(restaurantId), rating, comment: comment.trim() }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Something went wrong.')
        setSubmitting(false)
        return
      }
      router.push(`/restaurant/${restaurantId}`)
    } catch {
      setError('Something went wrong.')
      setSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-[#1a1a1a] font-sans antialiased">
      <div className="max-w-[560px] mx-auto px-6 py-12">
        <nav className="mb-10">
          <Link href="/" className="text-[13px] text-[#666] hover:text-[#000]">
            &larr; Back to all restaurants
          </Link>
        </nav>
        <h1 className="text-[30px] font-medium leading-tight mb-2">Write a review</h1>
        <p className="text-[18px] text-[#666] mb-8">{restaurantName}</p>

        {error && (
          <div className="mb-6 p-3 rounded text-sm text-[#b00020] bg-[#fdecea] border border-[#f5caca]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-3">Your rating</label>
            <div className="flex gap-2" role="radiogroup" aria-label="Star rating">
              {[1, 2, 3, 4, 5].map(n => (
                <Star
                  key={n}
                  value={n}
                  selected={rating !== null && n <= rating}
                  onClick={() => setRating(n)}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-3">Your comment</label>
            <textarea
              value={comment}
              onChange={e => setComment(e.target.value)}
              rows={4}
              className="w-full min-h-[100px] rounded border border-[#cbd5e1] bg-white text-[#1a1a1a] px-3 py-2 focus:border-[#d97706] focus:outline-none transition-colors"
              placeholder="Tell us about your experience…"
            />
          </div>

          <button
            type="submit"
            disabled={!canSubmit || submitting}
            className={`w-full py-3 rounded font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${
              canSubmit
                ? 'bg-[#d97706] text-white hover:bg-[#b45309]'
                : 'bg-[#e2e8f0] text-[#94a3b8]'
            }`}
          >
            {submitting ? 'Submitting…' : 'Submit review'}
          </button>
        </form>
      </div>
    </main>
  )
}
