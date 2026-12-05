import type { FastifyReply } from "fastify";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { ProductDataQuery } from "../../../utils/validateData.js";
import type { SucessResponse, ErrorResponse } from "../../../types/response.js";
import type { Database } from "../../../types/database.types.js";

type Product = Omit<
    Database["public"]["Tables"]["products"]["Row"],
    "department" | "subcategory" | "created_at" | "rating" | "number_rating" | "star_1" | "star_2" | "star_3" | "star_4" | "star_5"
>;

interface ProductDataResponse {
    data: {
        product: Product | null;
    }
}

const displayProductDataController = async (
    query: ProductDataQuery,
    reply: FastifyReply<{
        Reply: SucessResponse<ProductDataResponse> | ErrorResponse
    }>,
    supabase: SupabaseClient<Database>
) => {
    const { id } = query;

    try {
        const { data, error } = await supabase
        .from("products")
        .select("id, brand, code, content, descount, descount_pix, img, main_informations, name, prev_price, quantity, price_in_card_store, price_part_in_card_store, price_pix, specs, tags, variations")
        .eq("id", id)
        .maybeSingle();

        if (error) throw error;

        if (!data) {
            return reply.status(404).send({
                error: true,
                technicalError: false,
                message: "Produto não encontrado"
            });
        };

        return reply.status(200).send({
            error: false,
            technicalError: false,
            message: "",
            data: {
                product: data
            }
        });
    } catch(error) {
        console.error("Erro ao buscar dados do produto: ", error);

        return reply.status(500).send({
            error: true,
            technicalError: false,
            message: "Erro no servidor, tente novamente mais tarde",
        });
    }
}

export default displayProductDataController;