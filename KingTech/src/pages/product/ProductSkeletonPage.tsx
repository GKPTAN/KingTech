import { Skeleton } from "@mui/material";

import { useWidthWindow } from "@/hooks/useWindowWidth";
import "@/style/pages/product/ProductSkeletonPage.css";

const ProductSkeletonPage = () => {
  const widthWindow = useWidthWindow();
  return (
    <div className="product_skeleton_page">
      <section className="mini_banner_skeleton">
        <Skeleton 
          variant="rectangular"
          sx={{
            maxWidth: 1368,
            height: 90,
            margin: "auto"
          }}
        />
      </section>
      <section className="product_card_skeleton">
        <div className="product_image_skeleton">
          <div className="vertical_image_skeletons">
            <Skeleton 
              className="vertical_image"
              variant="rectangular"
            />
            <Skeleton 
              className="vertical_image"
              variant="rectangular"
            />
            <Skeleton 
              className="vertical_image"
              variant="rectangular"
            />
            <Skeleton 
              className="vertical_image"
              variant="rectangular"
            />
            <Skeleton 
              className="vertical_image"
              variant="rectangular"
            />
          </div>
          <div className="image_skeleton">
            <Skeleton
              variant="rectangular"
              className="image"
            />
          </div>
        </div>
        <div className="quick_options_skeleton">
          <Skeleton 
            variant="circular"
            sx={{
              width: widthWindow > 600 ? 30 : 20,
              height: widthWindow > 600 ? 30 : 20
            }}
          />
          <Skeleton 
            variant="circular"
            sx={{
              width: widthWindow > 600 ? 30 : 20,
              height: widthWindow > 600 ? 30 : 20
            }}
          />
        </div>
        <div className="product_info_skeleton">
          <Skeleton 
            variant="rectangular"
            sx={{
              marginBottom: "2rem",
              width: "100px"
            }}
          />
          <Skeleton 
            variant="rectangular"
            sx={{
              maxWidth: "380px",
              marginBottom: "1rem"
            }}
          />
          <Skeleton 
            variant="rectangular"
            sx={{
              maxWidth: "380px",
              marginBottom: "1rem"
            }}
          />
          <Skeleton 
            variant="rectangular"
            sx={{
              width: "100px",
              marginBottom: "1rem"
            }}
          />

          <div className="main_infos_skeletons">
            <Skeleton 
              variant="rectangular"
            />
            <Skeleton 
              variant="rectangular"
            />
            <Skeleton 
              variant="rectangular"
            />
            <Skeleton 
              variant="rectangular"
              sx={{
                width: "20%",
                marginBottom: "5px"
              }}
            />
          </div>
          <div className="main_infos_skeletons">
            <Skeleton 
              variant="rectangular"
            />
            <Skeleton 
              variant="rectangular"
            />
            <Skeleton 
              variant="rectangular"
            />
            <Skeleton 
              variant="rectangular"
              sx={{
                width: "20%",
                marginBottom: "5px"
              }}
            />
          </div>
          <div className="main_infos_skeletons">
            <Skeleton 
              variant="rectangular"
            />
            <Skeleton 
              variant="rectangular"
            />
            <Skeleton 
              variant="rectangular"
            />
            <Skeleton 
              variant="rectangular"
              sx={{
                width: "20%",
                marginBottom: "5px"
              }}
            />
          </div>
          <div className="main_infos_skeletons">
            <Skeleton 
              variant="rectangular"
            />
            <Skeleton 
              variant="rectangular"
            />
            <Skeleton 
              variant="rectangular"
            />
            <Skeleton 
              variant="rectangular"
              sx={{
                width: "20%",
                marginBottom: "5px"
              }}
            />
          </div>

          <Skeleton 
            variant="rectangular"
            sx={{
              width: "300px"
            }}
          />
          <Skeleton 
            variant="rectangular"
            sx={{
              width: "300px"
            }}
          />
          <Skeleton 
            variant="rectangular"
            sx={{
              width: "300px"
            }}
          />
          <Skeleton 
            variant="rectangular"
            sx={{
              width: "300px"
            }}
          />
          <Skeleton 
            variant="rectangular"
            sx={{
              width: "300px"
            }}
          />
          <Skeleton 
            variant="rectangular"
            sx={{
              width: "300px"
            }}
          />
          <Skeleton 
            variant="rectangular"
            sx={{
              width: "300px",
              marginBottom: "1rem"
            }}
          />

          <Skeleton 
            variant="rectangular"
            sx={{
              marginBottom: "1rem"
            }}
          />
          <Skeleton 
            variant="rectangular"
            sx={{
              maxWidth: "270px",
              height: "58px",
              borderRadius: "10px",
              marginBottom: "2rem"
            }}
          />

          <Skeleton 
            variant="rectangular"
            sx={{
              width: "300px",
            }}
          />
        </div>
      </section>
    </div>
  );
};

export default ProductSkeletonPage;
