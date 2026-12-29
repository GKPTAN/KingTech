import { Link } from "react-router-dom";

import { formatarMoeda } from "@/utils/formatCurrency";

import type { ProductsInCart } from "@/types/Products/products";

interface SummaryCartProps {
  products: ProductsInCart[];
}

const SummaryCart = ({ products }: SummaryCartProps) => {
  const priceTotalProducts =
    products?.reduce(
      (acc, product) => acc + product.priceCard * (product.quantity ?? 1),
      0,
    ) || 0;
  const priceSubtotal =
    products?.reduce(
      (acc, product) =>
        acc +
        (product.prevPrice ?? product.priceCard) *
          (product.quantity ?? 1),
      0,
    ) || 0;
  const priceInPix =
    products?.reduce(
      (acc, product) => acc + product.pricePix * (product.quantity ?? 1),
      0,
    ) || 0;
  const totalQuantity =
    products?.reduce((acc, product) => acc + (product.quantity ?? 1), 0) || 0;

  return (
    <div className="summary-cart">
      <div className="price_quantity">
        <p>Produtos ({totalQuantity})</p>
        <strong>{formatarMoeda(priceTotalProducts)}</strong>
      </div>
      {priceSubtotal > 0 && (
        <div className="subtotal">
          <p>Subtotal:</p>
          <span>{formatarMoeda(priceSubtotal)}</span>
        </div>
      )}
      <div className="frete">
        <p>Frete:</p>
        <strong>Grátis</strong>
      </div>
      <div className="info-price">
        <h3>Formas de pagamento</h3>
        <div className="pay-methods">
          <div className="pix">
            <div className="payment-title">
              <h4>PIX</h4>
              {priceTotalProducts > priceInPix && (
                <strong>
                  economize {formatarMoeda(priceTotalProducts - priceInPix)}
                </strong>
              )}
            </div>
            <p className="price_pix">{formatarMoeda(priceInPix)}</p>
            {priceTotalProducts > priceInPix && (
              <span>Desconto aplicado no pagamento via pix</span>
            )}
          </div>
          <div className="card">
            <div className="payment-title">
              <h4>Cartão de crédito</h4>
              {priceSubtotal > priceTotalProducts && (
                <strong>
                  economize {formatarMoeda(priceSubtotal - priceTotalProducts)}
                </strong>
              )}
            </div>
            <p className="price_card">{formatarMoeda(priceTotalProducts)}</p>
            <span>
              ou em até 10x de {formatarMoeda(priceTotalProducts / 10)}
            </span>
          </div>
        </div>
      </div>
      <div className="special">
        <p>Você tem algum código de cupom?</p>
        <div className="coupon-field">
          <input
            type="text"
            name="cupom"
            id="cupom_user"
            placeholder="Inserir código de cupom"
          />
          <button type="button">Aplicar</button>
        </div>
        <Link to="/">Quer comprar mais produtos?</Link>
      </div>
    </div>
  );
};

export default SummaryCart;
