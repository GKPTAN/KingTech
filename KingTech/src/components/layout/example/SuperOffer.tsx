// Imports em Home.tsx
import { Link } from "react-router-dom";

import { product as exampleProduct } from "@/data/departmentsData";

const SuperOffer = () => {
  return (
    <section className="super-offer" aria-labelledby="super-offer-title">
      <div className="super-offer__content">
        <span className="super-offer__eyebrow">
          Oferta especial <span aria-hidden="true">⚡</span>
        </span>

        <h2 id="super-offer-title" className="super-offer__title">
          Super Oferta
        </h2>

        <p className="super-offer__urgency">
          Uma oportunidade para aproveitar agora
        </p>

        <div className="super-offer__product">
          <div className="super-offer__image">
            <img src={exampleProduct.img[0] ?? ""} alt={exampleProduct.name} />
          </div>

          <div className="super-offer__details">
            <span className="super-offer__badge">
              {exampleProduct.descount_pix} OFF no Pix
            </span>

            <h3>{exampleProduct.name}</h3>

            <p className="super-offer__old-price">
              De{" "}
              {new Intl.NumberFormat("pt-BR", {
                style: "currency",
                currency: "BRL",
              }).format(exampleProduct.prev_price ?? 0)}
            </p>

            <p className="super-offer__price">
              {new Intl.NumberFormat("pt-BR", {
                style: "currency",
                currency: "BRL",
              }).format(exampleProduct.price_pix)}
            </p>

            <p className="super-offer__payment">
              ou{" "}
              {new Intl.NumberFormat("pt-BR", {
                style: "currency",
                currency: "BRL",
              }).format(exampleProduct.price_in_card_store ?? 0)}{" "}
              no cartão
            </p>

            <Link
              className="super-offer__button"
              to="/product/big_offer_example"
            >
              Aproveitar oferta
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>

        <span className="super-offer__decoration" aria-hidden="true">
          OFERTA
        </span>
      </div>
    </section>
  );
};

export default SuperOffer;
