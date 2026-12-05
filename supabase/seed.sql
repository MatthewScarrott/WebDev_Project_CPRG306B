/*
 * File:        supabase/seed.sql
 * Author:      Matthew
 * Date:        December 1, 2026
 * Project:     BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 *
 * Description:
 * This script fills the books table with 48 sample books so browsing, search, the genre
 * filter and the dashboard have real data to show during development and the demo.
 * Input: it is run once in the Supabase SQL Editor, after schema.sql has finished.
 * Processing: it inserts six books in each of eight genres, each with a price, stock level,
 * ISBN, page count, publication date and a short description written for this project.
 * Output: 48 rows in public.books. Cover images are loaded from Open Library by ISBN;
 * an admin can replace any cover later through the Manage Books page.
 */

insert into public.books
  (title, author, genre, description, price, stock, isbn, page_count, published_date, cover_url)
select
  title, author, genre, description, price, stock, isbn, page_count, published_date::date,
  'https://covers.openlibrary.org/b/isbn/' || isbn || '-L.jpg'
from (values
  -- Fantasy
  ('The Hobbit', 'J.R.R. Tolkien', 'Fantasy', 'A home-loving hobbit is swept into a quest with thirteen dwarves to reclaim their mountain from a dragon.', 14.99, 25, '9780547928227', 300, '1937-09-21'),
  ('Harry Potter and the Sorcerer''s Stone', 'J.K. Rowling', 'Fantasy', 'An orphaned boy learns he is a wizard and begins his first year at a school of magic.', 10.99, 40, '9780590353427', 309, '1997-06-26'),
  ('A Game of Thrones', 'George R.R. Martin', 'Fantasy', 'Noble families scheme and fight for control of the Iron Throne while an ancient threat stirs in the north.', 11.99, 18, '9780553593716', 835, '1996-08-01'),
  ('The Name of the Wind', 'Patrick Rothfuss', 'Fantasy', 'A legendary figure tells the true story of his childhood, his years at a university of magic, and his search for answers.', 12.99, 15, '9780756404741', 722, '2007-03-27'),
  ('Mistborn: The Final Empire', 'Brandon Sanderson', 'Fantasy', 'A street thief with rare metal-based powers joins a crew planning to overthrow an immortal emperor.', 10.99, 20, '9780765350381', 672, '2006-07-17'),
  ('The Way of Kings', 'Brandon Sanderson', 'Fantasy', 'On a storm-battered world, a soldier, a scholar and a highprince are drawn toward an ancient conflict.', 13.99, 12, '9780765365279', 1007, '2010-08-31'),

  -- Science Fiction
  ('Dune', 'Frank Herbert', 'Science Fiction', 'The heir of a noble house is betrayed on a desert planet that holds the most valuable substance in the universe.', 12.99, 30, '9780441172719', 896, '1965-08-01'),
  ('Ender''s Game', 'Orson Scott Card', 'Science Fiction', 'A gifted child is trained through battle-school games to lead humanity against an alien enemy.', 9.99, 22, '9780812550702', 324, '1985-01-15'),
  ('The Martian', 'Andy Weir', 'Science Fiction', 'Stranded alone on Mars, an astronaut uses science and stubborn humour to stay alive until rescue.', 11.99, 28, '9780553418026', 387, '2014-02-11'),
  ('Project Hail Mary', 'Andy Weir', 'Science Fiction', 'A science teacher wakes up on a spaceship with no memory and a mission to save Earth.', 18.99, 20, '9780593135204', 496, '2021-05-04'),
  ('Neuromancer', 'William Gibson', 'Science Fiction', 'A burned-out hacker is hired for one last job in a neon-lit future of cyberspace and artificial intelligence.', 10.99, 10, '9780441569595', 271, '1984-07-01'),
  ('The Left Hand of Darkness', 'Ursula K. Le Guin', 'Science Fiction', 'An envoy to an icy planet must understand a society whose people have no fixed gender.', 10.99, 9, '9780441478125', 304, '1969-03-01'),

  -- Mystery & Thriller
  ('The Girl with the Dragon Tattoo', 'Stieg Larsson', 'Mystery & Thriller', 'A journalist and a brilliant hacker investigate a decades-old disappearance in a wealthy Swedish family.', 11.99, 16, '9780307454546', 644, '2005-08-01'),
  ('Gone Girl', 'Gillian Flynn', 'Mystery & Thriller', 'When a wife vanishes on her anniversary, her husband becomes the prime suspect in a twisting marriage story.', 12.99, 21, '9780307588371', 432, '2012-06-05'),
  ('The Da Vinci Code', 'Dan Brown', 'Mystery & Thriller', 'A symbologist follows clues hidden in famous artworks after a murder at the Louvre.', 10.99, 24, '9780307474278', 597, '2003-03-18'),
  ('And Then There Were None', 'Agatha Christie', 'Mystery & Thriller', 'Ten strangers invited to an island are accused of past crimes and begin to die one by one.', 9.99, 19, '9780062073488', 264, '1939-11-06'),
  ('The Silent Patient', 'Alex Michaelides', 'Mystery & Thriller', 'A therapist becomes obsessed with uncovering why a famous painter shot her husband and never spoke again.', 12.99, 17, '9781250301697', 336, '2019-02-05'),
  ('Big Little Lies', 'Liane Moriarty', 'Mystery & Thriller', 'Three mothers at a seaside school are pulled into secrets that end in a death at trivia night.', 13.99, 11, '9780399167065', 460, '2014-07-29'),

  -- Romance
  ('The Notebook', 'Nicholas Sparks', 'Romance', 'An old man reads a love story from a faded notebook to a woman in a nursing home.', 8.99, 14, '9780446605236', 214, '1996-10-01'),
  ('Me Before You', 'Jojo Moyes', 'Romance', 'A small-town caregiver and the man she looks after change each other''s lives in ways neither expected.', 11.99, 18, '9780143124542', 369, '2012-01-05'),
  ('The Hating Game', 'Sally Thorne', 'Romance', 'Two executive assistants who can''t stand each other compete for the same promotion.', 10.99, 13, '9780062439598', 384, '2016-08-09'),
  ('Outlander', 'Diana Gabaldon', 'Romance', 'A nurse from 1945 is swept back in time to eighteenth-century Scotland.', 12.99, 12, '9780440212560', 850, '1991-06-01'),
  ('Beach Read', 'Emily Henry', 'Romance', 'Two writers with opposite styles agree to swap genres for one summer.', 11.99, 20, '9781984806734', 361, '2020-05-19'),
  ('It Ends with Us', 'Colleen Hoover', 'Romance', 'A young florist''s new relationship forces her to face difficult patterns from her past.', 12.99, 26, '9781501110368', 384, '2016-08-02'),

  -- Classics
  ('Pride and Prejudice', 'Jane Austen', 'Classics', 'Elizabeth Bennet trades sharp words with the proud Mr. Darcy in Regency-era England.', 7.99, 30, '9780141439518', 480, '1813-01-28'),
  ('1984', 'George Orwell', 'Classics', 'Under constant surveillance, a government worker dares to think for himself.', 9.99, 27, '9780451524935', 328, '1949-06-08'),
  ('To Kill a Mockingbird', 'Harper Lee', 'Classics', 'A young girl watches her lawyer father defend a Black man falsely accused in the American South.', 10.99, 23, '9780060935467', 336, '1960-07-11'),
  ('The Great Gatsby', 'F. Scott Fitzgerald', 'Classics', 'A mysterious millionaire throws lavish parties in hopes of winning back a lost love.', 9.99, 25, '9780743273565', 180, '1925-04-10'),
  ('Jane Eyre', 'Charlotte Bronte', 'Classics', 'An orphaned governess falls for her brooding employer, who is hiding a secret.', 7.99, 15, '9780141441146', 532, '1847-10-16'),
  ('Moby-Dick', 'Herman Melville', 'Classics', 'A whaling captain hunts the white whale that took his leg, at any cost.', 9.99, 8, '9780142437247', 720, '1851-10-18'),

  -- Non-Fiction
  ('Sapiens', 'Yuval Noah Harari', 'Non-Fiction', 'A short history of how Homo sapiens came to dominate the planet.', 16.99, 22, '9780062316097', 464, '2011-01-01'),
  ('Educated', 'Tara Westover', 'Non-Fiction', 'A memoir of growing up in a survivalist family and finding a way to university.', 14.99, 19, '9780399590504', 352, '2018-02-20'),
  ('Atomic Habits', 'James Clear', 'Non-Fiction', 'A practical guide to building good habits and breaking bad ones through small changes.', 18.99, 35, '9780735211292', 320, '2018-10-16'),
  ('Thinking, Fast and Slow', 'Daniel Kahneman', 'Non-Fiction', 'An exploration of the two systems that drive how we think and make decisions.', 15.99, 14, '9780374533557', 499, '2011-10-25'),
  ('Becoming', 'Michelle Obama', 'Non-Fiction', 'The former First Lady reflects on her childhood, career and years in the White House.', 17.99, 16, '9781524763138', 448, '2018-11-13'),
  ('The Immortal Life of Henrietta Lacks', 'Rebecca Skloot', 'Non-Fiction', 'The story of the woman whose cells, taken without consent, transformed modern medicine.', 13.99, 10, '9781400052189', 381, '2010-02-02'),

  -- Young Adult
  ('The Hunger Games', 'Suzanne Collins', 'Young Adult', 'A teenager volunteers to take her sister''s place in a televised fight to the death.', 10.99, 32, '9780439023528', 374, '2008-09-14'),
  ('The Fault in Our Stars', 'John Green', 'Young Adult', 'Two teens who meet at a cancer support group fall in love.', 10.99, 20, '9780142424179', 313, '2012-01-10'),
  ('Divergent', 'Veronica Roth', 'Young Adult', 'In a city divided into factions, a girl hides that she doesn''t fit into any one of them.', 10.99, 17, '9780062024039', 487, '2011-04-25'),
  ('The Giver', 'Lois Lowry', 'Young Adult', 'A boy chosen to hold his community''s memories discovers what its perfect order has cost.', 8.99, 21, '9780544336261', 240, '1993-04-26'),
  ('The Lightning Thief', 'Rick Riordan', 'Young Adult', 'A boy discovers his father is a Greek god and sets out to stop a war on Mount Olympus.', 9.99, 24, '9780786838653', 377, '2005-06-28'),
  ('Six of Crows', 'Leigh Bardugo', 'Young Adult', 'A criminal prodigy assembles a crew of outcasts for an impossible heist.', 12.99, 15, '9781627792127', 465, '2015-09-29'),

  -- Horror
  ('It', 'Stephen King', 'Horror', 'Seven friends return to their hometown to face the shape-shifting evil that haunted their childhood.', 13.99, 13, '9781501142970', 1168, '1986-09-15'),
  ('The Shining', 'Stephen King', 'Horror', 'A family caretaking an isolated hotel for the winter is pulled apart by its dark past.', 10.99, 16, '9780307743657', 688, '1977-01-28'),
  ('Dracula', 'Bram Stoker', 'Horror', 'Letters and diaries trace a Transylvanian count''s arrival in England and the hunt to stop him.', 6.99, 12, '9780486411095', 320, '1897-05-26'),
  ('Frankenstein', 'Mary Shelley', 'Horror', 'A young scientist creates life and then abandons the creature he made.', 5.99, 14, '9780486282114', 166, '1818-01-01'),
  ('Mexican Gothic', 'Silvia Moreno-Garcia', 'Horror', 'A socialite visits her cousin''s decaying mansion in the Mexican countryside and uncovers its secrets.', 12.99, 11, '9780525620785', 320, '2020-06-30'),
  ('The Haunting of Hill House', 'Shirley Jackson', 'Horror', 'Four people stay in a notoriously haunted mansion to study it, and the house begins to respond.', 9.99, 10, '9780143039983', 182, '1959-10-16')
) as seed (title, author, genre, description, price, stock, isbn, page_count, published_date);
