import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { AuthProvider } from './context/AuthContext';
import App from './App';
import Account from './routes/Account';
import Admin from './routes/Admin';
import AppAdmin from './AppAdmin';
import AuthGuard from './context/AuthGuard';
import Cart from './routes/Cart';
import Dashboard from './pages/account/Dashboard';
import DepartmentPage from './pages/departments/DepartmentPage';
import Departments from './routes/Departments';
import Error404 from './routes/Error404';
import Favorites from './routes/Favorites';
import Home from './routes/Home';
import Login from './pages/account/Login';
import Orders from './pages/account/Dashboard/Orders';
import ProductPage from './routes/ProductPage';
import Profile from './pages/account/Dashboard/Profile';
import Registro from './pages/account/Registro';
import ResultSearch from './pages/search/ResultSearch';
import Support from './routes/Support';

import ExamplePage from '@/pages/product/ExamplePage';
import './index.css';

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    errorElement: <Error404 />,
    children: [
      {
        path: "/",
        element: <Home />,
      },
      {
        path: "/account",
        element: <Account />,
        children: [
          {
            path: "login",
            element: <Login />,
          },
          {
            path: "register",
            element: <Registro />,
          },
          {
            path: "dashboard",
            element: (
              <AuthGuard>
                <Dashboard />
              </AuthGuard>
            ),
            children: [
              {
                path: "profile",
                element: <Profile />,
              },
              {
                path: "orders",
                element: <Orders />,
              }
            ]
          },
        ],
      },
      {
        path: "/cart",
        element: <Cart />,
      },
      {
        path: "/departments",
        element: <Departments />,
      },
      {
        path: "/departments/:department/:subcategory",
        element: <DepartmentPage />,
      },
      {
        path: "/favorites",
        element: <Favorites />,
      },
      {
        path: "/oldcontact",
        element: <Navigate to="/support" />,
      },
      {
        path: "/support",
        element: <Support />,
      },
      {
        path: "/product/:id/:name",
        element: <ProductPage />,
      },
      {
        path: "/product/big_offer_example",
        element: <ExamplePage />,
      },
      {
        path: "/search",
        element: <ResultSearch />
      }
    ],
  },
  {
    path: "/admin",
    element: (
      <AuthGuard roles={["admin"]}>
        <AppAdmin />
      </AuthGuard>
    ),
    errorElement: <Error404 />,
    children: [
      {
        path: "",
        element: <Admin />
      }
    ]
  }
]);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 30 * 60 * 1000,
    },
  },
});

const container = document.getElementById('root');
if (!container) {
  throw new Error('Root container not found');
};

createRoot(container).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </QueryClientProvider>
  </StrictMode>,
)
