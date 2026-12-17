import { useState } from "react";
import { Link } from "react-router-dom";
import { MdDeleteSweep, MdLocalOffer } from "react-icons/md";
import { ClipLoader } from "react-spinners";
// import { TbCrown } from "react-icons/tb";

// import { useWidthWindow } from "@/hooks/useWindowWidth";

import { useCart } from "@/hooks/useCart";
import { useForm } from "@/hooks/useStep";

import { useAuth } from "@/context/useAuth";

import { CartSteps } from "@/types/steps";
// import { CardMode } from "@/types/products";

import BasketTech from "@/components/layout/pages/Cart/BasketTech";
import Button from "@/components/layout/Button";
import Steps from "@/components/layout/pages/Cart/Steps";
// import CarrosselOffers from "@/components/layout/CarrosselOffers";
import AddressBuy, { type AddressData } from "@/components/layout/pages/Cart/Address/AddressBuy";
import DeliveryBuy from "@/components/layout/pages/Cart/Delivery/DeliveryBuy";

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
  const { products, isPending, isError } = useCart();

  const handleRemove = () => {};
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
    nickname: ""
  });

  const updateDataAddress = (fields: Partial<AddressData>) => {
    setAddressData((prev) => ({ ...prev, ...fields }));
  };

  const formComponents = [
    <BasketTech handleRemove={handleRemove} products={products} />,
    <AddressBuy data={addressData} updateFields={updateDataAddress}/>,
    <DeliveryBuy />,
  ];

  const { currentStep, currentComponent, changeStep, isFirstStep } = useForm(formComponents);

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
      {authLoading || (user && isPending) && (
        <div className="cart">
          <ClipLoader
            className="load_animation"
            color="#25967f"
            speedMultiplier={0.7}
            size={100}
          />
        </div>
      )}
      {(products.length === 0) && (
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
            onSubmit={(e) => changeStep(currentStep + 1, e)}
          >
            {isFirstStep && (
              <div className="intro-form">
              <p>
                Vendido e entregue por <strong>KingTech</strong>
              </p>
              <Button
                type="button"
                nameAction="Remover todos os produtos"
                className="btn-remove-all-products"
                disabled={false}
                onClick={() => handleRemove}
                icon={<MdDeleteSweep size={30} />}
              />
            </div>
            )}
            <div className="main-steps">{currentComponent}</div>
            <div className="options-steps">
              {currentStep > CartSteps.BASKET && (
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
                nameAction="Continuar"
                className="btn-keep"
                disabled={false}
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
