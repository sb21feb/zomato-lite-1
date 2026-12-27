'use client'

import { useEffect, useState, FormEvent } from 'react'
import Link from 'next/link'

const Star = ({ rating }: { rating: number }) => (
  <div className="flex items-baseline gap-1">
    {[1, 2, 3, 4, 5].map(n => (
      <span key={n} className={n <= rating ? 'text-[#d97706]' : 'text-[#e2e8f0]'}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      </span>
    ))}
  </div>
)

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

interface Restaurant {
  id: number
  name: string
  cuisine: string
  area: string
  averageRating?: number | null
  totalReviews?: number
  latestReview?: { comment: string; rating: number; createdAt: string } | null
}

export default function Home() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([])
  const [loading, setLoading] = useState(true)
  const [name, setName] = useState('')
  const [cuisine, setCuisine] = useState('')
  const [area, setArea] = useState('')
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    fetch('/api/restaurants')
      .then(res => res.json())
      .then(data => {
        if (!cancelled) setRestaurants(data)
        setLoading(false)
      })
      .catch(() => {
        if (!cancelled) setLoading(false)
      })
    return () => { cancelled = true }
  }, [])

  async function handleAdd(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setMessage(null)
    setCreating(true)
    try {
      const res = await fetch('/api/restaurants', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, cuisine, area }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Something went wrong.')
        setCreating(false)
        return
      }
      setMessage(`Added “${name}”!`)
      setName('')
      setCuisine('')
      setArea('')
      setCreating(false)
      setRestaurants(prev => [...prev, { id: data.id, name, cuisine, area }])
    } catch {
      setError('Something went wrong.')
      setCreating(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-[#1a1a1a] font-sans antialiased">
      <div className="max-w-[560px] mx-auto px-6 py-12">
        <header className="mb-12">
          <h1 className="text-[36px] font-medium leading-tight mb-2">Zomato Lite</h1>
          <p className="text-[16px] text-[#666]">
            Write reviews. See restaurants. That’s the whole product.
          </p>
        </header>

        <section className="mb-12">
          <h2 className="text-[20px] font-medium mb-6">Restaurants</h2>
          {loading && (
            <div className="text-[#666]">Loading…</div>
          )}
          {restaurants.length === 0 && !loading && (
            <p className="text-[#666]">No restaurants yet. Add one below.</p>
          )}
          {restaurants.map((r: Restaurant) => (
            <div key={r.id} className="p-5 rounded border border-[#cbd5e1] bg-white mb-4">
              <div className="flex items-baseline gap-2 mb-1">
                <span className="text-[24px] font-medium">{r.averageRating ?? 0}</span>
                <span className="text-[14px] text-[#666]">{r.totalReviews ?? 0} review{
                  r.totalReviews !== 1 ? 's' : ''
                }</span>
              </div>
              <h3 className="text-[18px] font-medium mb-1">{r.name}</h3>
              <p className="text-[14px] text-[#666] mb-3">{r.cuisine} · {r.area}</p>
              <div className="flex gap-3">
                <Link
                  href={`/restaurant/${r.id}`}
                  className="text-sm font-medium text-[#d97706] hover:text-[#b45309] flex items-center gap-1"
                >
                  View →
                </Link>
                <Link
                  href={`/review/${r.id}`}
                  className="text-sm font-medium text-[#d97706] hover:text-[#b45309] flex items-center gap-1"
                >
                  Write a review →
                </Link>
              </div>
              {r.latestReview && (
                <p className="mt-3 text-[13px] text-[#94a3b8]">
                  “{r.latestReview.comment}” — {formatDate(r.latestReview.createdAt)}
                </p>
              )}
            </div>
          ))}
        </section>

        <section className="p-5 rounded border border-[#cbd5e1] bg-white">
          <h2 className="text-[20px] font-medium mb-6">Add a restaurant</h2>
          {error && (
            <div className="mb-4 p-3 rounded text-sm text-[#b00020] bg-[#fdecea] border border-[#f5caca]">
              {error}
            </div>
          )}
          {message && (
            <div className="mb-4 p-3 rounded text-sm text-[#166534] bg-[#f0fdf4] border border-[#bbf7d0]">
              {message}
            </div>
          )}
          <form onSubmit={handleAdd} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Restaurant name</label>
              <input
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Ludhiana Burrito"
                className="w-full rounded border border-[#cbd5e1] bg-white text-[#1a1a1a] px-3 py-2 focus:border-[#d97706] focus:outline-none transition-colors disabled:opacity-60"
                disabled={creating}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Cuisine</label>
              <input
                value={cuisine}
                onChange={e => setCuisine(e.target.value)}
                placeholder="e.g. Indian"
                className="w-full rounded border border-[#cbd5e1] bg-white text-[#1a1a1a] px-3 py-2 focus:border-[#d97706] focus:outline-none transition-colors disabled:opacity-60"
                disabled={creating}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Area</label>
              <input
                value={area}
                onChange={e => setArea(e.target.value)}
                placeholder="e.g. Sector 32"
                className="w-full rounded border border-[#cbd5e1] bg-white text-[#1a1a1a] px-3 py-2 focus:border-[#d97706] focus:outline-none transition-colors disabled:opacity-60"
                disabled={creating}
              />
            </div>
            <button
              type="submit"
              disabled={creating || !name.trim() || !cuisine.trim() || !area.trim()}
              className={`w-full py-3 rounded font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${
                name.trim() && cuisine.trim() && area.trim()
                  ? 'bg-[#d97706] text-white hover:bg-[#b45309]'
                  : 'bg-[#e2e8f0] text-[#94a3b8]'
              }`}
            >
              {creating ? 'Adding…' : 'Add restaurant'}
            </button>
          </form>
        </section>
      </div>
    </main>
  )
}
