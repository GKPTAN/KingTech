import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { CgProfile } from "react-icons/cg";
import { LiaShoppingBasketSolid } from "react-icons/lia";
import { MdStarRate } from "react-icons/md";
import { BsTrash } from "react-icons/bs";
import { ImExit } from "react-icons/im";
import { LuCrown } from "react-icons/lu";

import { useAuth } from "@/context/useAuth";

import AdminOnly from "@/components/AdminOnly";

import styles from "@/style/pages/auth/Dashboard.module.css";

const Dashboard = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  
  const isDashboardChildPage =
    pathname === "/account/dashboard/profile" ||
    pathname.startsWith("/account/dashboard/profile/") ||
    pathname === "/account/dashboard/orders" ||
    pathname.startsWith("/account/dashboard/orders/");

  const handleLogout = async () => {
    await logout();
    navigate("/account/login");
  };

  return (
    <>
      {!isDashboardChildPage && (
        <div className={styles.dashboard}>
          <ul className={styles.options}>
            <AdminOnly>
              <li className={styles.option}>
                <LuCrown size={30} /> <Link to={"/admin"}>Administração</Link>
              </li>
            </AdminOnly>
            <li className={styles.option}>
              <CgProfile size={40} />{" "}
              <Link to="/account/dashboard/profile">Perfil</Link>
            </li>
            <li className={styles.option}>
              <LiaShoppingBasketSolid size={40} />
              <Link to="/account/dashboard/orders">Meus pedidos</Link>
            </li>
            <li className={styles.option}>
              <MdStarRate size={40} /> Avaliações
            </li>
            <li className={styles.option}>
              <BsTrash fill="#d32f2f" size={40} /> Excluir conta
            </li>
            <li className={styles.option}>
              <button
                className={styles.exit}
                type="button"
                onClick={handleLogout}
              >
                <ImExit size={40} />
                <span>Sair</span>
              </button>
            </li>
          </ul>
        </div>
      )}

      <Outlet />
    </>
  );
};

export default Dashboard;
