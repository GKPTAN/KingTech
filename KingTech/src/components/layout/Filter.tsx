/* eslint-disable no-unused-vars */

interface FilterOptions {
  id: number;
  rowData: string;
  name: string;
}

interface FilterProps {
  category: string;
  filters: FilterOptions[];
  selectedValues: string[];
  onToggleFilter: (value: string) => void;
  isMobile?: boolean;
}

const Filter = ({
  category,
  filters,
  selectedValues,
  onToggleFilter,
  isMobile,
}: FilterProps) => {

  return (
    <div className="filter">
      {!isMobile ? (
        <div className="content-filters">
          <h4>{category}</h4>
          <ul className="filter-category-list">
            {category &&
              filters.map((filter) => {
                const value = filter.name.trim().toLocaleLowerCase("pt-BR");
                const uniqueId = `${filter.id}-${filter.name}`;
                return (
                  <li key={uniqueId}>
                    <input
                      type="checkbox"
                      name={filter.rowData}
                      id={uniqueId}
                      checked={selectedValues.includes(value)}
                      onChange={() => onToggleFilter(value)}
                    />
                    <label htmlFor={uniqueId}>{filter.name}</label>
                  </li>
                );
              })}
          </ul>
        </div>
      ) : (
        <div className="content-filters-mobile">
          <h4>{category}</h4>
          <ul className="filter-category-list">
            {category &&
              filters.map((filter) => {
                const value = filter.name.trim().toLocaleLowerCase("pt-BR");
                const uniqueId = `${filter.id}-${filter.name}`;
                return (
                  <li key={uniqueId}>
                    <input
                      type="checkbox"
                      name={filter.rowData}
                      id={uniqueId}
                      checked={selectedValues.includes(value)}
                      onChange={() => onToggleFilter(value)}
                    />
                    <label htmlFor={uniqueId}>{filter.name}</label>
                  </li>
                );
              })}
          </ul>
        </div>
      )}
    </div>
  );
};

export default Filter;
