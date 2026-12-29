import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { PiShareNetwork } from "react-icons/pi";
import { RiShoppingBasketFill } from "react-icons/ri";
import { TbBasketCheck } from "react-icons/tb";
import { RingLoader } from "react-spinners";
// import { LiaSearchDollarSolid } from "react-icons/lia";
// import { TbTruckDelivery } from "react-icons/tb";
import { Link, useParams } from "react-router-dom";
import Rating from "@mui/material/Rating";

import { useCart } from "@/hooks/useCart";
import { useWidthWindow } from "@/hooks/useWindowWidth";

import { type ProductData, useProductService } from "@/services/productService";
import { formatarMoeda } from "@/utils/formatCurrency";

// import { CardMode } from "@/types/products";

import PromoConditionsModal from "@/components/layout/pages/ProductPage/Modals/PromoConditionsModal";
import ImageSlideModal from "@/components/layout/pages/ProductPage/Sliders/ImageSlideModal";
import Button from "@/components/layout/Button";
import HeartFavorite from "@/components/layout/HeartFavorite";
import ProductVariants from "@/components/layout/pages/ProductPage/Product/ProductVariants";
import StoreAdvantages from "@/components/layout/pages/ProductPage/StoreAdvantages";
// import CarrosselOffers from "@/components/layout/CarrosselOffers";
import QuestionsAndAnswers from "@/components/layout/pages/ProductPage/Questions/QuestionsAndAnswers";
import PaymentMethods from "@/components/layout/pages/ProductPage/Payment/PaymentMethods";
import Reviews from "@/components/layout/pages/ProductPage/Reviews/Reviews";

import { brandIcons } from "@/data/brandIcons";

import ProductSkeletonPage from "@/pages/product/ProductSkeletonPage";

import "@/style/ProductPage.css";
import "@/style/responsive/routes/ProductPage/ProductPage.responsive.css";

