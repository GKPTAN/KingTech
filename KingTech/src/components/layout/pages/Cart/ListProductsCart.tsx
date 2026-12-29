/* eslint-disable no-unused-vars */
import { TiDelete, TiMinus, TiPlus } from "react-icons/ti";
import { RingLoader } from "react-spinners";

import type { ProductsInCart } from "@/types/Products/products";

import Button from "@/components/layout/Button";

interface ListProductsCartProps {
  products: ProductsInCart[];
  remove: (productId: string | number) => void;
  isRemoving: boolean;
  isRemovingAll: boolean;
  removingVariable: string | undefined;
  quantities: Record<string, number>;
  onQuantityChange: (productId: string | number, quantity: number) => void;
}

const ListProductsCart = ({
  products,
  remove,
  isRemoving,
  isRemovingAll,
  removingVariable,
  quantities,
  onQuantityChange,
}: ListProductsCartProps) => {
  return (
    <ul className="list-products-cart">
      {products &&
        products.map((product) => (
          <li className="item" key={product.id}>
            <div className="delete">
              <Button
                type={"button"}
                nameAction={
                  isRemoving && removingVariable === product.id ? `` : "remover"
                }
                className="btn-remove-product"
                disabled={isRemoving || isRemovingAll}
                onClick={() => remove(product.id)}
                icon={
                  isRemoving && removingVariable === product.id ? (
                    <RingLoader
                      color="#fff"
                      size={30}
                      aria-label="Loading Spinner"
                    />
                  ) : (
                    <TiDelete size={30} />
                  )
                }
              />
            </div>
            <div className="product-cart">
              <img src={product.img} alt={product.alt} />
              <div className="info-prod">
                <p className="brand">{product.brand}</p>
                <h3 className="name-product">{product.name}</h3>
                <p className="code-product">
                  Código do produto: {product.code}
                </p>
                <div className="tags">
                  {product.tags.map((tag, index) => (
                    <span className="tag" key={index}>
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              {/* <div className="services">
                        <p>Serviços</p>
                        <ul className="list-services">
                            <li>
                                <input type="radio" name="switch-service" id="switch_service" checked/>
                                <label htmlFor="switch_service">Sem garantia</label>
                            </li>
                            <li>
                                <input type="radio" name="switch-service" id="switch_service_1"/>
                                <label htmlFor="switch_service_1">Garantia estendida - 12 meses em 12x de R$ 11,50</label>
                            </li>
                            <li>
                                <input type="radio" name="switch-service" id="switch_service_2"/>
                                <label htmlFor="switch_service_1">Garantia estendida - 24 meses em 24x de R$ 6,90</label>
                            </li>
                        </ul>
                    </div> */}
              <div className="quantity">
                <label htmlFor={`quantity-product-${product.id}`}>
                  Quantidade
                </label>
                <div className="quantity-controls">
                  <Button
                    type="button"
                    nameAction=""
                    className="quantity-button"
                    disabled={
                      (quantities[String(product.id)] ??
                        product.quantity ??
                        1) <= 1
                    }
                    onClick={() =>
                      onQuantityChange(
                        product.id,
                        (quantities[String(product.id)] ??
                          product.quantity ??
                          1) - 1,
                      )
                    }
                    icon={<TiMinus size={18} />}
                  />
                  <input
                    type="number"
                    name="quantity"
                    id={`quantity-product-${product.id}`}
                    min={1}
                    max={99}
                    value={
                      quantities[String(product.id)] ?? product.quantity ?? 1
                    }
                    onChange={(event) =>
                      onQuantityChange(
                        product.id,
                        event.target.value === ""
                          ? 1
                          : Number(event.target.value),
                      )
                    }
                  />
                  <Button
                    type="button"
                    nameAction=""
                    className="quantity-button"
                    disabled={
                      (quantities[String(product.id)] ??
                        product.quantity ??
                        1) >= 99
                    }
                    onClick={() =>
                      onQuantityChange(
                        product.id,
                        (quantities[String(product.id)] ??
                          product.quantity ??
                          1) + 1,
                      )
                    }
                    icon={<TiPlus size={18} />}
                  />
                </div>
              </div>
              <div className="info-payment">
                {product.prevPrice && (
                  <p className="prev-price">
                    R${" "}
                    {(
                      product.prevPrice *
                      (quantities[String(product.id)] ?? product.quantity ?? 1)
                    ).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                  </p>
                )}
                <p className="price">
                  R${" "}
                  {(
                    product.priceCard *
                    (quantities[String(product.id)] ?? product.quantity ?? 1)
                  ).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}{" "}
                  <br />Á vista no PIX R${" "}
                  {(
                    product.pricePix *
                    (quantities[String(product.id)] ?? product.quantity ?? 1)
                  ).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}{" "}
                  <br />
                  ou á vista no cartão R${" "}
                  {(
                    product.priceCard *
                    (quantities[String(product.id)] ?? product.quantity ?? 1)
                  ).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                </p>
                <p>
                  ou em 10x de R${" "}
                  {(
                    Math.floor(
                      ((product.priceCard *
                        (quantities[String(product.id)] ??
                          product.quantity ??
                          1)) /
                        10) *
                        100,
                    ) / 100
                  ).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}{" "}
                  sem juros
                </p>
              </div>
            </div>
          </li>
        ))}
    </ul>
  );
};

export default ListProductsCart;
