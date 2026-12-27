import { neon } from '@neondatabase/serverless';
import { NextResponse } from 'next/server';

const sql = neon(process.env.DATABASE_URL!);

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const numericId = Number(id);

  const restaurant = await sql`SELECT * FROM restaurants WHERE id = ${numericId}`;
  if (restaurant.length === 0) {
    return NextResponse.json({ error: 'Restaurant not found.' }, { status: 404 });
  }

  // All reviews for this restaurant, newest first
  const reviews = await sql`
    SELECT * FROM reviews WHERE restaurant_id = ${numericId} ORDER BY created_at DESC
  `;

  const totalReviews = reviews.length;

  // averageRating from AVG(rating), rounded to one decimal place
  const stats = await sql`
    SELECT ROUND(AVG(rating)::numeric, 1) as average_rating
    FROM reviews
    WHERE restaurant_id = ${numericId}
  `;
  const averageRating = totalReviews > 0 ? Number(stats[0].average_rating) : null;

  // latestReview is the newest by created_at
  const latestReview = totalReviews > 0 ? reviews[0] : null;

  // reviews = every review except the latest, newest first
  const olderReviews = totalReviews > 0 ? reviews.slice(1) : [];

  return NextResponse.json({
    id: restaurant[0].id,
    name: restaurant[0].name,
    cuisine: restaurant[0].cuisine,
    area: restaurant[0].area,
    averageRating,
    totalReviews,
    latestReview: latestReview
      ? {
          id: latestReview.id,
          rating: latestReview.rating,
          comment: latestReview.comment,
          createdAt: latestReview.created_at,
        }
      : null,
    reviews: olderReviews.map((r) => ({
      id: r.id,
      rating: r.rating,
      comment: r.comment,
      createdAt: r.created_at,
    })),
  });
}
