import fastify from "fastify";

const app = fastify({ logger: true });

app.get("/health", async () => ({ ok: true, node: process.version }));

export default app;