import { SupabaseClient, User } from "@supabase/supabase-js";
import { ROLES } from "../../utils/roles.js";

declare module 'fastify' {
    interface FastifyInstance {
        supabase: SupabaseClient;
    }

    interface FastifyRequest {
        user: User & {
            role: ROLES
        };
    }
}