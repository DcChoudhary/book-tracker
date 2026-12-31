import type * as z from 'zod'

import type { bookSchema, bookStatusSchema } from '../features/books/bookSchemas'

// The schemas are the single source of truth: these types are derived, never hand-written,
// so the compile-time type and the runtime check cannot drift apart.
export type BookStatus = z.output<typeof bookStatusSchema>
export type Book = z.output<typeof bookSchema>


// What the client sends when creating a book
export type BookParams = Pick<Book, 'title' | 'author'| 'status' | 'rating'>

// Any subset of the creatable fields.
export type UpdateBookParams = Partial<BookParams>


export type DeleteBookFn = (book: Book) => Promise<void>
export type EditBookFn = (book: Book) => Promise<void>
export type CreateBookFn = (book: BookParams) => Promise<void>