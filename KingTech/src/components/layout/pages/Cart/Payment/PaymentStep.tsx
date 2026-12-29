/* eslint-disable no-unused-vars */
import React, { useEffect, useMemo, useState } from "react";

import type { ProductsInCart } from "@/types/Products/products";

import "@/style/components/layout/pages/Cart/PaymentStep.css";

type PaymentMethod = "credit_card" | "pix" | "boleto";

interface CreditCardData {
  number: string;
  installments: number;
}

interface PaymentSelection {
  method: PaymentMethod;
  creditCard: CreditCardData;
  pixCode: string;
  boletoBarcode: string;
  total: number;
  installmentValue?: number;
}

interface PaymentStepProps {
  products: ProductsInCart[];
  onPaymentChange?: (payment: PaymentSelection) => void;
}

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);

const formatCardNumber = (value: string) => {
  const digits = value.replace(/\D/g, "").slice(0, 19);

  return digits.replace(/(.{4})(?=.)/g, "$1 ");
};

const getMethodLabel = (method: PaymentMethod) => {
  switch (method) {
    case "credit_card":
      return "Cartão de crédito";
    case "pix":
      return "PIX";
    case "boleto":
      return "Boleto bancário";
  }
};

const PaymentStep = ({ products, onPaymentChange }: PaymentStepProps) => {
  const [method, setMethod] = useState<PaymentMethod>("pix");
  const [cardNumber, setCardNumber] = useState("");
  const [installments, setInstallments] = useState(1);
  const [pixCode, setPixCode] = useState(
    "00020126360014BR.GOV.BCB.PIX0114+5500000000005204000053039865405100.005802BR5908KingTech6009SAO PAULO62070503***6304PORT",
  );
  const [boletoBarcode, setBoletoBarcode] = useState(
    "23793.38128 60000.000003 00000.000009 1 99990000010000",
  );

  const totals = useMemo(() => {
    return products.reduce(
      (result, product) => {
        const quantity = product.quantity || 1;

        result.creditCard += product.priceCard * quantity;
        result.pix += product.pricePix * quantity;
        result.boleto += (product.prevPrice ?? product.priceCard) * quantity;

        return result;
      },
      {
        creditCard: 0,
        pix: 0,
        boleto: 0,
      },
    );
  }, [products]);

  const total = useMemo(() => {
    switch (method) {
      case "credit_card":
        return totals.creditCard;
      case "pix":
        return totals.pix;
      case "boleto":
        return totals.boleto;
    }
  }, [method, totals]);

  const installmentValue =
    method === "credit_card" ? total / installments : undefined;

  useEffect(() => {
    onPaymentChange?.({
      method,
      creditCard: {
        number: method === "credit_card" ? cardNumber : "",
        installments: method === "credit_card" ? installments : 1,
      },
      pixCode: method === "pix" ? pixCode : "",
      boletoBarcode: method === "boleto" ? boletoBarcode : "",
      total,
      installmentValue,
    });
  }, [
    boletoBarcode,
    cardNumber,
    installments,
    installmentValue,
    method,
    onPaymentChange,
    pixCode,
    total,
  ]);

  const selectMethod = (nextMethod: PaymentMethod) => {
    setMethod(nextMethod);
  };

  const handleCardNumberChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const value = formatCardNumber(event.target.value);
    setCardNumber(value);
  };

  const handleInstallmentsChange = (
    event: React.ChangeEvent<HTMLSelectElement>,
  ) => {
    const value = Number(event.target.value);
    setInstallments(value);
  };

  const handlePixCodeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setPixCode(value);
  };

  const handleBoletoBarcodeChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const value = event.target.value;
    setBoletoBarcode(value);
  };

  const cardDigits = cardNumber.replace(/\D/g, "");
  const cardIsValidLength = cardDigits.length >= 13 && cardDigits.length <= 19;

  return (
    <section
      className="payment-step"
      aria-label="Escolha e informações de pagamento"
    >
      <section className="payment-method-section">
        <h2>Método de pagamento</h2>

        <div className="payment-method-options">
          <label
            className={`payment-method-option ${
              method === "pix" ? "active" : ""
            }`}
          >
            <input
              type="radio"
              name="payment_method"
              value="pix"
              checked={method === "pix"}
              onChange={() => selectMethod("pix")}
            />
            <span>PIX</span>
            <small>Pagamento à vista</small>
          </label>

          <label
            className={`payment-method-option ${
              method === "credit_card" ? "active" : ""
            }`}
          >
            <input
              type="radio"
              name="payment_method"
              value="credit_card"
              checked={method === "credit_card"}
              onChange={() => selectMethod("credit_card")}
            />
            <span>Cartão de crédito</span>
            <small>Parcelamento disponível</small>
          </label>

          <label
            className={`payment-method-option ${
              method === "boleto" ? "active" : ""
            }`}
          >
            <input
              type="radio"
              name="payment_method"
              value="boleto"
              checked={method === "boleto"}
              onChange={() => selectMethod("boleto")}
            />
            <span>Boleto bancário</span>
            <small>Pagamento à vista</small>
          </label>
        </div>
      </section>

      {method === "credit_card" && (
        <section className="payment-information">
          <h2>Dados do cartão</h2>

          <div className="payment-card-fields">
            <label className="payment-field">
              <span>Número do cartão</span>
              <input
                type="text"
                name="card_number"
                inputMode="numeric"
                autoComplete="cc-number"
                value={cardNumber}
                onChange={handleCardNumberChange}
                placeholder="0000 0000 0000 0000"
                maxLength={23}
                required
              />
              {cardNumber && !cardIsValidLength && (
                <small className="payment-field-error">
                  O número do cartão deve conter entre 13 e 19 dígitos.
                </small>
              )}
            </label>

            <label className="payment-field">
              <span>Parcelas</span>
              <select
                name="card_installments"
                value={installments}
                onChange={handleInstallmentsChange}
              >
                {Array.from({ length: 12 }, (_, index) => index + 1).map(
                  (number) => (
                    <option key={number} value={number}>
                      {number}x
                    </option>
                  ),
                )}
              </select>
            </label>
          </div>

          <p className="payment-security-note">
            Por se tratar de um projeto de portfólio, estes dados não são
            enviados ou armazenados. O número será usado somente para
            apresentação no resumo da confirmação.
          </p>
        </section>
      )}

      {method === "pix" && (
        <section className="payment-information">
          <h2>Pagamento por PIX</h2>
          <label className="payment-field">
            <span>Código PIX fictício</span>
            <input
              type="text"
              name="pix_code"
              value={pixCode}
              onChange={handlePixCodeChange}
              placeholder="Cole ou informe um código PIX fictício"
            />
          </label>
          <p className="payment-fictitious-note">
            Este código é apenas uma demonstração e não será enviado à API nem
            utilizado para efetuar um pagamento real.
          </p>
        </section>
      )}

      {method === "boleto" && (
        <section className="payment-information">
          <h2>Pagamento por boleto</h2>
          <label className="payment-field">
            <span>Linha digitável fictícia</span>
            <input
              type="text"
              name="boleto_barcode"
              value={boletoBarcode}
              onChange={handleBoletoBarcodeChange}
              placeholder="Informe uma linha digitável fictícia"
            />
          </label>
          <p className="payment-fictitious-note">
            O boleto é fictício. Esta informação não será enviada à API nem
            utilizada para emitir ou pagar um boleto real.
          </p>
        </section>
      )}

      <aside className="payment-summary" aria-label="Resumo do pagamento">
        <h2>Resumo do pagamento</h2>

        <dl>
          <div>
            <dt>Método</dt>
            <dd>{getMethodLabel(method)}</dd>
          </div>

          {method === "credit_card" && cardNumber && (
            <div>
              <dt>Cartão</dt>
              <dd>•••• •••• •••• {cardDigits.slice(-4)}</dd>
            </div>
          )}

          {method === "credit_card" && (
            <div>
              <dt>Parcelamento</dt>
              <dd>
                {installments}x de {formatCurrency(installmentValue ?? 0)}
              </dd>
            </div>
          )}

          {method === "pix" && pixCode && (
            <div>
              <dt>PIX</dt>
              <dd className="payment-summary-code">
                {pixCode.slice(0, 18)}...
              </dd>
            </div>
          )}

          {method === "boleto" && boletoBarcode && (
            <div>
              <dt>Boleto</dt>
              <dd className="payment-summary-code">
                {boletoBarcode.slice(0, 18)}...
              </dd>
            </div>
          )}

          <div className="payment-summary-total">
            <dt>Total</dt>
            <dd>{formatCurrency(total)}</dd>
          </div>
        </dl>

        {method === "pix" && (
          <p>Valor calculado com os preços PIX cadastrados no carrinho.</p>
        )}

        {method === "boleto" && (
          <p>
            Valor calculado com o preço original ou o preço disponível do
            carrinho.
          </p>
        )}
      </aside>
    </section>
  );
};

export default PaymentStep;
