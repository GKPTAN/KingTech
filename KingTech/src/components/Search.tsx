/* eslint-disable no-unused-vars */
import React, { useState } from "react";
import { MdOutlineSearch } from 'react-icons/md';

import type { SuggestionSearchProduct } from "@/services/productService";

interface SearchProps {
  onSearchChange?: (search: string) => void;
  onSearchSubmit?: (search: string) => void;
  name?: string;
  id?: string;
  value?: string | undefined;
  text?: string;
  button?: boolean;
  asForm?: boolean;
  disabled?: boolean;
  required?: boolean;
  suggestions?: string[];
  apiSuggestions?: SuggestionSearchProduct[];
  isLoadingApiSuggestions?: boolean;
  apiSuggestionsError?: string;
  onApiSuggestionSelect?: (suggestion: SuggestionSearchProduct) => void;
}

const Search = ({
  onSearchChange, 
  onSearchSubmit, 
  name,
  id,
  text = "Pesquise aqui", 
  button = true, 
  asForm = true,
  value,
  disabled = false,
  required = false,
  suggestions,
  apiSuggestions,
  isLoadingApiSuggestions = false,
  apiSuggestionsError,
  onApiSuggestionSelect,
}: SearchProps) => {
  const [search, setSearch] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    setIsOpen(true);
    onSearchChange?.(e.target.value);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement> | React.MouseEvent | React.KeyboardEvent) => {
    e.preventDefault();
    onSearchSubmit?.(search.trim());
    setIsOpen(false);
  };

  const handleSelect = (sug: string) => {
    onSearchChange?.(sug);
    setSearch(sug);
    setIsOpen(false);
  };

  const handleSelectApiSuggestion = (product: SuggestionSearchProduct) => {
    setSearch(product.name);
    setIsOpen(false);
    onApiSuggestionSelect?.(product);
  };

  const Tag = asForm ? "form" : "div" as React.ElementType;

  const showApiSuggestions = apiSuggestions !== undefined;
  const hasSuggestionsToShow = showApiSuggestions
    ? isLoadingApiSuggestions || Boolean(apiSuggestionsError) || Boolean(apiSuggestions?.length)
    : Boolean(suggestions?.length);
  const showSuggestions = isOpen && hasSuggestionsToShow;

  return (
    <Tag
      className="search"
      id={id}
      onSubmit={asForm ? handleSubmit : undefined}
    >
        <div className="search-input-container">
          <input
              type="text"
              name={name}
              id={id}
              placeholder={text}
              value={value !== undefined ? value : search}
              onChange={handleChange}
              onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                if (e.key === "Enter" && !asForm) {
                  handleSubmit(e);
                }
              }}
              disabled={disabled}
              required={required}
              autoComplete="off"
              onFocus={() => setIsOpen(true)}
          />

          <ul className={`suggestions ${showSuggestions ? "open" : ""}`}>
            {showApiSuggestions ? (
              <>
                {isLoadingApiSuggestions && (
                  <li className="suggestion">Buscando...</li>
                )}

                {apiSuggestionsError && (
                  <li className="suggestion" role="alert">{apiSuggestionsError}</li>
                )}

                {apiSuggestions?.map((product) => (
                  <li className="suggestion" key={product.id}>
                    <button type="button" onClick={() => handleSelectApiSuggestion(product)}>
                      <span>{product.name}</span>
                    </button>
                  </li>
                ))}
              </>
            ) : (
              suggestions?.map((sug, index) => (
                <li
                  key={index}
                  className="suggestion"
                  onMouseDown={() => handleSelect(sug)}>{sug}</li>
              ))
            )}
          </ul>
        </div>

        {button && 
          <button
            className="button"
            type={asForm ? "submit" : "button"}
            onClick={!asForm ? handleSubmit : undefined}
            aria-label="Pesquisar"
          >
              <MdOutlineSearch />
          </button>
        }
    </Tag>
  );
};

export default Search