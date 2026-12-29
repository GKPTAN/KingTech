import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { CiBoxList, CiGrid41 } from "react-icons/ci";
import { ClipLoader } from "react-spinners";

import { useWidthWindow } from "@/hooks/useWindowWidth";

import { useProductService } from "@/services/productService";

import { CardMode } from "@/types/Products/products";

import type { SearchProductsResponse } from "@/services/productService";
import type { SelectedFilters } from "@/types/Products/products";

import Filter from "@/components/layout/Filter";
import PaginationNavbar from "@/components/layout/pages/PaginationNavbar";
import ProductCard from "@/components/layout/ProductCard";

import { categoryFilters, departmentsData } from "@/data/departmentsData";
import "@/style/pages/departments/DepartmentPage.css";
import "@/style/responsive/pages/departments/DepartmentPage.responsive.css";

enum ViewMode {
  GRID = "grid",
  LIST = "list",
}

const ResultSearch = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [typeView, setTypeView] = useState<ViewMode>(ViewMode.GRID);
  const [selectedFilters, setSelectedFilters] = useState<SelectedFilters>({});

  const term = searchParams.get("q")?.trim() ?? "";
  const requestedPage = Number(searchParams.get("page") ?? "1");
  const currentPage =
    Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  let widthWindow = useWidthWindow();
  const productsPerPage = typeView === ViewMode.LIST ? 8 : 20;
  const { searchProducts } = useProductService();

  const fetchSearchPage = async (
    page: number,
    limit: number,
    filters: SelectedFilters,
  ) => {
    const result = await searchProducts({ term, page, limit, filters });

    if (result.error) {
      throw new Error(result.message);
    }

    return result.data;
  };

  const searchQuery = useQuery<SearchProductsResponse["data"], Error>({
    queryKey: [
      "product-search-results",
      term,
      currentPage,
      productsPerPage,
      selectedFilters,
    ],
    enabled: term.length >= 2,
    queryFn: () =>
      fetchSearchPage(currentPage, productsPerPage, selectedFilters),
  });

  const filterProductsQuery = useQuery<SearchProductsResponse["data"], Error>({
    queryKey: ["product-search-filter-options", term],
    enabled: term.length >= 2,
    queryFn: () => fetchSearchPage(1, 20, {}),
  });

  const normalizeSubcategory = (value: string) =>
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/_/g, " ")
      .trim()
      .replace(/\s+/g, " ");

  const products = searchQuery.data?.products ?? [];
  const productsForFilters = filterProductsQuery.data?.products ?? [];
  const totalCount = searchQuery.data?.totalCount ?? 0;
  const totalPages = Math.ceil(totalCount / productsPerPage);

  const pages = Array.from({ length: totalPages }, (_, index) => ({
    id: index,
    current: index + 1 === currentPage,
  }));

  const allSubcategories = Object.values(departmentsData).flatMap(
    (department) => [...department.subcategories],
  );

  const productSubcategories = new Set(
    productsForFilters.map((product) => {
      const matchedSubcategory = allSubcategories.find(
        (subcategory) =>
          subcategory.slug === product.subcategory ||
          normalizeSubcategory(subcategory.name) ===
            normalizeSubcategory(product.subcategory),
      );

      return normalizeSubcategory(
        matchedSubcategory?.name ?? product.subcategory,
      );
    }),
  );

  const filtersToShow = categoryFilters.filter((filterGroup) => {
    if (filterGroup.departments === "all") return true;

    const filterSubcategories = Array.isArray(filterGroup.departments)
      ? filterGroup.departments
      : [filterGroup.departments];

    return filterSubcategories.some((subcategory) =>
      productSubcategories.has(normalizeSubcategory(subcategory)),
    );
  });

  const changeView = (view: ViewMode) => {
    setTypeView(view);

    if (term) {
      setSearchParams({ q: term, page: "1" });
    }
  };

  const changePage = (page: number) => {
    setSearchParams({ q: term, page: String(page) });
  };

  const toggleFilter = (category: string, value: string) => {
    const normalizedValue = value.trim().toLocaleLowerCase("pt-BR");

    setSelectedFilters((current) => {
      const currentValues = current[category] ?? [];
      const nextValues = currentValues.includes(normalizedValue)
        ? currentValues.filter((item) => item !== normalizedValue)
        : [...currentValues, normalizedValue].sort();

      return {
        ...current,
        [category]: nextValues,
      };
    });

    setSearchParams({ q: term, page: "1" });
  };

  return (
    <section className="products-dep">
      <main className="products-content">
        <div className="banner">
          <img src="/image/banner1.webp" alt="banner de promoção" />
        </div>

        <div className="catalog">
          <div className="view-options">
            <p className="quantity-products">
              {totalCount < 1000
                ? totalCount
                : `+ de ${Math.floor(totalCount / 1000) * 1000}`}{" "}
              produtos encontrados para "{term}"
            </p>
            <div className="view-switching">
              <h3>Ver como:</h3>
              <div>
                Lista
                <span
                  className={`list ${typeView === ViewMode.LIST ? "active" : ""}`}
                  onClick={() => changeView(ViewMode.LIST)}
                  aria-label="exibir produtos em lista"
                >
                  <CiBoxList size={widthWindow > 425 ? 20 : 15} />
                </span>
                <span
                  className={`grid ${typeView === ViewMode.GRID ? "active" : ""}`}
                  onClick={() => changeView(ViewMode.GRID)}
                  aria-label="exibir produtos em grade"
                >
                  <CiGrid41 size={widthWindow > 425 ? 20 : 15} />
                </span>
                Grade
              </div>
            </div>
          </div>
          <aside className="filters">
            {filtersToShow.map((filterGroup, idx) =>
              filterGroup.childrens.map((filterCategory) => (
                <Filter
                  key={filterCategory.category + idx}
                  category={filterCategory.category}
                  filters={filterCategory.filters}
                  selectedValues={
                    selectedFilters[filterCategory.category] ?? []
                  }
                  onToggleFilter={(value) =>
                    toggleFilter(filterCategory.category, value)
                  }
                />
              )),
            )}
          </aside>
          <div
            className={`catalog-products ${
              typeView === ViewMode.LIST ? "list" : "grid"
            }`}
          >
            {searchQuery.isPending && (
              <ClipLoader
                className="load_animation"
                color="#25967f"
                speedMultiplier={0.7}
                size={100}
              />
            )}
            {products.length > 0 ? (
              products.map((product) => (
                <ProductCard
                  key={product.id}
                  mode={
                    typeView === ViewMode.GRID
                      ? CardMode.PORTRAIT
                      : CardMode.LIST
                  }
                  name={product.name}
                  id={product.id}
                  img={product.img}
                  prevPrice={product.prevPrice ?? null}
                  price={product.price ?? 0}
                  alt={product.name}
                  button={false}
                />
              ))
            ) : searchQuery.isPending ? null : (
              <p style={{ textAlign: "center" }}>
                Nenhum produto encontrado para "{term}".
              </p>
            )}
          </div>
          {totalPages > 0 && (
            <PaginationNavbar
              pages={pages}
              onPageChange={changePage}
              disablePrev={currentPage === 1}
              disableNext={currentPage >= totalPages}
            />
          )}
        </div>
      </main>
    </section>
  );
};

export default ResultSearch;
