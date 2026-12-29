import { useCallback } from "react";

import AxiosConfig from "@/config/AxiosConfig";

import { useAuth } from "@/context/useAuth";

import type { ErrorApiResponse, SucessApiResponse } from "@/types/api/api";
import type { AxiosError } from "axios";
import type { CreateProduct } from "@/types/Products/products";
import type { Department, Subcategory } from "@/data/departmentsData";
import type { Product } from "@/types/Products/products";
import type { SelectedFilters } from "@/types/Products/products";
import type { UploadedFile } from "@/components/layout/form/ImageUploader";
import type { UploadImageResponse } from "@/types/Products/products";

export interface CarouselProduct {
  id: string;
  name: string;
  img: string;
  alt: string;
  prevPrice: number | null;
  price: number;
  tags: string[] | null;
}

type ProductOfPage = Omit<
  Product,
  | "section"
  | "created_at"
  | "review_comments"
  | "rating"
  | "number_rating"
  | "composition_rating"
>;

export interface ProductData extends ProductOfPage {}

export interface ProductDataResponse {
  data: {
    product: ProductData | null;
  };
}

export interface SuggestionSearchProduct {
  id: string;
  name: string;
}

export interface SearchResultProduct extends CarouselProduct {
  subcategory: string;
}

export interface HomeProductsResponse {
  data: {
    flash: CarouselProduct[];
    mostWanted: CarouselProduct[];
    recommendations: CarouselProduct[];
  };
}

export interface DepartmentProductsResponse {
  data: {
    releases: CarouselProduct[];
    products: CarouselProduct[];
    totalCount: number;
  };
}

export interface SearchProductsResponse {
  data: {
    products: SearchResultProduct[];
    totalCount: number;
  };
}

export interface SearchSuggestionsResponse {
  data: {
    products: SuggestionSearchProduct[];
  };
}

interface SearchProductsParams {
  term: string;
  page?: number;
  limit?: number;
  filters: SelectedFilters;
}

interface DepartmentsInfo {
  department: Department;
  subcategory: Subcategory;
  page: number;
  limit: number;
  filters: SelectedFilters;
}

export const useProductService = () => {
  const { setGlobalStatus } = useAuth();

  const uploadProductImages = async (
    images: UploadedFile[],
    productCode: string,
  ): Promise<SucessApiResponse<UploadImageResponse> | ErrorApiResponse> => {
    try {
      const formData = new FormData();

      formData.append("code", productCode);
      images.forEach((image) => {
        formData.append("images", image.file);
      });

      const response = await AxiosConfig.post(`products/upload`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setGlobalStatus("sucess");
      setTimeout(() => {
        setGlobalStatus(null);
      }, 5000);

      return response.data;
    } catch (error: unknown) {
      const err = error as AxiosError<ErrorApiResponse>;
      console.error("Erro no upload de imagens: ", err);
      setGlobalStatus("error");
      setTimeout(() => {
        setGlobalStatus(null);
      }, 7000);

      return {
        error: true,
        message:
          err.response?.data.message ||
          "Erro ao conectar com o servidor, tente novamente mais tarde",
        technicalError: false,
      };
    }
  };

  const createProduct = async (
    product: CreateProduct,
  ): Promise<SucessApiResponse | ErrorApiResponse> => {
    try {
      const response = await AxiosConfig.post(`products/create`, product);

      setGlobalStatus("sucess");
      setTimeout(() => {
        setGlobalStatus(null);
      }, 5000);
      return response.data;
    } catch (error: unknown) {
      const err = error as AxiosError<ErrorApiResponse>;
      console.error("Erro no cadastro do produto: ", err);
      setGlobalStatus("error");
      setTimeout(() => {
        setGlobalStatus(null);
      }, 7000);

      return {
        error: true,
        message:
          err.response?.data.message ||
          "Erro ao conectar com o servidor, tente novamente mais tarde",
        technicalError: false,
      };
    }
  };

  const getProductsForHome = useCallback(async (): Promise<
    SucessApiResponse<HomeProductsResponse> | ErrorApiResponse
  > => {
    try {
      const response = await AxiosConfig.get(`products/display/home`);

      return response.data;
    } catch (error: unknown) {
      const err = error as AxiosError<ErrorApiResponse>;
      console.error("Erro na exibição dos produtos no carrossel: ", err);

      return {
        error: true,
        message:
          err.response?.data.message ||
          "Erro ao conectar com o servidor, tente novamente mais tarde",
        technicalError: false,
      };
    }
  }, []);

  const getProductsForDepartments = useCallback(
    async ({
      department,
      subcategory,
      page,
      limit,
      filters,
    }: DepartmentsInfo): Promise<
      SucessApiResponse<DepartmentProductsResponse> | ErrorApiResponse
    > => {
      try {
        const response = await AxiosConfig.get(`products/display/department`, {
          params: {
            department,
            subcategory,
            page,
            limit,
            filters: JSON.stringify(filters),
          },
        });

        return response.data;
      } catch (error: unknown) {
        const err = error as AxiosError<ErrorApiResponse>;
        console.error("Erro ao buscar produtos no departamento: ", err);

        return {
          error: true,
          message:
            err.response?.data.message ||
            "Erro ao conectar com o servidor, tente novamente mais tarde",
          technicalError: false,
        };
      }
    },
    [],
  );

  const searchProducts = useCallback(
    async ({
      term,
      page = 1,
      limit = 20,
      filters,
    }: SearchProductsParams): Promise<
      SucessApiResponse<SearchProductsResponse> | ErrorApiResponse
    > => {
      try {
        const response = await AxiosConfig.get("products/search/results", {
          params: {
            q: term.trim(),
            page,
            limit,
            filters: JSON.stringify(filters),
          },
        });

        return response.data;
      } catch (error: unknown) {
        const err = error as AxiosError<ErrorApiResponse>;
        console.error("Erro ao pesquisar produtos: ", err);

        return {
          error: true,
          message:
            err.response?.data.message ||
            "Erro ao conectar com o servidor, tente novamente mais tarde",
          technicalError: false,
        };
      }
    },
    [],
  );

  const getSearchSuggestions = useCallback(
    async (
      term: string,
      limit?: 5,
    ): Promise<
      SucessApiResponse<SearchSuggestionsResponse> | ErrorApiResponse
    > => {
      try {
        const response = await AxiosConfig.get("products/search/suggestions", {
          params: {
            q: term.trim(),
            limit,
          },
        });

        return response.data;
      } catch (error: unknown) {
        const err = error as AxiosError<ErrorApiResponse>;
        console.error("Erro ao buscar sugestões: ", err);

        return {
          error: true,
          message:
            err.response?.data.message ||
            "Erro ao conectar com o servidor, tente novamente mais tarde",
          technicalError: false,
        };
      }
    },
    [],
  );

  const getProductData = useCallback(
    async (
      id: string,
    ): Promise<SucessApiResponse<ProductDataResponse> | ErrorApiResponse> => {
      try {
        const response = await AxiosConfig.get("products/display/product", {
          params: {
            id,
          },
        });

        return response.data;
      } catch (error: unknown) {
        const err = error as AxiosError<ErrorApiResponse>;
        console.error("Erro ao buscar dados do produto: ", err);

        return {
          error: true,
          message:
            err.response?.data.message ||
            "Erro ao conectar com o servidor, tente novamente mais tarde",
          technicalError: false,
        };
      }
    },
    [],
  );

  return {
    createProduct,
    uploadProductImages,
    getProductsForHome,
    getProductsForDepartments,
    searchProducts,
    getSearchSuggestions,
    getProductData,
  };
};
