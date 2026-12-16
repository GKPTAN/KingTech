import type { FastifyRequest, FastifyReply } from "fastify";
import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "../../../types/database.types.js";
import type { ErrorResponse, SucessResponse } from "../../../types/response.js";
import type { DisplayProductsDepartmentsQuery } from "../../../utils/validation/validateProductData.js";

type DepartmentProductRow = Pick<
  Database["public"]["Tables"]["products"]["Row"],
  "id" | "name" | "img" | "prev_price" | "price_in_card_store" | "tags"
>;

interface DepartmentProduct {
  id: string;
  name: string;
  img: string;
  alt: string;
  prevPrice: number | null;
  price: number;
  tags: string[] | null;
}

interface DepartmentProductsResponse {
  data: {
    releases: DepartmentProduct[];
    products: DepartmentProduct[];
    totalCount: number;
  };
}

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

const toDepartmentProduct = (
  product: DepartmentProductRow,
): DepartmentProduct | null => {
  const firstImage = product.img[0];

  if (!firstImage) return null;

  return {
    id: product.id,
    name: product.name,
    img: firstImage,
    alt: product.name,
    prevPrice: product.prev_price,
    price: product.price_in_card_store,
    tags: product.tags,
  };
};

const toDepartmentProducts = (
  products: DepartmentProductRow[],
): DepartmentProduct[] =>
  products
    .map(toDepartmentProduct)
    .filter((product): product is DepartmentProduct => product !== null);

const displayProductsDepartmentsController = async (
  query: DisplayProductsDepartmentsQuery,
  reply: FastifyReply<{
    Reply: SucessResponse<DepartmentProductsResponse> | ErrorResponse;
  }>,
  supabase: SupabaseClient<Database>,
) => {
  const { department, subcategory, page, limit, filters } = query;

  try {
    const { data: productReleases, error: releasesError } = await supabase
      .from("products")
      .select("id, name, img, prev_price, price_in_card_store, tags")
      .eq("department", department)
      .eq("subcategory", subcategory)
      .order("created_at", { ascending: true })
      .limit(10);

    if (releasesError || !productReleases) throw releasesError;

    const { data: productRows, error } = await supabase
      .from("products")
      .select("id, name, img, prev_price, price_in_card_store, tags")
      .eq("department", department)
      .eq("subcategory", subcategory)
      .order("name", { ascending: true });

    if (error) throw error;

    if (productRows === null || !productRows) {
      throw new Error("A consulta não retornou os produtos");
    }

    const filteredRows = productRows.filter((product) =>
      matchesSelectedFilters(product.tags, filters),
    );

    const totalCount = filteredRows.length;
    const start = (page - 1) * limit;
    const paginatedRows = filteredRows.slice(start, start + limit);

    return reply.status(200).send({
      error: false,
      technicalError: false,
      message: "",
      data: {
        releases: toDepartmentProducts(productReleases),
        products: toDepartmentProducts(paginatedRows),
        totalCount,
      },
    });
  } catch (error) {
    console.error("Erro ao buscar produtos do departamento:", error);

    return reply.status(500).send({
      error: true,
      technicalError: false,
      message: "Erro no servidor, tente novamente mais tarde",
    });
  }
};

export default displayProductsDepartmentsController;
