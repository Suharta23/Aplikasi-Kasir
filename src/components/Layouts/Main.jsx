import Sidebar from "../Fragments/Sidebar";

const MainLayout = ({ children }) => {
  return (
    <div className="main bg-primary min-h-screen flex">
 
          {children}

    </div>
  );
};

export default MainLayout;