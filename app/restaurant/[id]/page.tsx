'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

const Star = ({ rating }: { rating: number }) => (
  <div className="flex items-baseline gap-1">
    {[1, 2, 3, 4, 5].map(n => (
      <span key={n} className={n <= rating ? 'text-[#d97706]' : 'text-[#e2e8f0]'}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      </span>
    ))}
  </div>
)

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

export default function RestaurantPage({ params }: { params: Promise<{ id: string }> }) {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    let cancelled = false
    params.then(p => {
      if (cancelled) return
      fetch(`/api/restaurants/${p.id}`)
        .then(res => {
          if (!res.ok) throw new Error('Not found')
          return res.json()
        })
        .then(data => {
          if (!cancelled) {
            setData(data)
            setLoading(false)
          }
        })
        .catch(() => {
          if (!cancelled) {
            setNotFound(true)
            setLoading(false)
          }
        })
    })
    return () => { cancelled = true }
  }, [])

  if (loading) {
    return (
      <main className="min-h-screen bg-[#fbfaf7] text-[#1a1a1a] font-sans antialiased flex items-center justify-center">
        <p className="text-[#666]">Loading…</p>
      </main>
    )
  }

  if (notFound) {
    return (
      <main className="min-h-screen bg-[#fbfaf7] text-[#1a1a1a] font-sans antialiased flex items-center justify-center">
        <p className="text-[#666]">Restaurant not found.</p>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-[#1a1a1a] font-sans antialiased">
      <div className="max-w-[560px] mx-auto px-6 py-12">
        <nav className="mb-10">
          <Link href="/" className="text-[13px] text-[#666] hover:text-[#000]">
            &larr; Back to all restaurants
          </Link>
        </nav>

        <div className="p-6 rounded border border-[#cbd5e1] bg-white mb-10">
          <div className="flex items-baseline gap-2 mb-3">
            <span className="text-[48px] font-medium">{data.averageRating ?? 0}</span>
            <span className="text-[16px] text-[#666]">{data.totalReviews} review{data.totalReviews !== 1 ? 's' : ''}</span>
          </div>
          <h1 className="text-[30px] font-medium leading-tight mb-1">{data.name}</h1>
          <p className="text-[16px] text-[#666]">{data.cuisine} · {data.area}</p>
        </div>

        {data.latestReview && (
          <section className="mb-10 p-5 rounded border border-[#cbd5e1] bg-white">
            <p className="text-[12px] font-medium text-[#666] uppercase tracking-wider mb-2">Latest review</p>
            <p className="text-[20px] font-medium mb-2">{data.latestReview.comment}</p>
            <Star rating={data.latestReview.rating} />
            <p className="text-[13px] text-[#94a3b8] mt-2">{formatDate(data.latestReview.createdAt)}</p>
          </section>
        )}

        {data.reviews.length > 0 && (
          <section>
            <h2 className="text-[18px] font-medium mb-4">All reviews</h2>
            {data.reviews.map((review: any) => (
              <div key={review.id} className="p-4 rounded border border-[#cbd5e1] bg-white mb-3">
                <p className="text-[16px] mb-2">{review.comment}</p>
                <Star rating={review.rating} />
                <p className="text-[13px] text-[#94a3b8] mt-1">{formatDate(review.createdAt)}</p>
              </div>
            ))}
          </section>
        )}

        {!data.latestReview && data.totalReviews === 0 && (
          <section className="p-6 rounded border border-[#cbd5e1] bg-[#f5f5f0] mb-10">
            <p className="text-[16px] text-[#666] mb-4">No reviews yet. Be the first to share your experience.</p>
            <Link href={`/review/${data.id}`} className="text-sm font-medium text-[#d97706] hover:text-[#b45309]">
              Write a review &rarr;
            </Link>
          </section>
        )}

        <div className="mt-10">
          <Link href={`/review/${data.id}`} className="text-sm font-medium text-[#d97706] hover:text-[#b45309]">
            Write a review &rarr;
          </Link>
        </div>
      </div>
    </main>
  )
}
