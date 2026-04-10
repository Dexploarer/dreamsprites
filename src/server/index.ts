import { Elysia, t } from 'elysia';
import { cors } from '@elysiajs/cors';
import { initDb, db } from '../lib/db';
import { generateSpriteAction } from './actions/generate';
import { saveSpriteToProject } from './actions/save';
import { exportSpriteAction } from './actions/export';
import { v4 as uuidv4 } from 'uuid';

// Initialize Database on startup
await initDb();

const app = new Elysia()
    .use(cors())
    .get('/', () => ({ status: 'Sprite Studio API is running on Bun + Elysia' }))
    .group('/api', (app) =>
        app
            // Sprite Generation
            .post('/generate', async ({ body }: { body: any }) => {
                return await generateSpriteAction(body);
            }, {
                body: t.Object({
                    prompt: t.String(),
                    style: t.Optional(t.String()),
                    resolution: t.Optional(t.String()),
                    model_tier: t.Optional(t.String()),
                    reference: t.Optional(t.Any())
                })
            })

            // Export Actions
            .post('/export', async ({ body }: { body: any }) => {
                return await exportSpriteAction(body);
            }, {
                body: t.Object({
                    image: t.String(),
                    format: t.String(),
                    columns: t.Number(),
                    rows: t.Number(),
                    totalFrames: t.Number(),
                    fps: t.Number(),
                    scale: t.Number(),
                    name: t.String()
                })
            })

            // Project Management
            .get('/projects', async () => {
                const result = await db.execute("SELECT * FROM projects ORDER BY created_at DESC");
                return { success: true, projects: result.rows };
            })

            .post('/projects', async ({ body }: { body: any }) => {
                const id = uuidv4();
                await db.execute({
                    sql: "INSERT INTO projects (id, name, description, metadata) VALUES (?, ?, ?, ?)",
                    args: [id, body.name, body.description || "", JSON.stringify(body.metadata || {})]
                });
                return { success: true, project_id: id };
            }, {
                body: t.Object({
                    name: t.String(),
                    description: t.Optional(t.String()),
                    metadata: t.Optional(t.Any())
                })
            })

            .post('/sprites/save', async ({ body }: { body: any }) => {
                return await saveSpriteToProject(body.project_id, body.image, body.name, body.metadata);
            }, {
                body: t.Object({
                    project_id: t.String(),
                    image: t.String(),
                    name: t.String(),
                    metadata: t.Any()
                })
            })

            .get('/projects/:id', async ({ params }: { params: { id: string } }) => {
                const { id } = params;
                const project = await db.execute({
                    sql: "SELECT * FROM projects WHERE id = ?",
                    args: [id]
                });
                const sprites = await db.execute({
                    sql: "SELECT * FROM sprites WHERE project_id = ?",
                    args: [id]
                });
                const scripts = await db.execute({
                    sql: "SELECT * FROM scripts WHERE project_id = ?",
                    args: [id]
                });
                return {
                    success: true,
                    project: project.rows[0],
                    sprites: sprites.rows,
                    scripts: scripts.rows
                };
            })
    )
    .listen(3001);

console.log(`🦊 Sprite Studio Backend is running at ${app.server?.hostname}:${app.server?.port}`);

export type App = typeof app;
