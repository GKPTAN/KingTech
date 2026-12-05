import type { FastifyReply } from "fastify";
import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "../../../../types/database.types.js";
import type { ErrorResponse, SucessResponse } from "../../../../types/response.js";
import type { SearchResultsQuery } from "../../../../utils/validateData.js";

type ResultSearchProductRow = Pick<
  Database["public"]["Tables"]["products"]["Row"],
  "id" | "name" | "img" | "prev_price" | "price_in_card_store" | "subcategory" | "tags"
>;

interface ProductResult {
    id: string;
    name: string;
    img: string;
    alt: string;
    prevPrice: number | null;
    price: number;
    subcategory: string;
}

interface SearchResultsResponse {
    data: {
        products: ProductResult[];
        totalCount: number;
    }
};

const toResultSearchProduct = (
  product: ResultSearchProductRow,
): ProductResult | null => {
  const firstImage = product.img[0];

  if (!firstImage) return null;

  return {
    id: product.id,
    name: product.name,
    img: firstImage,
    alt: product.name,
    prevPrice: product.prev_price,
    price: product.price_in_card_store,
    subcategory: product.subcategory
  };
};

const toResultSearchProducts = (
  products: ResultSearchProductRow[],
): ProductResult[] =>
  products
    .map(toResultSearchProduct)
    .filter((product): product is ProductResult => product !== null);

const escapeLikePattern = (value: string) => value.replace(/[\\%_]/g, "\\$&");

const normalize = (value: string) => value.trim().toLocaleLowerCase("pt-BR");

const matchesSelectedFilters = (
  tags: string[] | null,
  filters: Record<string, string[]>,
) => {
  const activeGroups = Object.values(filters).filter(
    (values) => values.length > 0,
  );

  if (activeGroups.length === 0) return true;

  const normalizedTags = (tags ?? []).map(normalize).filter(Boolean);

  return activeGroups.every((values) =>
    values.some((filterValue) =>
      normalizedTags.some((tag) => normalize(filterValue).includes(tag)),
    ),
  );
};

const displayResultsSearchInPageController = async (
    query: SearchResultsQuery,
    reply: FastifyReply<{
        Reply: SucessResponse<SearchResultsResponse> | ErrorResponse
    }>,
    supabase: SupabaseClient<Database>
) => {
    const {limit, page, q, filters} = query;

    const term = q.trim();
    const escapedTerm = escapeLikePattern(term);

    try {
        const {data: firstProductsData, error: firstError } = await supabase.from("products")
        .select("id, name, img, prev_price, price_in_card_store, subcategory, tags")
        .ilike("name", `${escapedTerm}%`)
        .order("name", { ascending: true })

        if (firstError) throw firstError;

        const { data: lastProductsData, error: lastError } = await supabase
        .from("products")
        .select("id, name, img, prev_price, price_in_card_store, subcategory, tags")
        .ilike("name", `%${escapedTerm}%`)
        .order("name", {ascending: true})
        
        if (lastError) throw lastError;

        const firstIds = new Set(
            firstProductsData.map((product) => product.id),
        );

        const productsWithoutDuplicates = [
            ...firstProductsData,
            ...lastProductsData.filter(
                (product) => !firstIds.has(product.id)
            )
        ];

        const filteredProducts = productsWithoutDuplicates.filter((product) =>
            matchesSelectedFilters(product.tags, filters),
        );

        const totalCount = filteredProducts.length;
        const start = (page - 1) * limit;
        const end = start + limit;

        const paginatedProducts = filteredProducts.slice(start, end);

        return reply.status(200).send({
            error: false,
            technicalError: false,
            message: "",
            data: {
                products: toResultSearchProducts(paginatedProducts),
                totalCount,
            }
        })
    } catch (error) {
        console.error("Erro ao realizar a busca de produtos: ", error);

        return reply.status(500).send({
            error: true,
            technicalError: false,
            message: "Erro no servidor, tente novamente mais tarde",
        });
    }
}

export default displayResultsSearchInPageController;