import { Outlet } from "react-router-dom";
import Navigation from "../Components/navigation-bar.jsx";
import Sidebar from "../Components/sidebar-bar.jsx";

const HomePage = () => {
  return (
    <div
      style={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden"
      }}
    >
      <Navigation />

      <section
        style={{
          display: "flex",
          flex: 1,
          minHeight: 0,
          overflow: "hidden"
        }}
      >
        <Sidebar />

        <div
          style={{
            flex: 1,
            minWidth: 0,
            overflowY: "auto"
          }}
        >
          <Outlet />
        </div>

      </section>
    </div>
  );
};

export default HomePage;