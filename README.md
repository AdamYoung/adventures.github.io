# Adventures of Mya and Khita - Interactive Story App

A Nuxt 3 application for an interactive children's story with word-level timing alignment.

Look at the [Nuxt 3 documentation](https://nuxt.com/docs/getting-started/introduction) to learn more.

## Features

- Interactive story pages with synchronized audio, video, and text
- Character animations using GSAP
- Word-level timing alignment using Gentle forced alignment
- Responsive design for various screen sizes

## Word Alignment System

This project includes a powerful word alignment system that generates precise timing data for each word in the story audio files.

### Quick Start

1. **Start the Gentle service:**
   ```bash
   ./start-gentle.sh
   ```
   Or manually:
   ```bash
   docker run -p 8765:8765 lowerquality/gentle
   ```

2. **Generate word timings:**
   ```bash
   npm run generate-words
   ```

3. **View the results:**
   ```bash
   npm run demo-words
   ```

### Files Generated

- `words.json` - Complete story data with word-level timing
- `words-example.json` - Sample output format

For detailed information, see [WORD_ALIGNMENT_README.md](./WORD_ALIGNMENT_README.md)

## Setup

Make sure to install the dependencies:

```bash
# npm
npm install

# pnpm
pnpm install

# yarn
yarn install

# bun
bun install
```

## Development Server

Start the development server on `http://localhost:3000`:

```bash
# npm
npm run dev

# pnpm
pnpm run dev

# yarn
yarn dev

# bun
bun run dev
```

## Production

Build the application for production:

```bash
# npm
npm run build

# pnpm
pnpm run build

# yarn
yarn build

# bun
bun run build
```

Locally preview production build:

```bash
# npm
npm run preview

# pnpm
pnpm run preview

# yarn
yarn preview

# bun
bun run preview
```

Check out the [deployment documentation](https://nuxt.com/docs/getting-started/deployment) for more information.
