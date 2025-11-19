# AI Content Generation Engine

A powerful AI-powered platform for generating engaging social media content. Built with Next.js 14, TypeScript, Prisma, and the Anthropic Claude API.

## Features

### 1. Topic Idea Generator
Generate 30 days of unique, engaging content ideas based on your industry, target audience, and content goals.

- **Content Mix**: 60% value, 20% engagement, 10% promotional, 10% personal
- **Multiple Formats**: Carousels, videos, polls, quotes, stories
- **Smart Date Integration**: Includes holidays and industry-specific dates
- **Export Options**: CSV download, copy individual ideas

### 2. Caption Writer
Generate platform-optimized captions with appropriate tone, length, and calls-to-action.

- **Platform Support**: Instagram, LinkedIn, Twitter/X, Facebook, TikTok, Threads
- **Smart Optimization**: Each platform gets tailored content
- **Caption Scoring**: Hook strength, readability, CTA clarity, engagement potential
- **Thread Generation**: Automatic Twitter thread creation

### 3. Hashtag Suggestions
Generate relevant, strategic hashtags optimized for reach and engagement.

- **Categorized Suggestions**: High volume, medium, low, micro, trending
- **Multiple Strategies**: Maximum reach, balanced, niche focused, local
- **Optimized Sets**: Pre-built combinations for different goals
- **Accessibility**: CamelCase reminders for screen readers

### 4. Content Repurposer
Transform long-form content into multiple social media posts.

- **Source Support**: Blog posts, videos, podcasts, whitepapers, case studies
- **Post Types**: Announcements, carousels, tips, quotes, polls, threads
- **Scheduling**: Automatic posting schedule generation
- **Export**: CSV download with all posts and schedules

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI
- **Database**: PostgreSQL with Prisma ORM
- **AI**: Anthropic Claude API

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database
- Anthropic API key

### Installation

1. Clone the repository:
```bash
git clone https://github.com/Taimur265/AI-Content-Generation-Engine-.git
cd AI-Content-Generation-Engine-
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` with your values:
```
DATABASE_URL="postgresql://user:password@localhost:5432/content_engine?schema=public"
ANTHROPIC_API_KEY="your-anthropic-api-key"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

4. Initialize the database:
```bash
npm run db:generate
npm run db:push
```

5. Start the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/generate/topics` | POST | Generate 30-day content calendar |
| `/api/generate/captions` | POST | Generate platform-optimized captions |
| `/api/generate/hashtags` | POST | Generate strategic hashtags |
| `/api/generate/repurpose` | POST | Repurpose long-form content |

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   └── generate/
│   │       ├── topics/route.ts
│   │       ├── captions/route.ts
│   │       ├── hashtags/route.ts
│   │       └── repurpose/route.ts
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── features/
│   │   ├── TopicGenerator.tsx
│   │   ├── CaptionWriter.tsx
│   │   ├── HashtagSuggestions.tsx
│   │   └── ContentRepurposer.tsx
│   └── ui/
│       ├── button.tsx
│       ├── card.tsx
│       ├── input.tsx
│       └── ...
├── lib/
│   ├── anthropic.ts
│   ├── prisma.ts
│   └── utils.ts
├── types/
│   └── index.ts
└── prisma/
    └── schema.prisma
```

## Database Models

- **User**: Account info, preferences, rate limiting
- **ContentIdea**: Generated topic ideas with metadata
- **Caption**: Saved captions with platform tags
- **HashtagSet**: Reusable hashtag collections
- **SourceContent**: Original long-form content
- **GeneratedPost**: Repurposed content pieces

## Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run db:push      # Push schema to database
npm run db:generate  # Generate Prisma client
npm run db:studio    # Open Prisma Studio
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.
