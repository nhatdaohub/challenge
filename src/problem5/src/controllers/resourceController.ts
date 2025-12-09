import { Request, Response } from 'express';
import { ResourceModel } from '../models/resourceModel';

export class ResourceController {
  constructor(private resourceModel: ResourceModel) {}

  // Create a new resource
  create = async (req: Request, res: Response): Promise<void> => {
    try {
      const { name, description, category, status } = req.body;

      if (!name) {
        res.status(400).json({ error: 'Name is required' });
        return;
      }

      const resource = await this.resourceModel.create({
        name,
        description,
        category,
        status,
      });

      res.status(201).json(resource);
    } catch (error) {
      console.error('Error creating resource:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  // Get all resources with optional filters
  getAll = async (req: Request, res: Response): Promise<void> => {
    try {
      const { category, status, search } = req.query;

      const filters = {
        category: category as string | undefined,
        status: status as string | undefined,
        search: search as string | undefined,
      };

      const resources = await this.resourceModel.getAll(filters);
      res.json(resources);
    } catch (error) {
      console.error('Error fetching resources:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  // Get a single resource by ID
  getById = async (req: Request, res: Response): Promise<void> => {
    try {
      const id = parseInt(req.params.id, 10);

      if (isNaN(id)) {
        res.status(400).json({ error: 'Invalid resource ID' });
        return;
      }

      const resource = await this.resourceModel.getById(id);

      if (!resource) {
        res.status(404).json({ error: 'Resource not found' });
        return;
      }

      res.json(resource);
    } catch (error) {
      console.error('Error fetching resource:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  // Update a resource
  update = async (req: Request, res: Response): Promise<void> => {
    try {
      const id = parseInt(req.params.id, 10);

      if (isNaN(id)) {
        res.status(400).json({ error: 'Invalid resource ID' });
        return;
      }

      const { name, description, category, status } = req.body;

      const updatedResource = await this.resourceModel.update(id, {
        name,
        description,
        category,
        status,
      });

      if (!updatedResource) {
        res.status(404).json({ error: 'Resource not found' });
        return;
      }

      res.json(updatedResource);
    } catch (error) {
      console.error('Error updating resource:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  // Delete a resource
  delete = async (req: Request, res: Response): Promise<void> => {
    try {
      const id = parseInt(req.params.id, 10);

      if (isNaN(id)) {
        res.status(400).json({ error: 'Invalid resource ID' });
        return;
      }

      const deleted = await this.resourceModel.delete(id);

      if (!deleted) {
        res.status(404).json({ error: 'Resource not found' });
        return;
      }

      res.status(204).send();
    } catch (error) {
      console.error('Error deleting resource:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };
}
