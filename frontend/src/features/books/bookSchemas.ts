import * as z from 'zod'

// Mirror the Rails enum in the api/app/models/book.rb. If the API adds a status, parsing a
// book that has it fails loudly at the boundary instead of leaking into the app.
export const bookStatusSchema = z.enum(['want_to_read', 'in_progress', 'on_hold', 'complete'])

// Rails serializes decimal columns as strings("0.0"). COnvert once, here, so the rest of 
// the app can rely on the real number.
const ratingSchema = z.string().transform(Number).pipe(z.number().finite())

export const bookSchema = z.object({
  id: z.number(),
  title: z.string(),
  author: z.string(),
  status: bookStatusSchema,
  rating: ratingSchema,
  create_at: z.string(),
  updated_at: z.string(),
  user_id: z.number(),
})

export const booksSchema = z.array(bookSchema)