import { Database } from '../database/connection';
import { Resource, ResourceFilters } from '../types/resource';

export class ResourceModel {
  constructor(private db: Database) {}

  async create(resource: Resource): Promise<Resource> {
    const { name, description, category, status } = resource;

    const sql = `
      INSERT INTO resources (name, description, category, status)
      VALUES (?, ?, ?, ?)
    `;

    await this.db.run(sql, [
      name,
      description || null,
      category || null,
      status || 'active',
    ]);

    const lastIdResult = await this.db.get('SELECT last_insert_rowid() as id');
    const newResource = await this.getById(lastIdResult.id);

    if (!newResource) {
      throw new Error('Failed to create resource');
    }

    return newResource;
  }

  async getAll(filters?: ResourceFilters): Promise<Resource[]> {
    let sql = 'SELECT * FROM resources WHERE 1=1';
    const params: any[] = [];

    if (filters?.category) {
      sql += ' AND category = ?';
      params.push(filters.category);
    }

    if (filters?.status) {
      sql += ' AND status = ?';
      params.push(filters.status);
    }

    if (filters?.search) {
      sql += ' AND (name LIKE ? OR description LIKE ?)';
      const searchPattern = `%${filters.search}%`;
      params.push(searchPattern, searchPattern);
    }

    sql += ' ORDER BY created_at DESC';

    return await this.db.all(sql, params);
  }

  async getById(id: number): Promise<Resource | null> {
    const sql = 'SELECT * FROM resources WHERE id = ?';
    const resource = await this.db.get(sql, [id]);
    return resource || null;
  }

  async update(
    id: number,
    resource: Partial<Resource>,
  ): Promise<Resource | null> {
    const updates: string[] = [];
    const params: any[] = [];

    if (resource.name !== undefined) {
      updates.push('name = ?');
      params.push(resource.name);
    }

    if (resource.description !== undefined) {
      updates.push('description = ?');
      params.push(resource.description);
    }

    if (resource.category !== undefined) {
      updates.push('category = ?');
      params.push(resource.category);
    }

    if (resource.status !== undefined) {
      updates.push('status = ?');
      params.push(resource.status);
    }

    if (updates.length === 0) {
      return this.getById(id);
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    params.push(id);

    const sql = `UPDATE resources SET ${updates.join(', ')} WHERE id = ?`;
    await this.db.run(sql, params);

    return this.getById(id);
  }

  async delete(id: number): Promise<boolean> {
    const sql = 'DELETE FROM resources WHERE id = ?';
    await this.db.run(sql, [id]);

    const resource = await this.getById(id);
    return resource === null;
  }
}
