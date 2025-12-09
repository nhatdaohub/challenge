import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import * as swaggerDocument from './swagger/swagger.json';
import { dbConnection, Database } from './database/connection';
import { initializeDatabase } from './database/schema';
import { ResourceModel } from './models/resourceModel';
import { ResourceController } from './controllers/resourceController';
import { createResourceRoutes } from './routes/resourceRoutes';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 3000;
const DATABASE_PATH = process.env.DATABASE_PATH || './database.db';

class Server {
  private app: Application;
  private db: Database | null = null;

  constructor() {
    this.app = express();
    this.setupMiddleware();
  }

  private setupMiddleware(): void {
    // Enable CORS
    this.app.use(cors());

    // Parse JSON bodies
    this.app.use(express.json());

    // Parse URL-encoded bodies
    this.app.use(express.urlencoded({ extended: true }));
  }

  private setupRoutes(): void {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    // Swagger API Documentation
    this.app.use(
      '/api-docs',
      swaggerUi.serve,
      swaggerUi.setup(swaggerDocument, {
        customCss: '.swagger-ui .topbar { display: none }',
        customSiteTitle: 'CRUD Server API Documentation',
      }),
    );

    // Redirect root to API docs
    this.app.get('/', (req: Request, res: Response) => {
      res.redirect('/api-docs');
    });

    // Health check endpoint
    this.app.get('/health', (req: Request, res: Response) => {
      res.json({ status: 'ok', timestamp: new Date().toISOString() });
    });

    // API routes
    const resourceModel = new ResourceModel(this.db);
    const resourceController = new ResourceController(resourceModel);
    const resourceRoutes = createResourceRoutes(resourceController);

    this.app.use('/api/resources', resourceRoutes);

    // 404 handler
    this.app.use((req: Request, res: Response) => {
      res.status(404).json({ error: 'Route not found' });
    });
  }

  async initialize(): Promise<void> {
    try {
      // Connect to database
      this.db = await dbConnection.connect(DATABASE_PATH);

      // Initialize database schema
      await initializeDatabase(this.db);

      // Setup routes
      this.setupRoutes();

      console.log('Server initialized successfully');
    } catch (error) {
      console.error('Failed to initialize server:', error);
      throw error;
    }
  }

  start(): void {
    this.app.listen(PORT, () => {
      console.log(`\n🚀 Server is running on http://localhost:${PORT}`);
      console.log(`📚 API Documentation: http://localhost:${PORT}/api-docs`);
      console.log(`💚 Health check: http://localhost:${PORT}/health`);
      console.log(`🔌 API endpoint: http://localhost:${PORT}/api/resources\n`);
    });
  }
}

// Start the server
const server = new Server();

server
  .initialize()
  .then(() => {
    server.start();
  })
  .catch((error) => {
    console.error('Failed to start server:', error);
    process.exit(1);
  });
