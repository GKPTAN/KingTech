// SkeletonSuperOffer.tsx
import Skeleton from "@mui/material/Skeleton";

import "@/style/components/layout/example/SkeletonSuperOffer.css";

const SkeletonSuperOffer = () => (
  <section
    className="skeleton-super-offer"
    aria-label="Carregando super oferta"
    aria-busy="true"
    role="status"
  >
    <div className="skeleton-super-offer__content">
      <Skeleton
        className="skeleton-super-offer__eyebrow"
        variant="rounded"
        animation="wave"
      />

      <Skeleton
        className="skeleton-super-offer__title"
        variant="rounded"
        animation="wave"
      />

      <Skeleton
        className="skeleton-super-offer__urgency"
        variant="rounded"
        animation="wave"
      />

      <div className="skeleton-super-offer__product">
        <Skeleton
          className="skeleton-super-offer__image"
          variant="rounded"
          animation="wave"
        />

        <div className="skeleton-super-offer__details">
          <Skeleton
            className="skeleton-super-offer__badge"
            variant="rounded"
            animation="wave"
          />

          <Skeleton
            className="skeleton-super-offer__name"
            variant="text"
            animation="wave"
          />

          <Skeleton
            className="skeleton-super-offer__old-price"
            variant="text"
            animation="wave"
          />

          <Skeleton
            className="skeleton-super-offer__price"
            variant="text"
            animation="wave"
          />

          <Skeleton
            className="skeleton-super-offer__payment"
            variant="text"
            animation="wave"
          />

          <Skeleton
            className="skeleton-super-offer__button"
            variant="rounded"
            animation="wave"
          />
        </div>
      </div>
    </div>
  </section>
);

export default SkeletonSuperOffer;