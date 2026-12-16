CREATE TABLE users(
    user_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email VARCHAR UNIQUE NOT NULL,
    password_hash VARCHAR NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE books(
    book_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title VARCHAR NOT NULL,
    author VARCHAR NOT NULL,
    cover_url VARCHAR,
    isbn VARCHAR UNIQUE
); 

CREATE TABLE reviews(
    review_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    book_id BIGINT REFERENCES books(book_id) ON DELETE CASCADE NOT NULL,
    user_id BIGINT REFERENCES users(user_id) ON DELETE CASCADE NOT NULL,
    slug VARCHAR UNIQUE NOT NULL,
    title VARCHAR NOT NULL,
    content TEXT,
    status VARCHAR NOT NULL DEFAULT 'DRAFT' CHECK(status IN('DRAFT' , 'PUBLISHED')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    published_at TIMESTAMPTZ
);

CREATE TABLE subscribers(
    sub_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email VARCHAR NOT NULL UNIQUE,
    notify_new_reviews BOOLEAN DEFAULT FALSE,
    notify_user_signup BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_reviews_book_id ON reviews(book_id);
CREATE INDEX idx_reviews_user_id ON reviews(user_id);
