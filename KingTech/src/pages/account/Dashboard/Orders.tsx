import { useState } from "react";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  CircularProgress,
  useMediaQuery,
} from "@mui/material";
import {
  Step,
  StepLabel,
  Stepper,
} from "@mui/material";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  CircularProgress as MuiCircularProgress,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import { ClipLoader } from "react-spinners";
import { FiInbox } from "react-icons/fi";
import {
  FiCheckCircle,
  FiChevronDown,
  FiCreditCard,
  FiPackage,
  FiSettings,
  FiTruck,
  FiXCircle,
} from "react-icons/fi";

import {
  useConfirmDelivery,
  useOrders,
} from "@/hooks/useCheckoutOrder";
import { useOrderHistory } from "@/hooks/useOrderHistory";

import "@/style/pages/auth/Dashboard/Orders.css";

const orderSteps = [
  "Aguardando pagamento",
  "Pago",
  "Processando",
  "Enviado",
  "Entregue",
];

const activeStepByStatus: Record<string, number> = {
  pending_payment: 0,
  paid: 1,
  processing: 2,
  shipped: 3,
  delivered: 4,
  cancelled: -1,
};

const statusLabels: Record<string, string> = {
  pending_payment: "Aguardando pagamento",
  paid: "Pago",
  processing: "Processando",
  shipped: "Enviado",
  delivered: "Entregue",
  cancelled: "Cancelado",
};

const processingReasonLabels: Record<string, string> = {
  awaiting_stock: "Aguardando reposição de estoque",
};

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);

const formatDate = (value: string) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Data inválida";
  }

  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(date);
};

const statusPresentation: Record<
  string,
  {
    title: string;
    description: string;
  }
> = {
  pending_payment: {
    title: "Aguardando confirmação",
    description: "Estamos aguardando a confirmação do pagamento.",
  },
  paid: {
    title: "Em processamento",
    description: "Seu pedido foi confirmado e está sendo preparado.",
  },
  processing: {
    title: "Em processamento",
    description: "Seu pedido está sendo preparado para envio.",
  },
  shipped: {
    title: "A caminho",
    description: "Seu pedido saiu para entrega.",
  },
  delivered: {
    title: "Pedido entregue",
    description: "Seu pedido foi entregue.",
  },
  cancelled: {
    title: "Pedido cancelado",
    description: "Este pedido foi cancelado.",
  },
};

const StatusIcon = ({ status }: { status: string }) => {
  const iconSize = 30;

  switch (status) {
    case "pending_payment":
      return <FiCreditCard size={iconSize} />;
    case "paid":
    case "processing":
      return <FiSettings size={iconSize} />;
    case "shipped":
      return <FiTruck size={iconSize} />;
    case "delivered":
      return <FiCheckCircle size={iconSize} />;
    case "cancelled":
      return <FiXCircle size={iconSize} />;
    default:
      return <FiPackage size={iconSize} />;
  }
};

