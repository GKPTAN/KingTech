import {
  type FormEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { Link, useNavigate } from "react-router-dom";
import { MdDeleteSweep, MdLocalOffer } from "react-icons/md";
import { ClipLoader, RingLoader } from "react-spinners";
import { 
  Box, 
  CircularProgress, 
  Modal, 
  Button as MuiButton, 
  Typography 
} from "@mui/material";
// import { TbCrown } from "react-icons/tb";


// import { useWidthWindow } from "@/hooks/useWindowWidth";

import { useCart } from "@/hooks/useCart";
import { useCheckoutOrder } from "@/hooks/useCheckoutOrder";
import { useForm } from "@/hooks/useStep";

import { useAuth } from "@/context/useAuth";

import { CartSteps } from "@/types/Cart/steps";
// import { CardMode } from "@/types/products";

import type { PaymentSelection } from "@/types/Cart/cart";
import type { CheckoutResponse, CreateOrderApiRequest } from "@/types/Cart/createOrder";

import BasketTech from "@/components/layout/pages/Cart/BasketTech";
import Button from "@/components/layout/Button";
import Steps from "@/components/layout/pages/Cart/Steps";
// import CarrosselOffers from "@/components/layout/CarrosselOffers";
import AddressBuy, {
  type AddressData,
} from "@/components/layout/pages/Cart/Address/AddressStep";
import DeliveryBuy from "@/components/layout/pages/Cart/Delivery/DeliveryStep";
import IdentityBuy from "@/components/layout/pages/Cart/Indentification/IdentityStep";
import PaymentStep from "@/components/layout/pages/Cart/Payment/PaymentStep";
import ConfirmBuyStep from "@/components/layout/pages/Cart/Confirmation/ConfirmBuyStep";

import "@/style/Cart.css";
import "@/style/responsive/routes/Cart/Cart.responsive.css";

const stepTitles: Record<CartSteps, string> = {
  [CartSteps.BASKET]: "Cesta",
  [CartSteps.ADDRESS]: "Endereço",
  [CartSteps.DELIVERY]: "Entrega",
  [CartSteps.IDENTIFICATION]: "Identificação",
  [CartSteps.PAYMENT]: "Pagamento",
  [CartSteps.CONFIRMATION]: "Confirmação",
};

const Cart = () => {
  const { user, loading: authLoading } = useAuth();
  const [buyerFullName, setBuyerFullName] = useState("");
  const [paymentData, setPaymentData] = useState<PaymentSelection | null>(null);
  const [openCheckoutModal, setOpenCheckoutModal] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [confirmedCheckout, setConfirmedCheckout] =
  useState<CheckoutResponse | null>(null);
  const navigate = useNavigate();

  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [isSavingQuantities, setIsSavingQuantities] = useState(false);

  const quantityTimersRef = useRef<
    Record<string, number | undefined>
  >({});
  const dirtyQuantitiesRef = useRef(new Set<string>());
  const latestQuantitiesRef = useRef<Record<string, number>>({});

  const {
    products,
    isPending,
    isError,
    removeAllProducts,
    removeProduct,
    isRemovingAll,
    isRemovingProduct,
    removingVariable,
    updateQuantity,
    isUpdateQuantity,
  } = useCart();

  const productsWithQuantities = products.map((product) => ({
    ...product,
    quantity:
      quantities[String(product.id)] ??
      product.quantity ??
      1,
  }));

  // let widthWindow = useWidthWindow();
  const [addressData, setAddressData] = useState({
    cep: "",
    street: "",
    number: "",
    complement: "",
    neighborhood: "",
    state: "",
    city: "",
    reference: "",
    nickname: "",
  });

  const checkoutMutation = useCheckoutOrder();

  const updateDataAddress = (fields: Partial<AddressData>) => {
    setAddressData((prev) => ({ ...prev, ...fields }));
  };

  useEffect(() => {
    setQuantities((current) => {
      const next: Record<string, number> = {};

      products.forEach((product) => {
        const id = String(product.id);

        if (!dirtyQuantitiesRef.current.has(id)) {
          const quantity = product.quantity ?? 1;
          next[id] = quantity;
          latestQuantitiesRef.current[id] = quantity;
        } else {
          next[id] =
            latestQuantitiesRef.current[id] ??
            current[id] ??
            product.quantity ??
            1;
        }
      });

      return next;
    });
  }, [products]);

  const persistQuantity = async (
    productId: string,
    quantity: number,
  ) => {
    await updateQuantity(productId, quantity);

    if (latestQuantitiesRef.current[productId] === quantity) {
      dirtyQuantitiesRef.current.delete(productId);
    }

    if (dirtyQuantitiesRef.current.size === 0) {
      setIsSavingQuantities(false);
    }
  };

  const handleQuantityChange = (
    productId: string | number,
    quantity: number,
  ) => {
    const id = String(productId);
    const nextQuantity = Math.max(1, Math.min(99, quantity));

    latestQuantitiesRef.current[id] = nextQuantity;
    dirtyQuantitiesRef.current.add(id);
    setIsSavingQuantities(true);

    setQuantities((current) => ({
      ...current,
      [id]: nextQuantity,
    }));

    if (quantityTimersRef.current[id]) {
      window.clearTimeout(quantityTimersRef.current[id]);
    }

    quantityTimersRef.current[id] = window.setTimeout(() => {
      persistQuantity(id, nextQuantity).catch((error) => {
        console.error("Erro ao persistir quantidade:", error);
        setIsSavingQuantities(false);
      });
    }, 400);
  };

  const flushPendingQuantities = async () => {
    Object.entries(quantityTimersRef.current).forEach(
      ([productId, timer]) => {
        if (timer) {
          window.clearTimeout(timer);
          quantityTimersRef.current[productId] = undefined;
        }
      },
    );

    const pendingIds = [...dirtyQuantitiesRef.current];

    if (pendingIds.length === 0) return;

    setIsSavingQuantities(true);

    try {
      await Promise.all(
        pendingIds.map((productId) =>
          persistQuantity(
            productId,
            latestQuantitiesRef.current[productId],
          ),
        ),
      );
    } finally {
      setIsSavingQuantities(false);
    }
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (isSavingQuantities || isUpdateQuantity) return;

    try {
      await flushPendingQuantities();

      if (currentStep === CartSteps.PAYMENT) {
        setCheckoutError("");
        setOpenCheckoutModal(true);
        return;
      }

      if (currentStep === CartSteps.CONFIRMATION) {
        navigate("/account/dashboard/orders");
        return;
      };

      changeStep(currentStep + 1);
    } catch (error) {
      console.error("Não foi possível salvar as quantidades:", error);
    }
  };

  const isQuantityBusy =
    isSavingQuantities || isUpdateQuantity;

  const buildCheckoutPayload = (): CreateOrderApiRequest | null => {
  if (!paymentData) {
    return null;
  }

  if (!buyerFullName.trim()) {
    setCheckoutError(
      "Informe o nome do destinatário na etapa de identificação.",
    );
    return null;
  }

  if (products.length === 0) {
    setCheckoutError("Não há produtos na cesta.");
    return null;
  }

  const items = productsWithQuantities.map((product) => ({
    product_id: String(product.id),
    quantity:
      quantities[String(product.id)] ??
      product.quantity ??
      1,
  }));

  return {
    items,
    address: {
      recipient_name: buyerFullName.trim(),
      cep: addressData.cep,
      street: addressData.street,
      number: addressData.number,
      complement: addressData.complement || undefined,
      neighborhood: addressData.neighborhood,
      city: addressData.city,
      state: addressData.state,
    },
    payment: {
      method: paymentData.method,
      installments:
        paymentData.method === "credit_card"
          ? paymentData.creditCard.installments
          : null,
    },
  };
};

  const handleConfirmCheckout = async () => {
  setCheckoutError("");

  const payload = buildCheckoutPayload();

  if (!payload) {
    return;
  }

  try {
    const result = await checkoutMutation.mutateAsync(payload);

    setConfirmedCheckout(result);
    setOpenCheckoutModal(false);
    changeStep(CartSteps.CONFIRMATION);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Não foi possível confirmar a compra.";

    setCheckoutError(message);
  }
};

  const handleCancelCheckout = () => {
  if (checkoutMutation.isPending) {
    return;
  }

  setCheckoutError("");
  setOpenCheckoutModal(false);
};

  const formComponents = [
    <BasketTech
      handleRemove={removeProduct}
      products={products}
      quantities={quantities}
      onQuantityChange={handleQuantityChange}
      isRemovingProduct={isRemovingProduct}
      isRemovingAll={isRemovingAll}
      removingVariable={removingVariable}
    />,
    <AddressBuy data={addressData} updateFields={updateDataAddress} />,
    <DeliveryBuy address={addressData} />,
    <IdentityBuy onNameChange={setBuyerFullName} />,
    <PaymentStep
      products={productsWithQuantities}
      onPaymentChange={setPaymentData}
    />,
    <ConfirmBuyStep
      orderId={confirmedCheckout?.order_id}
    />,
  ];

  const { currentStep, currentComponent, changeStep, isFirstStep } =
    useForm(formComponents);

  const title = stepTitles[currentStep];

  if (!user) {
    return (
      <div className="cart aviso">
        <h2>Faça login para acessar sua cesta</h2>
        <Link to="/account/login">Entrar</Link>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="cart aviso">
        <h2>Não foi possível carregar sua cesta</h2>
        <p>Tente novamente mais tarde.</p>
      </div>
    );
  }

  return (
    <div className="cart">
      <title>Cesta</title>
      <Modal
  open={openCheckoutModal}
  onClose={handleCancelCheckout}
  aria-labelledby="checkout-modal-title"
  aria-describedby="checkout-modal-description"
>
  <Box
    sx={{
      position: "absolute",
      top: "50%",
      left: "50%",
      transform: "translate(-50%, -50%)",
      width: { xs: "calc(100% - 2rem)", sm: 460 },
      bgcolor: "background.paper",
      borderRadius: 2,
      boxShadow: 24,
      p: 3,
    }}
  >
    <Typography
      id="checkout-modal-title"
      variant="h6"
      component="h2"
    >
      Confirmar compra
    </Typography>

    <Typography
      id="checkout-modal-description"
      sx={{ mt: 1.5, color: "text.secondary" }}
    >
      Deseja confirmar os dados e enviar o pedido?
    </Typography>

    {checkoutError && (
      <Typography sx={{ mt: 2 }} color="error">
        {checkoutError}
      </Typography>
    )}

    <Box
      sx={{
        mt: 3,
        display: "flex",
        justifyContent: "flex-end",
        gap: 1,
      }}
    >
      <MuiButton
        variant="outlined"
        onClick={handleCancelCheckout}
        disabled={checkoutMutation.isPending}
        color="error"
      >
        Cancelar
      </MuiButton>

      <MuiButton
        variant="contained"
        onClick={handleConfirmCheckout}
        sx={{
          backgroundColor: "#047973"
        }}
        disabled={
          checkoutMutation.isPending ||
          !paymentData ||
          !buyerFullName.trim()
        }
        startIcon={
          checkoutMutation.isPending ? (
            <CircularProgress size={18} color="inherit" />
          ) : undefined
        }
      >
        {checkoutMutation.isPending
          ? "Confirmando..."
          : "Confirmar compra"}
      </MuiButton>
    </Box>
  </Box>
</Modal>
      {authLoading ||
        (user && isPending && (
          <div style={{ marginTop: "2rem" }} className="load">
            <ClipLoader
              className="load_animation"
              color="#25967f"
              speedMultiplier={0.7}
              size={100}
            />
          </div>
        ))}
      {products.length === 0 && !isPending && (
        <div className="aviso">
          <h2>Sua cesta está vazia</h2>
          <p>
            Ainda está pensando? Adicione mais produtos e veja nossas ofertas
            exclusivas.
          </p>
          <Link className="btn-aviso" to="/">
            Ver Produtos <MdLocalOffer size={20} />
          </Link>
        </div>
      )}
      {products.length > 0 && (
        <>
          <Steps currentStep={currentStep} />
          <h1>{title}</h1>
          <form
            className="steps-cart"
            onSubmit={handleSubmit}
          >
            {isFirstStep && (
              <div className="intro-form">
                <p>
                  Vendido e entregue por <strong>KingTech</strong>
                </p>
                <Button
                  type="button"
                  nameAction={!isRemovingAll ? "Remover todos os produtos" : ""}
                  className="btn-remove-all-products"
                  disabled={isRemovingAll || isRemovingProduct}
                  onClick={removeAllProducts}
                  icon={
                    !isRemovingAll ? (
                      <MdDeleteSweep size={30} />
                    ) : (
                      <RingLoader
                        color="#fff"
                        size={30}
                        aria-label="Loading Spinner"
                      />
                    )
                  }
                />
              </div>
            )}
            <div className="main-steps">{currentComponent}</div>
            <div className="options-steps">
              {currentStep > CartSteps.BASKET && currentStep < CartSteps.CONFIRMATION && (
                <Button
                  type="button"
                  nameAction="Voltar"
                  className="btn-back"
                  disabled={false}
                  onClick={() => changeStep(currentStep - 1)}
                />
              )}
              <Button
                type="submit"
                nameAction={
                  currentStep === CartSteps.CONFIRMATION
                    ? "Ir para os pedidos"
                    : isQuantityBusy
                    ? "Atualizando"
                    : "Continuar"
                }
                className="btn-keep"
                disabled={isQuantityBusy}
                icon={
                  isQuantityBusy ?
                    <CircularProgress sx={{color: "#fff"}} size={20} aria-label="Carregando" /> : ""
                }
              />
            </div>
          </form>
          {/* {isFirstStep && (
            <CarrosselOffers
            titleHidden={false}
            className="recommend"
            ariaLabel="recomendações para você"
            title="Recomendações"
            icon={<TbCrown />}
            dots={false}
            infinite={true}
            speed={500}
            slidesToShow={widthWindow > 800 ? 2 : 1}
            slidesToScroll={1}
            autoplay={true}
            autoplaySpeed={2500}
            pauseOnHover={true}
            cardPreviewMode={CardMode.LANDSCAPE}
            button={true}
            cart={true}
          />
          )} */}
        </>
      )}
    </div>
  );
};

export default Cart;

// Problema para resolver na próxima tarefa: validar se existe pelo menos um pedido na cesta para aprovar o pagamento.