const ProductPage = () => {
  const [showPromoModal, setShowPromoModal] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  let widthWindow = useWidthWindow();
  const [image, setImage] = useState(0);
  const [isSheetExpanded, setIsSheetExpanded] = useState(false);
  const { id } = useParams<{ id: string; name: string }>();

  const { getProductData } = useProductService();
  const { addProduct, isAdding, isProductInCart } = useCart();

  const productQuery = useQuery<ProductData | null, Error>({
    queryKey: ["product-data", id],
    enabled: Boolean(id),
    queryFn: async () => {
      if (!id) {
        throw new Response("Produto não encontrado", { status: 404 });
      }

      const result = await getProductData(id);

      if (result.error) {
        throw new Error(result.message);
      }

      return result.data.product;
    },
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });

  if (!id) {
    throw new Response("Produto não encontrado", { status: 404 });
  }

  if (productQuery.isPending) {
    return <ProductSkeletonPage />;
  }

  if (productQuery.isError) {
    throw productQuery.error;
  }

  const product = productQuery.data;

  if (!product) {
    throw new Response("Produto não encontrado", { status: 404 });
  }

  const specEntries = Object.entries(product.specs ?? {});

  const stockClass = product.quantity > 0 ? "in" : "out";

  const brandKey = product.brand.trim().toLowerCase();

  const productIsInCart = isProductInCart(product.id);

  return (
    <div className="product-page">
      <section className="mini-banner">
        <img src="/image/banner1.webp" alt="banner promocional" />
        <Button
          type="button"
          nameAction="Ver condições"
          className="btn-promo"
          disabled={false}
          onClick={() => setShowPromoModal(true)}
          icon=""
        />
      </section>

      <section className="product-card-main">
        {showPromoModal && (
          <PromoConditionsModal onClose={() => setShowPromoModal(false)} />
        )}

        {showImageModal && (
          <ImageSlideModal
            images={product.img ?? []}
            onClose={() => setShowImageModal(false)}
            price={product.price_pix ?? ""}
            alt={product.name ?? ""}
            product_quantity={product.quantity}
            product_id={product.id}
          />
        )}

        <div className="image-product">
          <div className="vertical-images">
            {product?.img &&
              product.img
                .slice(0, 4)
                .map((src, idx) => (
                  <img
                    key={idx}
                    className={image === idx ? "active" : ""}
                    src={src}
                    alt={`Produto imagem ${idx + 1}`}
                    onClick={() => setImage(idx)}
                  />
                ))}
            {product.img.length > 4 && (
              <div
                className="more-images"
                onClick={() => setShowImageModal(true)}
              >
                +{product.img.length - 4}
              </div>
            )}
          </div>
          <div className="info-image">
            <div className="main-image">
              <img src={product.img[image] ?? ""} alt={product.name ?? ""} />
            </div>
            <ProductVariants variants={product.variations ?? []} />
          </div>
        </div>

        <div className="quick-options">
          <Button
            type="button"
            nameAction=""
            className="share-btn"
            onClick={() => {}}
            icon={<PiShareNetwork size={widthWindow > 600 ? 30 : 20} />}
            disabled={false}
          />
          <HeartFavorite product_id={product.id}/>
        </div>

        <div className="product-info">
          <div className={`brand-logo ${brandIcons[brandKey]}`}>
            {product.brand ?? ""}
          </div>
          <div className="rating-box">
            <Rating name="product-rating" value={4.2} readOnly={true} />
            <span className="rating-value">{4.2}</span>
            <span className="rating-count">({200})</span>
            <a href="#reviews" className="see-all-reviews">
              Ver todas as avaliações
            </a>
          </div>
          <h1 className="product-name">{product.name ?? ""}</h1>
          <span className="product-code">Cód: {product.code ?? ""}</span>
          {product?.main_informations &&
            product.main_informations.length > 0 && (
              <ul className="main-infos">
                {product.main_informations.map((info) => (
                  <li key={info.id}>
                    <strong>{info.title}:</strong> {info.information}
                  </li>
                ))}
              </ul>
            )}
          <div className="sold-by">
            Vendido e entregue por <strong>KingTech</strong>
          </div>
          <div className="warranty">12 meses de garantia</div>
          <div className="prices">
            {product?.prev_price && (
              <span className="prev-price">
                De:{" "}
                {(product.prev_price && formatarMoeda(product.prev_price)) ?? ""}
            </span>
            )}
            <span className="price-card">
              <p>
                No cartão da loja:{" "}
                {(product?.price_in_card_store &&
                  formatarMoeda(product.price_in_card_store)) ??
                  ""}
                <span className="discount">
                  {" "}
                  {product.descount ? `-${product.descount}%` : ""}
                </span>
              </p>
            </span>
            <span className="price-card-part">
              ou 10x de{" "}
              {(product?.price_part_in_card_store &&
                formatarMoeda(product.price_part_in_card_store / 10)) ??
                ""}
            </span>
            <span className="price-pix">
              No Pix:{" "}
              {(product?.price_pix && formatarMoeda(product.price_pix)) ?? ""}{" "}
              <span className="discount-pix">
                {product.descount_pix ? `-${product.descount_pix}%` : ""}
              </span>
            </span>
            <a href="#payment-methods" className="see-more-payments">
              Ver mais opções de pagamento
            </a>
          </div>

          <div className={`stock ${stockClass}`}>
            {product.quantity > 0 ? "" : "Esgotado"}
          </div>

          <div className="shipping-calc">
            <label htmlFor="cep">Consultar frete</label>
            <input
              type="text"
              name="cep_user"
              id="cep"
              placeholder="Digite seu CEP"
            />
            <Button
              type="button"
              nameAction="Calcular"
              className=""
              disabled={false}
              onClick={() => {}}
              icon=""
            />
            <a
              href="https://buscacepinter.correios.com.br/app/endereco/index.php"
              target="_blank"
              rel="noopener noreferrer"
              className="forgot-cep"
            >
              Não lembro meu CEP
            </a>
          </div>
          <Button
            type="button"
            nameAction={
              isAdding ? "" 
              : productIsInCart 
                ? "Adicionado à cesta" 
                : "Adicionar à cesta"}
            className={`add-to-cart ${productIsInCart ? `added` : ""}`}
            disabled={
              isAdding || 
              productIsInCart || 
              product.quantity <= 0
            }
            onClick={() => addProduct(product.id)}
            icon={
              isAdding ? 
              <RingLoader
                color="#fff"
                size={30}
                aria-label="Loading Spinner"
              /> : productIsInCart
                  ? <TbBasketCheck size={30}/> 
                  : <RiShoppingBasketFill size={30} />
            }
          />

          <Link to="#" className="exchange-policy">
            Politica de troca e devolução
          </Link>
        </div>
      </section>

      <section className="store-advantages">
        <StoreAdvantages />
      </section>

      {/* <CarrosselOffers
        titleHidden={false}
        className="related"
        ariaLabel="Produtos relacionados"
        title="Produtos Relacionados"
        icon=""
        dots={false}
        infinite={false}
        speed={500}
        slidesToShow={widthWindow > 768 ? 4 : widthWindow <= 768 && widthWindow > 600 ? 3 : 2}
        slidesToScroll={widthWindow > 768 ? 4 : widthWindow <= 768 && widthWindow > 600 ? 3 : 2}
        autoplay={false}
        autoplaySpeed={2500}
        pauseOnHover={false}
        cardPreviewMode={CardMode.PORTRAIT}
        button={false}
        cart={false}
      /> */}

      <section className="product-sheet">
        <h2>Ficha Técnica</h2>
        <div
          id="product-specs"
          className={`product-sheet-content ${isSheetExpanded ? "expanded" : ""}`}
        >
          <table>
            {product?.specs && (
              <tbody>
                {specEntries.map(([key, value]) => (
                  <tr key={key}>
                    <th>{key}</th>
                    <td>{value}</td>
                  </tr>
                ))}
              </tbody>
            )}
          </table>
        </div>

        {specEntries.length > 0 && (
          <Button
            type="button"
            className="product-sheet-toggle"
            nameAction={
              isSheetExpanded ? "Mostrar menos" : "Ver Ficha Completa"
            }
            aria-expanded={isSheetExpanded}
            aria-controls="product-specs"
            onClick={() => setIsSheetExpanded(!isSheetExpanded)}
          />
        )}
      </section>

      <section className="banner">
        <img src="/image/banner2.jpg" alt="Banner promocional" />
      </section>

      {/* <CarrosselOffers
        titleHidden={false}
        className="most-wanted"
        ariaLabel="Produtos mais procurados"
        title="Mais procurados"
        icon={<LiaSearchDollarSolid />}
        dots={false}
        infinite={true}
        speed={500}
        slidesToShow={widthWindow > 768 ? 4 : widthWindow <= 768 && widthWindow > 600 ? 3 : 2}
        slidesToScroll={widthWindow > 768 ? 4 : widthWindow <= 768 && widthWindow > 600 ? 3 : 2}
        autoplay={false}
        autoplaySpeed={2500}
        pauseOnHover={false}
        cardPreviewMode={CardMode.PORTRAIT}
        button={true}
        cart={false}
      /> */}

      <Reviews product={product} />

      <QuestionsAndAnswers maxQuestions={50} />

      <PaymentMethods
        prevPrice={product.prev_price ?? null}
        pricePix={product.price_pix ?? null}
        priceInCardStore={product.price_in_card_store ?? null}
        pricePartInCardStore={product.price_part_in_card_store ?? 0}
      />
    </div>
  );
};

export default ProductPage;
