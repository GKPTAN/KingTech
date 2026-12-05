import type { FastifyInstance, FastifyPluginOptions } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { 
    createProductSchema, 
    productDataQuerySchema,
    uploadProductImagesSchema, 
    displayProductsDepartmentsQuerySchema, 
    searchSuggestionsQuerySchema,
    searchResultsQuerySchema
} from "../utils/validateData.js";
import { ResponseErrorSchema } from "../types/response.js";
import { SucessResponseProductSchema, SucessUploadImageResponseSchema } from "../types/products/product.js";
import createProductController from "../controllers/products/register/createProduct.js";
import displayProductDataController from "../controllers/products/read/displayProductData.js";
import displayProductsDepartmentsController from "../controllers/products/read/displayProductsDepartments.js";
import displayProductsHomeController from "../controllers/products/read/displayProductsHome.js";
import displayResultsInSearchController from "../controllers/products/read/search/displayResultsInSearch.js";
import displayResultsSearchInPageController from "../controllers/products/read/search/displayResultsSearchInPage.js";
import uploadImagesProductController from "../controllers/products/register/uploadImagesProduct.js";

const ProductRoutes = async (fastify: FastifyInstance, options: FastifyPluginOptions) => {
    const app = fastify.withTypeProvider<ZodTypeProvider>();

    app.post("/create", {schema: {
        body: createProductSchema,
        response: {200: SucessResponseProductSchema, default: ResponseErrorSchema}
    }}, (request, reply) => createProductController(request, reply, fastify.supabase));
    
    app.post("/upload", {schema: {
        body: uploadProductImagesSchema,
        response: {200: SucessUploadImageResponseSchema, default: ResponseErrorSchema}
    }}, (request, reply) => uploadImagesProductController(request, reply, fastify.supabase));

    app.register(
        async (displayRoutes) => {
            const displayApp = displayRoutes.withTypeProvider<ZodTypeProvider>();

            displayApp.get("/home", (request, reply) => displayProductsHomeController(request, reply, fastify.supabase));

            displayApp.get(
                "/department",
                {
                    schema: {
                        querystring: displayProductsDepartmentsQuerySchema,
                    },
                },
                (request, reply) => displayProductsDepartmentsController(
                    request.query,
                    reply,
                    fastify.supabase,
                ),
            );

            displayApp.get(
                "/product",
                {
                    schema: {
                        querystring: productDataQuerySchema,
                    }
                },
                (request, reply) => displayProductDataController(
                    request.query,
                    reply,
                    fastify.supabase
                )
            )
        },
        { prefix: "/display" }
    );

    app.register(
        async (searchRoutes) => {
            const searchApp = searchRoutes.withTypeProvider<ZodTypeProvider>();

            searchApp.get("/suggestions", 
                {
                    schema: {
                        querystring: searchSuggestionsQuerySchema,
                    },
                },
                (request, reply) => displayResultsInSearchController(
                    request.query,
                    reply,
                    fastify.supabase
                ),
            );

            searchApp.get("/results",
                {
                    schema: {
                        querystring: searchResultsQuerySchema
                    },
                },
                (request, reply) => displayResultsSearchInPageController(
                    request.query,
                    reply,
                    fastify.supabase,
                ),
            );
        },
        { prefix: "/search" }
    );
};

export default ProductRoutes;