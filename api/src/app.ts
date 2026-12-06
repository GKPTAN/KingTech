import fastify from "fastify";

const app = fastify({ logger: true });

app.get("/health", async () => ({ ok: true, node: process.version }));

app.get("/debug", async () => {
    const modulos: Record<string, () => Promise<unknown>> = {
        supabaseClient: () => import("./plugins/supabaseClient.js"),
        authRoutes: () => import("./routes/authRoutes.js"),
        productRoutes: () => import("./routes/productRoutes.js"),
        bcrypt: () => import("bcrypt"),
        sharp: () => import("sharp"),
        nodemailer: () => import("nodemailer"),
        hibp: () => import("hibp"),
        multipart: () => import("@fastify/multipart"),
        zodProvider: () => import("fastify-type-provider-zod"),
    };

    const resultado: Record<string, string> = {};
    for (const [nome, carregar] of Object.entries(modulos)) {
        try {
            await carregar();
            resultado[nome] = "ok";
        } catch (e) {
            resultado[nome] = String(e instanceof Error ? e.message : e).slice(0, 300);
        }
    }
    return resultado;
});

await app.listen({ port: Number(process.env.PORT) || 3000 });

export default app;