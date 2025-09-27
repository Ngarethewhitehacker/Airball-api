# Airball API Backend

A Node.js/Express backend that integrates with Notion as a data source for the Airball learning management system.

## Features

- **Notion Integration**: Uses Notion's API as the system of record
- **RESTful API**: Full CRUD operations for lectures, transcripts, notes, and chat
- **CORS Enabled**: Ready for frontend integration
- **TypeScript Support**: Type-safe API development
- **Environment Configuration**: Secure credential management

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: Notion (via API)
- **Language**: TypeScript
- **Authentication**: Bearer token (for frontend-backend auth)

## Quick Start

### Prerequisites

- Node.js (v16+)
- Notion API token
- Airball database ID from your Notion workspace

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd airball-api
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp .env.example .env.local
   ```

   Edit `.env.local`:
   ```env
   NOTION_API_TOKEN=secret_your_notion_token_here
   AIRBALL_DATABASE_ID=your_database_id_here
   ```

4. **Start the server**
   ```bash
   npm run dev
   ```

   Server runs on `http://localhost:3001`

## API Endpoints

### Lectures
- `POST /api/lectures` - Create a new lecture
- `GET /api/lectures` - Get all lectures (with optional filtering)
- `GET /api/lectures/:id` - Get a specific lecture
- `PATCH /api/lectures/:id` - Update a lecture

### Transcripts
- `POST /api/transcripts` - Create transcript chunks
- `GET /api/transcripts?lectureRef=ALG-001` - Get transcripts for a lecture
- `PATCH /api/transcripts/:id` - Update a transcript chunk

### Notes
- `POST /api/notes` - Create notes
- `GET /api/notes?lectureRef=ALG-001` - Get notes for a lecture
- `PATCH /api/notes/:id` - Update a note

### Chat
- `POST /api/chat` - Create chat messages
- `GET /api/chat?lectureRef=ALG-001` - Get chat messages for a lecture
- `PATCH /api/chat/:id` - Update a chat message

### Search
- `GET /api/search?q=term` - Search across all data

## Data Model

The API maps to Notion database properties:

| Property | Type | Description |
|----------|------|-------------|
| Title | title | Auto-generated titles |
| Branch | select | Ingestion, Transcript, Notes, Chat |
| Kind | select | Lecture, Transcript Chunk, Note, Chat Message |
| Status | status | Backlog, In Progress, Done |
| Source Type | select | Youtube, Upload, Recording |
| Source URL | url | Link to source material |
| Duration | number | Duration in seconds |
| Start_s / End_s | number | Time segments |
| Lecture Ref | text | Foreign key for grouping |
| Content / Summary / Question / Answer | text | Content fields |

## Project Structure

```
airball-api/
├── server.ts          # Main Express server
├── api-client.ts      # Frontend API client
├── hooks.ts           # React hooks for data management
├── .env.example       # Environment variables template
├── package.json       # Dependencies
└── README.md         # This file
```

## Development

### Adding New Endpoints

1. Add the route handler in `server.ts`
2. Update the API client in `api-client.ts`
3. Add corresponding React hooks in `hooks.ts`
4. Update this README

### Error Handling

The API includes comprehensive error handling:
- 400: Bad request (validation errors)
- 404: Not found
- 500: Internal server error

## Deployment

### Backend Deployment

Deploy to services like:
- **Railway**
- **Render**
- **Vercel** (serverless functions)
- **DigitalOcean App Platform**

Environment variables needed:
- `NOTION_API_TOKEN`
- `AIRBALL_DATABASE_ID`

### Frontend Integration

See the frontend integration guide in the repository for connecting your React/Next.js frontend.

## License

MIT License - feel free to use in your projects!

## Support

For issues and questions:
1. Check existing GitHub issues
2. Create a new issue with details
3. Include error messages and steps to reproduce
