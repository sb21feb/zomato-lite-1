import { neon } from '@neondatabase/serverless';
import { NextResponse } from 'next/server';

const sql = neon(process.env.DATABASE_URL!);

export async function POST(request: Request) {
  const raw = await request.text();
  let body: { restaurantId?: unknown; rating?: unknown; comment?: unknown };
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: `Invalid JSON body. Raw: ${raw}` }, { status: 400 });
  }

  const { restaurantId, rating, comment } = body;

  // 1. rating must be a whole number between 1 and 5
  if (typeof rating !== 'number' || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return NextResponse.json(
      { error: 'Rating must be a whole number between 1 and 5.' },
      { status: 400 }
    );
  }

  // 2. comment must be a non-empty string after trimming whitespace
  if (typeof comment !== 'string' || comment.trim() === '') {
    return NextResponse.json({ error: 'Comment must not be empty.' }, { status: 400 });
  }

  // 3. restaurantId must refer to a restaurant that actually exists
  const restaurant = await sql`SELECT id FROM restaurants WHERE id = ${restaurantId}`;
  if (restaurant.length === 0) {
    return NextResponse.json({ error: 'Restaurant does not exist.' }, { status: 400 });
  }

  // Insert exactly one row
  const result = await sql`
    INSERT INTO reviews (restaurant_id, rating, comment)
    VALUES (${restaurantId}, ${rating}, ${comment.trim()})
    RETURNING id
  `;

  return NextResponse.json({ success: true, reviewId: result[0].id }, { status: 201 });
}
