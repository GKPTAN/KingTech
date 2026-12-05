import type { FastifyReply } from "fastify";
import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "../../../../types/database.types.js";
import type { ErrorResponse, SucessResponse } from "../../../../types/response.js";
import type { SearchSuggestionsQuery } from "../../../../utils/validateData.js";

type ProductSuggestionRow = Pick<
    Database["public"]["Tables"]["products"]["Row"], "id" | "name"
>;

interface ProductSuggestion {
    id: string;
    name: string;
}

interface SearchSuggestionsResponse {
    data: {
        products: ProductSuggestion[];
    }
};

const escapeLikePattern = (value: string) => value.replace(/[\\%_]/g, "\\$&");

const displayResultsInSearchController = async (
    query: SearchSuggestionsQuery,
    reply: FastifyReply<{
        Reply: SucessResponse<SearchSuggestionsResponse> | ErrorResponse
    }>,
    supabase: SupabaseClient<Database>,
) => {
    try {

        const term = query.q.trim();
        const escapedTerm = escapeLikePattern(term);

        const findProducts = async (pattern: string): Promise<ProductSuggestion[]> => {
            const { data, error } = await supabase
            .from("products")
            .select("id, name")
            .ilike("name", pattern)
            .order("name", { ascending: true })
            .limit(query.limit);

            if (error) throw error;
            if (data === null) {
                throw new Error("A consulta não retornou os produtos")
            }

            return data;
        };

        let products = await findProducts(`${escapedTerm}%`);

        if (products.length === 0) {
            products = await findProducts(`%${escapedTerm}%`);
        };

        if (products.length === 0) {
            const letters = [...term.replace(/\s+/g, "")]
                .map(escapeLikePattern);

            const separatedLettersPattern = `%${letters.join("%")}%`;
            products = await findProducts(separatedLettersPattern);
        }

        return reply.status(200).send({
            error: false,
            technicalError: false,
            message: "",
            data: { products },
        });
    } catch (error) {
        console.error("Erro ao buscar sugestões de produtos: ", error);

        return reply.status(500).send({
            error: true,
            technicalError: false,
            message: "Erro no servidor, tente novamente mais tarde"
        });
    };
};

export default displayResultsInSearchController;