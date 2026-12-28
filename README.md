# حروف وأرقام — Arabic kids app

A small Arabic reading app for children aged four to six: the 28 letters, the
numbers ١ to ١٠, and the حركات. Every screen is built so a child who cannot read
can use it: one thing to touch, a voice, and a picture.

**Live app:** https://kids-app-eg.pages.dev  ·  **Code:** this repository.

<p align="center">
  <img src="screenshots/app-home.png" width="240" alt="Home: letters, numbers and stories" />
  <img src="screenshots/app-letters.png" width="240" alt="Letters map with progress" />
  <img src="screenshots/app-examples.png" width="240" alt="A letter at the start and in the middle of a word" />
</p>

## Stack

React + TypeScript + Vite, Tailwind for styling, Supabase for content, accounts
and progress. Hosted as a static site (Cloudflare Pages); `public/_redirects`
keeps deep links working on a static host.

## Run it

```
npm install
cp .env.example .env      # then fill in the two values from Supabase
npm run dev
npm run build             # writes dist/
```

`.env` is not in the repository. The two values are the project URL and the
anon (publishable) key from the Supabase dashboard, under Project Settings →
API.

## Content and data

Content is data, not code: the `content` table holds letters (with their
positional forms), numbers, and the حركات (kind `haraka`, title is the machine
key such as `fatha`). Progress is one row per child and item in `progress`, so
stars and done marks survive a reinstall and show on the parent dashboard.

## Audio

Clips are plain files under `public/audio/`, fetched only when something is
tapped, and cached by the service worker after the first play:

- `letters/01.mp3` … `28.mp3` — the letter's sound, its name, an example word
- `words/<picture>.mp3` — the word behind a picture in the word step
- `numbers/1.mp3` … `10.mp3` — the number, its name, a counted example
- `examples/<picture>.mp3` — the same letter first, in the middle, last
- `harakat/<key>.mp3` — a حركة with its name and an example

The file name always matches the picture's name, so a voice and its picture
cannot drift apart. A missing file is silence, never a fake voice.

## Offline

The app installs to the home screen and the service worker keeps the shell, the
JavaScript, the CSS and any clip already played. Lesson content still comes from
Supabase, so lists and lessons need the network.
