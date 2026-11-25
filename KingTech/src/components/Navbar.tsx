import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { MdList } from "react-icons/md";
import { RiAccountBoxFill, RiShoppingBasketFill } from "react-icons/ri";
import { TbCrown, TbHeartFilled, TbHomeFilled } from "react-icons/tb";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { useWidthWindow } from "@/hooks/useWindowWidth";

import { useProductService } from "@/services/productService";

import { useAuth } from "@/context/useAuth";

import type { SuggestionSearchProduct } from "@/services/productService";

import Search from "./Search";

import logo from "@/assets/logo.png";

interface NavbarProps {
  img?: boolean;
  search: boolean;
  nav: boolean;
  isNavMobile: boolean;
  hidden?: boolean;
}

const Navbar = ({ img, search, nav, isNavMobile, hidden }: NavbarProps) => {

  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { getSearchSuggestions } = useProductService();
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  let widthWindow = useWidthWindow();
  let mediaQuery = 0;

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearchTerm(searchTerm.trim());
    }, 300);

    return () => window.clearTimeout(timeoutId);
  }, [searchTerm]);

  const suggestionsQuery = useQuery({
    queryKey: ["product-search-suggestions", debouncedSearchTerm],
    enabled:
      searchTerm.trim().length >= 2 &&
      debouncedSearchTerm.length >= 2,
    queryFn: async (): Promise<SuggestionSearchProduct[]> => {
      const result = await getSearchSuggestions(debouncedSearchTerm);

      if (result.error) {
        throw new Error(result.message);
      }

      return result.data.products;
    },
  });

  const handleSearchSubmit = (term: string) => {
    const normalizedTerm = term.trim();
    if (normalizedTerm.length < 2) return;

    navigate(`/search?q=${encodeURIComponent(normalizedTerm)}`);
  };

  const handleSuggestionSelect = (product: SuggestionSearchProduct) => {
    setSearchTerm(product.name);
    navigate(
      `/product/${encodeURIComponent(product.id)}/${encodeURIComponent(product.name)}`,
    );
  };

  if (widthWindow <= 768) {
    mediaQuery = 25;
  }

  return (
    <nav className={`navbar ${isNavMobile ? "nav-bottom" : ""} ${hidden ? 'hidden' : ''}`}>
      {img && <img src={logo} alt="logomarca da loja KingTech" />}
      {search && (
        <Search
          value={searchTerm}
          onSearchChange={setSearchTerm}
          onSearchSubmit={handleSearchSubmit}
          apiSuggestions={
            searchTerm.trim().length >= 2 &&
            debouncedSearchTerm === searchTerm.trim()
              ? suggestionsQuery.data ?? []
              : []
          }
          isLoadingApiSuggestions={
            searchTerm.trim().length >= 2 &&
            (suggestionsQuery.isFetching ||
              debouncedSearchTerm !== searchTerm.trim())
          }
          apiSuggestionsError={
            searchTerm.trim().length >= 2 &&
            debouncedSearchTerm === searchTerm.trim() &&
            suggestionsQuery.isError
              ? "Não foi possível carregar as sugestões."
              : undefined
          }
          onApiSuggestionSelect={handleSuggestionSelect}
        />
      )}
      {nav && (
        <ul>
          <li>
            <Link
              to="/favorites"
              className={location.pathname === "/favorites" ? "active" : ""}
            >
              <TbCrown id="crown" />
              <TbHeartFilled size={mediaQuery} />
              Favoritos
            </Link>
          </li>
          <li>
            <Link
              to={user?.id && user ? "/account/dashboard" : "/account/login"}
              className={
                location.pathname.startsWith("/account") ? "active" : ""
              }
            >
              <TbCrown id="crown" />
              <RiAccountBoxFill size={mediaQuery} />
              Conta
            </Link>
          </li>
          <li>
            <Link to="/" className={location.pathname === "/" ? "active" : ""}>
              <TbCrown id="crown" size={mediaQuery} />
              <TbHomeFilled size={mediaQuery} />
              Home
            </Link>
          </li>
          <li>
            <Link
              to="/cart"
              className={location.pathname === "/cart" ? "active" : ""}
            >
              <TbCrown id="crown" />
              <RiShoppingBasketFill size={mediaQuery} />
              Cesta
            </Link>
          </li>
          <li>
            <Link
              to="/departments"
              className={
                location.pathname.startsWith("/departments") ? "active" : ""
              }
            >
              <TbCrown id="crown" />
              <MdList size={mediaQuery} />
              Departamentos
            </Link>
          </li>
        </ul>
      )}
    </nav>
  );
};

export default Navbar;