const Orders = () => {
  const [activeTab, setActiveTab] = useState<"active" | "history">(
    "active",
  );
  const [deliveryOrderId, setDeliveryOrderId] = useState<
    string | null
  >(null);

  const {
    data: orders,
    isPending,
    isError,
  } = useOrders();
  const {
    data: history,
    isPending: isHistoryPending,
    isError: isHistoryError,
  } = useOrderHistory();
  const confirmDeliveryMutation = useConfirmDelivery();

  const isMobile = useMediaQuery("(max-width: 700px)");

  if (
    activeTab === "active"
      ? isPending
      : isHistoryPending
  ) {
    return (
      <main
        className="orders-page orders-loading"
        aria-label="Carregando pedidos"
      >
        <ClipLoader
          color="#047973"
          size={64}
          aria-label="Carregando pedidos"
        />
        <span>Carregando pedidos...</span>
      </main>
    );
  }

  if (
    activeTab === "active"
      ? isError
      : isHistoryError
  ) {
    return (
      <main className="orders-page">
        <div className="orders-alert" role="alert">
          Não foi possível carregar seus pedidos.
        </div>
      </main>
    );
  }

  if (
    activeTab === "active"
      ? !orders || orders.length === 0
      : !history || history.length === 0
  ) {
    return (
      <main className="orders-page">
        <header className="orders-heading">
          <h1>Meus pedidos</h1>
        </header>

        <Tabs
          className="orders-tabs"
          value={activeTab}
          onChange={(_, value) =>
            setActiveTab(value as "active" | "history")
          }
        >
          <Tab value="active" label="Pedidos ativos" />
          <Tab value="history" label="Histórico" />
        </Tabs>

        <section
          className="orders-empty"
          aria-label="Nenhum pedido encontrado"
        >
          <FiInbox size={58} aria-hidden="true" />
          <h2>
            {activeTab === "active"
              ? "Nenhum pedido encontrado"
              : "Nenhum pedido no histórico"}
          </h2>
          <p>
            {activeTab === "active"
              ? "Quando você fizer uma compra, ela aparecerá aqui."
              : "Pedidos confirmados aparecerão aqui."}
          </p>
        </section>
      </main>
    );
  }

  const handleConfirmDelivery = async () => {
    if (!deliveryOrderId) return;

    try {
      await confirmDeliveryMutation.mutateAsync(deliveryOrderId);
      setDeliveryOrderId(null);
    } catch (error) {
      console.error("Erro ao confirmar entrega:", error);
    }
  };

  const activeOrdersCount = orders?.length ?? 0;

  return (
    <main className="orders-page">
      <header className="orders-heading">
        <div>
          <h1>Meus pedidos</h1>
          <p>
            {activeOrdersCount}{" "}
            {activeOrdersCount === 1
              ? "pedido realizado"
              : "pedidos realizados"}
          </p>
        </div>
      </header>

      <Tabs
        className="orders-tabs"
        value={activeTab}
        onChange={(_, value) =>
          setActiveTab(value as "active" | "history")
        }
      >
        <Tab value="active" label="Pedidos ativos" />
        <Tab value="history" label="Histórico" />
      </Tabs>

      {activeTab === "history" ? (
        <div className="orders-history-list">
          {history?.map((order) => (
            <article
              className="order-history-card"
              key={order.id}
            >
              <header className="order-history-card-header">
                <div>
                  <span>Pedido</span>
                  <h2>{order.order_number}</h2>
                </div>
                <strong>
                  {formatCurrency(order.total_amount)}
                </strong>
              </header>

              <p className="order-history-status">
                {statusLabels[order.status] ?? order.status}
              </p>

              <div className="order-history-items">
                {order.snapshot.items.map((item, index) => (
                  <div
                    className="order-history-item"
                    key={`${item.product_code}-${index}`}
                  >
                    <span>{item.product_name}</span>
                    <span>{item.quantity}x</span>
                    <strong>
                      {formatCurrency(item.total_price)}
                    </strong>
                  </div>
                ))}
              </div>

              <footer className="order-history-dates">
                <span>
                  Comprado em: {formatDate(order.purchased_at)}
                </span>
                <span>
                  Arquivado em: {formatDate(order.archived_at)}
                </span>
              </footer>
            </article>
          ))}
        </div>
      ) : (
        <div className="orders-list">
          {orders?.map((order) => {
            const items = order.items ?? [];
            const activeStep =
              activeStepByStatus[order.status] ?? 0;
            const itemCount = items.reduce(
              (total, item) => total + item.quantity,
              0,
            );
            const presentation =
              statusPresentation[order.status] ??
              statusPresentation.processing;
            const processingReason =
              order.processing_reason
                ? processingReasonLabels[order.processing_reason] ??
                  order.processing_reason
                : null;

            return (
              <Accordion
                className="order-card"
                key={order.id}
                disableGutters
                square={false}
              >
                <AccordionSummary
                  className="order-card-summary"
                  expandIcon={<FiChevronDown size={20} />}
                  aria-controls={`${order.id}-details`}
                  id={`${order.id}-summary`}
                >
                  <div className="order-card-summary-content">
                    <header className="order-card-header">
                      <div className="order-number">
                        <span>Pedido</span>
                        <h2>{order.order_number}</h2>
                      </div>

                      <div className="order-summary">
                        <span>Total</span>
                        <strong>{formatCurrency(order.total_amount)}</strong>
                      </div>
                    </header>

                    <div
                      className={`order-current-status order-status-${order.status}`}
                    >
                      <div className="order-current-status-icon">
                        <StatusIcon status={order.status} />
                      </div>

                      <div className="order-current-status-content">
                        <span className="order-status-badge">
                          {statusLabels[order.status] ?? order.status}
                        </span>
                        <h3>{presentation.title}</h3>
                        <p>
                          {order.status_message ||
                            processingReason ||
                            presentation.description}
                        </p>
                        <small>
                          Atualizado em {formatDate(order.updated_at)}
                        </small>
                      </div>
                    </div>

                    <div className="order-quick-info">
                      <div>
                        <span>Produtos</span>
                        <strong>
                          {itemCount} {itemCount === 1 ? "item" : "itens"}
                        </strong>
                      </div>
                      <div>
                        <span>Criado em</span>
                        <strong>{formatDate(order.created_at)}</strong>
                      </div>
                    </div>

                    {order.status === "shipped" && (
                      <Box
                        className="order-confirm-delivery"
                        onClick={(event) => event.stopPropagation()}
                      >
                        <Typography>
                          Seu pedido já foi entregue?
                        </Typography>
                        <Button
                          variant="contained"
                          sx={{ backgroundColor: "#047973" }}
                          onClick={() => setDeliveryOrderId(order.id)}
                        >
                          Confirmar entrega
                        </Button>
                      </Box>
                    )}

                    <div className="order-details-toggle">
                      <span>Ver detalhes do pedido</span>
                    </div>
                  </div>
                </AccordionSummary>

                <AccordionDetails
                  id={`${order.id}-details`}
                  className="order-details"
                >
                  {order.status === "cancelled" ? (
                    <div className="order-details-stepper order-stepper-cancelled">
                      <Stepper activeStep={0}>
                        <Step active>
                          <StepLabel>Pedido cancelado</StepLabel>
                        </Step>
                      </Stepper>
                    </div>
                  ) : (
                    <div className="order-details-stepper">
                      <Stepper
                        activeStep={activeStep}
                        alternativeLabel={!isMobile}
                        orientation={isMobile ? "vertical" : "horizontal"}
                      >
                        {orderSteps.map((label, index) => {
                          const shouldShowProgress =
                            activeStep >= 0 &&
                            activeStep < orderSteps.length - 1 &&
                            index === activeStep + 1;

                          return (
                            <Step key={label}>
                              <StepLabel
                                icon={
                                  shouldShowProgress ? (
                                    <CircularProgress
                                      aria-label={`Próxima etapa: ${label}`}
                                      className="order-next-step-progress"
                                      size={24}
                                      thickness={4}
                                      color="inherit"
                                    />
                                  ) : undefined
                                }
                              >
                                {label}
                              </StepLabel>
                            </Step>
                          );
                        })}
                      </Stepper>
                    </div>
                  )}

                  <section
                    className="order-items"
                    aria-label={`Produtos do pedido ${order.order_number}`}
                  >
                    <h3>Produtos</h3>

                    {items.length === 0 ? (
                      <p className="order-items-empty">
                        Nenhum item encontrado para este pedido.
                      </p>
                    ) : (
                      <div className="order-items-list">
                        {items.map((item) => (
                          <article
                            className="order-item"
                            key={item.id}
                          >
                            {item.product_image ? (
                              <img
                                src={item.product_image}
                                alt=""
                              />
                            ) : (
                              <div
                                className="order-item-image-placeholder"
                                aria-hidden="true"
                              >
                                Produto
                              </div>
                            )}

                            <div className="order-item-info">
                              <strong>{item.product_name}</strong>
                              <span>Código: {item.product_code}</span>
                              <span>Quantidade: {item.quantity}</span>
                            </div>

                            <div className="order-item-value">
                              <span>
                                {formatCurrency(item.unit_price)} cada
                              </span>
                              <strong>
                                {formatCurrency(item.total_price)}
                              </strong>
                            </div>
                          </article>
                        ))}
                      </div>
                    )}
                  </section>

                  <section className="order-financial-summary">
                    <h3>Resumo financeiro</h3>
                    <dl>
                      <div>
                        <dt>Subtotal</dt>
                        <dd>{formatCurrency(order.subtotal)}</dd>
                      </div>
                      <div>
                        <dt>Frete</dt>
                        <dd>Grátis</dd>
                      </div>
                      <div className="order-financial-total">
                        <dt>Total</dt>
                        <dd>{formatCurrency(order.total_amount)}</dd>
                      </div>
                    </dl>
                  </section>
                </AccordionDetails>
              </Accordion>
            );
          })}
        </div>
      )}

      <Dialog
        open={Boolean(deliveryOrderId)}
        onClose={() => {
          if (!confirmDeliveryMutation.isPending) {
            setDeliveryOrderId(null);
          }
        }}
      >
        <DialogTitle>Seu pedido já foi entregue?</DialogTitle>
        <DialogContent>
          <Typography>
            Confirme apenas após receber todos os itens.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setDeliveryOrderId(null)}
            color="warning"
            disabled={confirmDeliveryMutation.isPending}
          >
            Ainda não
          </Button>
          <Button
            variant="contained"
            onClick={handleConfirmDelivery}
            sx={{
              backgroundColor: "#047973"
            }}
            disabled={confirmDeliveryMutation.isPending}
            startIcon={
              confirmDeliveryMutation.isPending ? (
                <MuiCircularProgress size={18} color="inherit" />
              ) : undefined
            }
          >
            {confirmDeliveryMutation.isPending
              ? "Confirmando..."
              : "Confirmar entrega"}
          </Button>
        </DialogActions>
      </Dialog>
    </main>
  );
};

export default Orders;