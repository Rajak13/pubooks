export interface Book {
  book_id: string;
  title: string;
  author: string;
  cover_url?: string | null;
  isbn?: string | null;
}

export interface Review{
  book_id: string;
  review_id: string;
  title: string;
  slug: string;
  status: string;
}