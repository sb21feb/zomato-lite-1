import dotenv from 'dotenv';
import { neon } from '@neondatabase/serverless';
import path from 'path';

dotenv.config({ path: path.join(process.cwd(), '.env.local') });

const sql = neon(process.env.DATABASE_URL);

async function main() {
  // Drop existing tables so the script is safe to re-run
  await sql`DROP TABLE IF EXISTS reviews`;
  await sql`DROP TABLE IF EXISTS restaurants`;
  console.log('Dropped existing tables (if any).');

  // Apply schema (matches db/schema.sql exactly)
  await sql`CREATE TABLE restaurants (
    id        SERIAL PRIMARY KEY,
    name      TEXT NOT NULL,
    cuisine   TEXT NOT NULL,
    area      TEXT NOT NULL
  )`;
  await sql`CREATE TABLE reviews (
    id            SERIAL PRIMARY KEY,
    restaurant_id INTEGER NOT NULL REFERENCES restaurants(id),
    rating        INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment       TEXT NOT NULL,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`;
  console.log('Schema applied: restaurants and reviews tables created.');

  // Seed one restaurant: Ludhiana Burrito
  const restaurantResult = await sql`
    INSERT INTO restaurants (name, cuisine, area)
    VALUES ('Ludhiana Burrito', 'Indian', 'Sector 32')
    RETURNING id
  `;
  const restaurantId = restaurantResult[0].id;
  console.log(`Seeded restaurant (id=${restaurantId}): Ludhiana Burrito, Indian, Sector 32`);

  // Seed three reviews, a few days apart
  await sql`
    INSERT INTO reviews (restaurant_id, rating, comment, created_at)
    VALUES
      (${restaurantId}, 5, 'Paneer burrito is unreal', NOW() - INTERVAL '8 days'),
      (${restaurantId}, 4, 'Good, but slow service', NOW() - INTERVAL '6 days'),
      (${restaurantId}, 4, 'Solid. Would repeat.', NOW() - INTERVAL '2 days')
  `;
  console.log('Seeded 3 reviews for Ludhiana Burrito.');

  // Show the rows it created
  const restaurants = await sql`SELECT * FROM restaurants`;
  const reviews = await sql`SELECT * FROM reviews ORDER BY created_at`;

  console.log('\n--- restaurants ---');
  console.table(restaurants);
  console.log('\n--- reviews ---');
  console.table(reviews);
}

main().catch(err => {
  console.error('Setup failed:', err.message);
  process.exit(1);
});
