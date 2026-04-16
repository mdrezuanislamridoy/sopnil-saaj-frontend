import { Outlet, Link, useLocation, useNavigate } from "react-router";
import {
  LayoutDashboard,
  Users,
  ShoppingBag,
  Package,
  Settings,
  LogOut,
  Menu,
  X,
  Star,
  List,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { Toaster } from "../../components/ui/sonner";
import { useAuthStore } from "../../store/authStore";
import { useState } from "react";

export default function AdminRoot() {
  const location = useLocation();
  const navigate = useNavigate();
  const logout = useAuthStore((state) => state.logout);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/admin" },
    { icon: Users, label: "Users", path: "/admin/users" },
    { icon: ShoppingBag, label: "Orders", path: "/admin/orders" },
    { icon: Package, label: "Products", path: "/admin/products" },
    { icon: List, label: "Categories", path: "/admin/categories" },
    { icon: Star, label: "Reviews", path: "/admin/reviews" },
    { icon: Settings, label: "Settings", path: "/admin/settings" },
  ];

  const NavContent = () => (
    <>
      <div className="p-4 md:p-6 border-b border-border">
        <Link to="/" className="flex flex-col">
          <img src="/logo2.png" alt="Logo" className="w-10 md:w-40" />
          <span className="text-xs text-muted-foreground">Admin Panel</span>
        </Link>
      </div>

      <nav className="flex-1 p-3 md:p-4 space-y-1 md:space-y-2 overflow-y-auto">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            onClick={() => setSidebarOpen(false)}
          >
            <Button
              variant={location.pathname === item.path ? "default" : "ghost"}
              className="w-full justify-start text-sm md:text-base"
            >
              <item.icon className="h-4 w-4 md:h-5 md:w-5 mr-2 md:mr-3 flex-shrink-0" />
              <span>{item.label}</span>
            </Button>
          </Link>
        ))}
      </nav>

      <div className="p-3 md:p-4 border-t border-border">
        <Button
          variant="outline"
          className="w-full text-sm md:text-base"
          onClick={handleLogout}
        >
          <LogOut className="h-4 w-4 md:h-5 md:w-5 mr-2 flex-shrink-0" />
          <span>Logout</span>
        </Button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-card border-b border-border flex items-center px-4 z-50">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="mr-2"
        >
          {sidebarOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </Button>
        <img src="/logo2.png" alt="Logo" className="h-8" />
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/50 z-40 top-16"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 w-64 bg-card border-r border-border transition-transform duration-300 z-40 md:z-0 md:translate-x-0 flex flex-col ${
          sidebarOpen
            ? "translate-x-0 top-16 md:top-0"
            : "-translate-x-full md:translate-x-0"
        }`}
      >
        <NavContent />
      </aside>

      {/* Main Content */}
      <main className="md:ml-64 pt-16 p-4 md:p-8">
        <Outlet />
      </main>

      <Toaster position="top-right" />
    </div>
  );
}
