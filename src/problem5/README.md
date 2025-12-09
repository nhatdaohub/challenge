# CRUD Server with ExpressJS and TypeScript

## Quick Start

**Install dependencies:**

```bash
npm install
```

**Start the server:**

```bash
npm run dev
```

**Open your browser:**

```bash
http://localhost:3000/api-docs
```

## Using the API Playground

1. Go to `http://localhost:3000/api-docs`
2. Click on any endpoint
3. Click **"Try it out"**
4. Fill in the data
5. Click **"Execute"**
6. See the response!

## Configuration

Create a `.env` file to change defaults:

```env
PORT=3000
DATABASE_PATH=./database.db
```

## Commands

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm start        # Run production server
npm run clean    # Remove build files
```

## Tech Stack

- Express.js + TypeScript
- SQLite3
- Swagger UI
