import { Router } from 'express';
import { ResourceController } from '../controllers/resourceController';

export function createResourceRoutes(
  resourceController: ResourceController,
): Router {
  const router = Router();

  // Create a new resource
  router.post('/', resourceController.create);

  // Get all resources (with optional filters)
  router.get('/', resourceController.getAll);

  // Get a single resource by ID
  router.get('/:id', resourceController.getById);

  // Update a resource
  router.put('/:id', resourceController.update);

  // Delete a resource
  router.delete('/:id', resourceController.delete);

  return router;
}
