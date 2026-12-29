import path from "path";
import supabase from "./plugins/supabaseClient.js";
import fastifyCors from "@fastify/cors";
import fastifyCookie from "@fastify/cookie";
import fastifyMultipart from "@fastify/multipart";
import AuthRoutes from "./routes/authRoutes.js";
import ProductRoutes from "./routes/productRoutes.js";
import UserRoutes from "./routes/userRoutes.js";
import { fileURLToPath } from "url";
import fastify, {type FastifyError} from "fastify";
import fs from "fs";
import { serializerCompiler, validatorCompiler } from "fastify-type-provider-zod";

// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);

// const cert = fs.readFileSync(path.join(__dirname, "/certificates/cert.pem"));
// const key = fs.readFileSync(path.join(__dirname, "/certificates/key.pem"));

const allowedOrigins = [
    "http://localhost:5173",
    process.env.FRONTEND_URL, 
].filter((origin): origin is string => Boolean(origin));

const secret = process.env.SECRET_COOKIE;

if (!secret) {
    throw new Error("Erro crítico: a variável de ambiente SECRET_COOKIE não está definida!");
}

const app = fastify({
    logger: process.env.VERCEL ? true : {
        transport: {
            target: 'pino-pretty',
            options: {
                translateTime: 'HH:MM:ss Z',
                ignore: 'pid, hostname',
                errorLikeObjectKeys: ['err', 'error']
            }
        }
    },
    // https: {
    //     key,
    //     cert,
    // },
});

app.setValidatorCompiler(validatorCompiler);
app.setSerializerCompiler(serializerCompiler);

app.register(fastifyMultipart, {
    attachFieldsToBody: true,
    limits: {
        fileSize: 5 * 1024 * 1024,
    }
})
app.register(fastifyCors, {
    origin: allowedOrigins,
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization'],
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'PUT', 'OPTIONS'],
});
app.register(fastifyCookie, {
    secret: secret
});
app.register(AuthRoutes, { prefix: "/auth" });
app.register(ProductRoutes, { prefix: "/products" });
app.register(UserRoutes, {prefix: "/user"});
app.decorate('supabase', supabase);

app.setErrorHandler((error: FastifyError, request, reply) => {

    if (error.validation) {
        console.error("Erro ocorrido: ", error)
        return reply.status(400).send({
            message: error.message,
            error: true,
            technicalError: false
        })
    };

    app.log.error(error);
    return reply.status(500).send({ message: "Erro interno no servidor", error: true, technicalError: false});
});

app.get("/health", async () => ({ ok: true }));

if (!process.env.VERCEL) {
    await app.listen({
        port: Number(process.env.PORT) || 3000,
    });
}

export default app;