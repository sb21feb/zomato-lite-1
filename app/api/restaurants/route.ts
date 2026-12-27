import { neon } from '@neondatabase/serverless';
import { NextResponse } from 'next/server';

const sql = neon(process.env.DATABASE_URL!);

export async function GET() {
  const restaurants = await sql`SELECT * FROM restaurants ORDER BY id`;
  return NextResponse.json(restaurants);
}

export async function POST(request: Request) {
  let body: { name?: unknown; cuisine?: unknown; area?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const { name, cuisine, area } = body;

  if (typeof name !== 'string' || name.trim() === '') {
    return NextResponse.json({ error: 'Restaurant name is required.' }, { status: 400 });
  }
  if (typeof cuisine !== 'string' || cuisine.trim() === '') {
    return NextResponse.json({ error: 'Cuisine is required.' }, { status: 400 });
  }
  if (typeof area !== 'string' || area.trim() === '') {
    return NextResponse.json({ error: 'Area is required.' }, { status: 400 });
  }

  const result = await sql`
    INSERT INTO restaurants (name, cuisine, area)
    VALUES (${name.trim()}, ${cuisine.trim()}, ${area.trim()})
    RETURNING id
  `;

  return NextResponse.json({ success: true, id: result[0].id }, { status: 201 });
}
