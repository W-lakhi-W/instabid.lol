import { createBrowserRouter, RouterProvider } from "react-router-dom";
import PublicLayout from "./Layout/PublicLayout";
import Home from "./Pages/Home";
import Daily from "./Pages/Daily";
import Categories from "./Pages/Categories";
import About from "./Pages/About";
import Rules from "./Pages/Rules";
import Terms from "./Pages/Terms";
import Privacy from "./Pages/Privacy";
import "./index.css";

function App() {
  const router = createBrowserRouter([
    {
      path: "/",
      element: <PublicLayout />,
      children: [
        {
          index: true,
          element: <Home />,
        },
        {
          path: "daily",
          element: <Daily />,
        },
        {
          path: "categories",
          element: <Categories />,
        },
        {
          path: "about",
          element: <About />,
        },
        {
          path: "rules",
          element: <Rules />,
        },
        {
          path: "terms",
          element: <Terms />,
        },
        {
          path: "privacy",
          element: <Privacy />,
        },
      ],
    },
  ]);

  return <RouterProvider router={router} />;
}

export default App;
