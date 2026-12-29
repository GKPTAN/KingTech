import { ClipLoader } from "react-spinners";

import { useOrderSummary } from "@/hooks/useCheckoutOrder";

import { orderStatusLabel, paymentStatusLabel } from "@/types/Cart/orderSummary";

import "@/style/components/layout/pages/Cart/ConfirmBuyStep.css";

interface ConfirmBuyStepProps {
  orderId?: string;
}

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);

const formatDate = (value: string) =>
  new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(value));

const paymentMethodLabel = (method: string) => {
  const labels: Record<string, string> = {
    credit_card: "Cartão de crédito",
    pix: "PIX",
    boleto: "Boleto bancário",
  };

  return labels[method] ?? method;
};

const ConfirmBuyStep = ({ orderId }: ConfirmBuyStepProps) => {
  const {
    data: summary,
    isPending,
    isError,
    error,
  } = useOrderSummary(orderId);

  if (!orderId) {
    return (
      <p className="confirm-buy-empty">
        Pedido ainda não confirmado.
      </p>
    );
  }

  if (isPending) {
    return (
      <div className="confirm-buy-load" role="status">
        <ClipLoader
          color="#047973"
          size={70}
          aria-label="Carregando resumo do pedido"
        />
        <span>Carregando resumo do pedido...</span>
      </div>
    );
  }

  if (isError) {
    return (
      <p className="confirm-buy-error" role="alert">
        {error instanceof Error
          ? error.message
          : "Não foi possível carregar o resumo do pedido."}
      </p>
    );
  }

  if (!summary) {
    return null;
  }

  return (
    <section
      className="confirm-buy"
      aria-label="Resumo confirmado da compra"
    >
      <section className="confirm-buy-card">
        <h2>Pedido confirmado</h2>

        <div className="confirm-buy-order-number">
          <span>Número do pedido</span>
          <strong>{summary.order.orderNumber}</strong>
        </div>

        <p>
          Status: <strong>{orderStatusLabel(summary.order.status)}</strong>
        </p>

        {summary.order.statusMessage && (
          <p>{summary.order.statusMessage}</p>
        )}

        <p>
          Criado em: {formatDate(summary.order.createdAt)}
        </p>
      </section>

      <section className="confirm-buy-card">
        <h2>Resumo do pedido</h2>

        <div className="confirm-buy-products">
          {summary.items.map((item) => (
            <div
              className="confirm-buy-product"
              key={item.id}
            >
              <div>
                <strong>{item.productName}</strong>
                <span>
                  Código: {item.productCode} · Quantidade: {item.quantity}
                </span>
              </div>

              <div className="confirm-buy-product-prices">
                <span>
                  {formatCurrency(item.unitPrice)} cada
                </span>
                <strong>
                  {formatCurrency(item.totalPrice)}
                </strong>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="confirm-buy-grid">
        <section className="confirm-buy-card">
          <h2>Endereço de entrega</h2>
          <address className="confirm-buy-address">
            <strong>{summary.address.recipientName}</strong>
            <span>
              {summary.address.street}, nº {summary.address.number}
            </span>
            {summary.address.complement && (
              <span>{summary.address.complement}</span>
            )}
            <span>
              {summary.address.neighborhood} -{" "}
              {summary.address.city} - {summary.address.state}
            </span>
            <span>CEP: {summary.address.cep}</span>
          </address>
        </section>

        <section className="confirm-buy-card">
          <h2>Pagamento</h2>
          <dl className="confirm-buy-payment">
            <div>
              <dt>Método</dt>
              <dd>
                {paymentMethodLabel(summary.payment.method)}
              </dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{paymentStatusLabel(summary.payment.status)}</dd>
            </div>
            {summary.payment.installments != null && (
              <div>
                <dt>Parcelas</dt>
                <dd>{summary.payment.installments}x</dd>
              </div>
            )}
            {summary.payment.paidAt && (
              <div>
                <dt>Pago em</dt>
                <dd>
                  {formatDate(summary.payment.paidAt)}
                </dd>
              </div>
            )}
          </dl>
        </section>
      </div>

      <section className="confirm-buy-card confirm-buy-totals">
        <h2>Valores finais</h2>
        <dl>
          <div>
            <dt>Subtotal</dt>
            <dd>{formatCurrency(summary.order.subtotal)}</dd>
          </div>
          <div>
            <dt>Frete</dt>
            <dd>Grátis</dd>
          </div>
          <div className="confirm-buy-total">
            <dt>Total</dt>
            <dd>
              {formatCurrency(summary.order.totalAmount)}
            </dd>
          </div>
        </dl>
      </section>
    </section>
  );
};

export default ConfirmBuyStep;