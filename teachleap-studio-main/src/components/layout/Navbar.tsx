import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Menu, X, LogOut, User } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { isAdminSessionActive, clearAdminSession } from "@/lib/adminSession";

const navLinks = [
  { name: "Home", path: "/" },
  { name: "Seekers", path: "/seekers" },
  { name: "Providers", path: "/providers" },
];

export const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const { user, userProfile, signOut } = useAuth();
  const initials =
    userProfile?.full_name?.[0] ||
    user?.email?.[0]?.toUpperCase() ||
    "U";

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border/50">
      <div className="section-container">
        <div className="flex items-center justify-between h-24 lg:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center group">
            <div className="w-24 h-24 rounded-xl flex items-center justify-center">
              <img
                src="/logo.png"
                alt="Logo"
                className="w-24 h-24 object-contain"
              />
            </div>
          </Link>

          <div className="hidden lg:flex items-center gap-8 ml-auto">
            {!isAdminSessionActive() &&
              navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`nav-link text-sm font-medium ${
                    location.pathname === link.path ? "text-primary" : ""
                  }`}
                >
                  {link.name}
                </Link>
              ))}
            {user && (
              <Link
                to="/dashboard"
                className={`nav-link text-sm font-medium ${
                  location.pathname.startsWith("/dashboard") ? "text-primary" : ""
                }`}
              >
                Dashboard
              </Link>
            )}
            {userProfile?.role === "admin" && !isAdminSessionActive() && (
              <Link
                to="/admin/users"
                className={`nav-link text-sm font-medium ${
                  location.pathname.startsWith("/admin") ? "text-primary" : ""
                }`}
              >
                Admin
              </Link>
            )}
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="rounded-full">
                    <Avatar className="h-9 w-9">
                      <AvatarImage
                        src={userProfile?.avatar_url || undefined}
                        alt={userProfile?.full_name || "User"}
                      />
                      <AvatarFallback>{initials}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem asChild>
                    <Link to="/profile">
                      <User className="w-4 h-4 mr-2" />
                      Profile
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => {
                      clearAdminSession();
                      signOut();
                    }}
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : isAdminSessionActive() ? (
              <div className="flex items-center gap-3">
                <Button variant="ghost" asChild>
                  <Link to="/admin">Admin</Link>
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    clearAdminSession();
                    window.location.href = "/admin/login";
                  }}
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Admin Logout
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Button variant="ghost" asChild>
                  <Link to="/login">Log In</Link>
                </Button>
                <Button variant="default" asChild>
                  <Link to="/signup">Get Started</Link>
                </Button>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="lg:hidden p-2 text-foreground"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="lg:hidden py-4 animate-fade-in">
            <div className="flex flex-col gap-2">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                    location.pathname === link.path
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted"
                  }`}
                  onClick={() => setIsOpen(false)}
                >
                  {link.name}
                </Link>
              ))}
              {(userProfile?.role === "admin" || isAdminSessionActive()) && (
                <Link
                  to="/admin"
                  className={`px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                    location.pathname.startsWith("/admin")
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted"
                  }`}
                  onClick={() => setIsOpen(false)}
                >
                  Admin
                </Link>
              )}
              <div className="flex flex-col gap-2 mt-4 pt-4 border-t border-border">
                {user || isAdminSessionActive() ? (
                  <>
                    {user ? (
                      <>
                        <Button variant="outline" asChild className="w-full">
                          <Link to="/profile">Profile</Link>
                        </Button>
                        <Button variant="outline" asChild className="w-full">
                          <Link to="/dashboard">Dashboard</Link>
                        </Button>
                        <Button
                          variant="ghost"
                          onClick={() => {
                            clearAdminSession();
                            signOut();
                          }}
                          className="w-full"
                        >
                          Sign Out
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button variant="outline" asChild className="w-full">
                          <Link to="/admin">Admin</Link>
                        </Button>
                        <Button
                          variant="ghost"
                          onClick={() => {
                            clearAdminSession();
                            window.location.href = "/admin/login";
                          }}
                          className="w-full"
                        >
                          Admin Logout
                        </Button>
                      </>
                    )}
                  </>
                ) : (
                  <>
                    <Button variant="outline" asChild className="w-full">
                      <Link to="/login">Log In</Link>
                    </Button>
                    <Button variant="default" asChild className="w-full">
                      <Link to="/signup">Get Started</Link>
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};
