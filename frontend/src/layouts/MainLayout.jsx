import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const MainLayout = ({ children, unreadCount = 0 }) => {
  return (
    <div className="app-layout">
      <Sidebar unreadCount={unreadCount} />
      <div className="main">
        <Navbar />
        <div className="content">{children}</div>
      </div>
    </div>
  );
};

export default MainLayout;