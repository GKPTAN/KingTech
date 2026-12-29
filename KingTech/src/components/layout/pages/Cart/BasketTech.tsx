/* eslint-disable no-unused-vars */

import type { ProductsInCart } from "@/types/Products/products";

import ListProductsCart from "./ListProductsCart";
import SummaryCart from "./SummaryCart";

interface BasketTechProps {
  products: ProductsInCart[];
  quantities: Record<string, number>;
  onQuantityChange: (productId: string | number, quantity: number) => void;
  handleRemove: (productId: string | number) => void;
  isRemovingProduct: boolean;
  isRemovingAll: boolean;
  removingVariable: string | undefined;
}

const BasketTech = ({
  products,
  quantities,
  onQuantityChange,
  handleRemove,
  isRemovingProduct,
  isRemovingAll,
  removingVariable,
}: BasketTechProps) => {
  const productsWithQuantities = products.map((product) => ({
    ...product,
    quantity: quantities[String(product.id)] ?? product.quantity ?? 1,
  }));

  return (
    <div className="basket-tech">
      <ListProductsCart
        products={products ?? []}
        remove={handleRemove}
        isRemoving={isRemovingProduct}
        isRemovingAll={isRemovingAll}
        removingVariable={removingVariable}
        quantities={quantities}
        onQuantityChange={onQuantityChange}
      />
      <SummaryCart products={productsWithQuantities} />
    </div>
  );
};

export default BasketTech;
