import { z } from "zod";
import { departmentsData } from "../../data/departmentsData.js";

// schema para a rota display/product

export const productDataQuerySchema = z.object({
  id: z.uuid(),
});

export type ProductDataQuery = z.infer<typeof productDataQuerySchema>;

// utilitário para displayProductsDepartmentsQuerySchema

const departmentNames = Object.keys(departmentsData) as [
  keyof typeof departmentsData,
  ...(keyof typeof departmentsData)[],
];

// Schema para produtos com filtros selecionados, utilitário para displayProductsDepartmentsQuerySchema

const selectedFiltersQuerySchema = z.preprocess(
  (value) => {
    if (value === undefined || value === "") return {};
    if (typeof value !== "string") return value;

    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  },
  z
    .record(
      z.string().min(1).max(80),
      z.array(z.string().trim().min(1).max(100)).max(30),
    )
    .default({}),
);

// schema para a rota display/department

export const displayProductsDepartmentsQuerySchema = z
  .object({
    department: z.enum(departmentNames),
    subcategory: z.string().min(1, "A subcategoria é obrigatória"),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(20).default(20),
    filters: selectedFiltersQuerySchema,
  })
  .superRefine(({ department, subcategory }, ctx) => {
    const belongsToDepartment = departmentsData[department].subcategories.some(
      (item) => item.slug === subcategory,
    );

    if (!belongsToDepartment) {
      ctx.addIssue({
        code: "custom",
        path: ["subcategory"],
        message: "A subcategoria não pertence ao departamento informado.",
      });
    }
  });

export type DisplayProductsDepartmentsQuery = z.infer<
  typeof displayProductsDepartmentsQuerySchema
>;

// Schema para a rota search/suggestions

export const searchSuggestionsQuerySchema = z.object({
  q: z.string().trim().min(2).max(100),
  limit: z.coerce.number().int().min(1).max(10).default(5),
});

export type SearchSuggestionsQuery = z.infer<
  typeof searchSuggestionsQuerySchema
>;

// Schema para a rota search/results

export const searchResultsQuerySchema = z.object({
  q: z.string().trim().min(2).max(100),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(20).default(20),
  filters: selectedFiltersQuerySchema,
});

export type SearchResultsQuery = z.infer<typeof searchResultsQuerySchema>;

// utilitários para createProductSchema

const validDepartments = Object.keys(departmentsData) as [string, ...string[]];
const validSubcategories = Object.values(departmentsData).flatMap((dept) =>
  dept.subcategories.map((sub) => sub.slug),
) as [string, ...string[]];

// Schema das variantes de produtos, utilitário para createProductSchema

const VariantsProductSchema = z.object({
  category: z.string().trim().min(2, "A categoria é obrigatória"),
  options: z
    .array(
      z.string().trim().min(1, "A opção de variante não pode ficar vazia."),
    )
    .min(1, "Adicione pelo menos uma opção de variante!"),
});

// Schema das informações principais de um produto, utilitário para createProductSchema

const MainInfoProductShema = z.object({
  id: z.number(),
  title: z.string().trim().min(2, "O titulo é obrigatório!"),
  info: z.string().trim().min(3, "A informação é obrigatória"),
});

// Schema para a rota product/create

export const createProductSchema = z
  .object({
    brand: z
      .string()
      .trim()
      .min(2, "A marca é obrigatória")
      .max(100, "O nome da marca é muito longo! Simplifique"),
    name: z
      .string()
      .trim()
      .min(3, "O nome do produto precisa ter no mínimo 3 caracteres")
      .max(100, "O nome do produto deve ter no máximo 100 caracteres"),
    code: z
      .string()
      .trim()
      .length(10, "O código precisa ter exatamente 10 caracteres"),
    quantity: z
      .number()
      .min(0, "A quantidade não pode ser negativa")
      .int("A quantidade precisa ser um número inteiro"),
    department: z.enum(validDepartments, {
      error: "Selecione um departamento válido da lista!",
    }),
    subcategory: z.enum(validSubcategories, {
      error: "Selecione uma subcategoria válida da lista!",
    }),
    tags: z.array(z.string()).min(1, "Adicione pelo menos uma tag no produto!"),
    images: z
      .array(z.url("Formato de link de imagem inválido!"))
      .min(1, "Adicione pelo menos 1 imagem do produto!"),
    prev_price: z
      .number()
      .min(1, "O preço antigo não pode ter um valor inferior a 1")
      .optional()
      .nullable(),
    descount: z
      .number()
      .min(0, "O desconto não pode ser negativo")
      .max(100, "O desconto não pode passar de 100")
      .optional()
      .nullable(),
    price_in_card_store: z
      .number({ error: "Preço no cartão da loja é obrigatório" })
      .min(1, "Preço inválido"),
    price_part_in_card_store: z
      .number({
        error: "O preço total parcelado no cartão da loja é obrigatório!",
      })
      .min(1, "Preço obrigatório"),
    price_pix: z
      .number({ error: "O preço no pix é obrigatório" })
      .min(1, "Preço inválido"),
    descount_pix: z
      .number()
      .min(0, "O desconto no pix não pode ser negativo")
      .max(100, "O desconto no pix não pode passar de 100")
      .optional()
      .nullable(),
    variants: z.array(VariantsProductSchema).default([]),
    main_informations: z.array(MainInfoProductShema).default([]),
    specs: z
      .record(z.string(), z.string())
      .refine((obj) => Object.keys(obj).length > 0, {
        error:
          "Adicione pelo menos uma especificação técnica na ficha do produto",
      }),
  })
  .refine(
    (data) => {
      const department =
        departmentsData[data.department as keyof typeof departmentsData];
      if (!department) return false;
      const subcategoryExists = department.subcategories.some(
        (sub) => sub.slug === data.subcategory,
      );

      return subcategoryExists;
    },
    {
      error:
        "A subcategoria selecionada não pertence ao departamento escolhido!",
      path: ["subcategory"],
    },
  );

export type CreateProductInput = z.infer<typeof createProductSchema>;

// Schema para arquivos de imagem, utilitário para uploadProductImagesSchema

export const fastifyFileSchema = z.object({
  filename: z.string().min(1, "O nome do arquivo é inválido!"),
  mimetype: z
    .string()
    .refine((type) => type.startsWith("image/"), {
      error: "Apenas arquivos de imagem são permitidos!",
    }),
  file: z.any(),
  _buf: z.any().optional(),
});

// Schema para a rota product/upload

export const uploadProductImagesSchema = z.object({
  code: z.preprocess(
    (val: any) => {
      if (val && typeof val === "object" && "value" in val) {
        return val.value;
      }

      return val;
    },
    z
      .string()
      .trim()
      .length(10, "O código precisa ter exatamente 10 caracteres"),
  ),
  images: z
    .union([fastifyFileSchema, z.array(fastifyFileSchema)])
    .transform((val) => {
      return Array.isArray(val) ? val : [val];
    })
    .refine((files) => files.length > 0, {
      error: "Adicione pelo menos 1 imagem do produto!",
    }),
});

export type uploadProductImagesInput = z.infer<
  typeof uploadProductImagesSchema
>;