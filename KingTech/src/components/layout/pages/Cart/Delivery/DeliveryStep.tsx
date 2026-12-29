import { useMemo, useState } from "react";

import type { AddressData } from "../Address/AddressStep";

import "@/style/components/layout/pages/Cart/DeliveryBuy.css";

interface DeliveryBuyProps {
  address: AddressData;
}

const DeliveryBuy = ({ address }: DeliveryBuyProps) => {
  const [purchaseDate] = useState(() => new Date());

  const estimatedDate = useMemo(() => {
    const date = new Date(purchaseDate);
    date.setDate(date.getDate() + 6);
    return date;
  }, [purchaseDate]);

  const formattedPurchaseDate = new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(purchaseDate);

  const formattedEstimatedDate = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(estimatedDate);

  const addressLine = [
    address.street,
    address.number ? `nº ${address.number}` : "",
  ]
    .filter(Boolean)
    .join(", ");

  const locationLine = [address.neighborhood, address.city, address.state]
    .filter(Boolean)
    .join(" - ");

  const hasAddress = address.cep || addressLine || locationLine;

  return (
    <section className="delivery-buy" aria-label="Informações da entrega">
      <article className="delivery-card">
        <header className="delivery-card-header">
          <span className="delivery-card-label">Endereço de entrega</span>
          {address.nickname && (
            <span className="delivery-address-nickname">
              {address.nickname}
            </span>
          )}
        </header>

        {hasAddress ? (
          <div className="delivery-address">
            {addressLine && <strong>{addressLine}</strong>}

            {address.complement && <span>{address.complement}</span>}

            {locationLine && <span>{locationLine}</span>}

            {address.cep && <span>CEP: {address.cep}</span>}

            {address.reference && (
              <span className="delivery-address-reference">
                Ponto de referência: {address.reference}
              </span>
            )}
          </div>
        ) : (
          <p className="delivery-address-empty">
            Nenhum endereço foi informado.
          </p>
        )}
      </article>

      <article className="delivery-card delivery-estimate">
        <header className="delivery-card-header">
          <span className="delivery-card-label">Prazo estimado</span>
        </header>

        <div className="delivery-estimate-main">
          <strong>Até 7 dias</strong>
          <span>Contando o dia da compra como o primeiro dia</span>
        </div>

        <div className="delivery-dates">
          <div>
            <span>Data da compra</span>
            <strong>{formattedPurchaseDate}</strong>
          </div>

          <div>
            <span>Entrega estimada</span>
            <strong>{formattedEstimatedDate}</strong>
          </div>
        </div>

        <p className="delivery-note">
          Prazo fictício utilizado apenas para demonstração.
        </p>
      </article>
    </section>
  );
};

export default DeliveryBuy;
