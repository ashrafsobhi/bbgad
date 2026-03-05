"use client";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import axios from "axios";
import { IoLogOut, IoClose, IoMenu } from "react-icons/io5";
import {
  FaAddressBook,
  FaBookReader,
  FaUsers,
  FaCarSide,
  FaBuilding,
  FaCalendarAlt,
} from "react-icons/fa";
import Image from "next/image";

type Tab = "profile" | "rules" | "Employees" | "Drivers" | "Companies" | "RegisterDays";

type NavbarProps = {
  activeTab: Tab;
  onChangeTab: (tab: Tab) => void;
  role?: string;
};

export default function Navbar({ activeTab, onChangeTab, role }: NavbarProps) {
  const router = useRouter();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState<boolean>(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [scrolled, setScrolled] = useState<boolean>(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = async () => {
    try {
      const refreshToken = localStorage.getItem("refreshToken");
      const accessToken = localStorage.getItem("accessToken");
      await axios.post(`${process.env.NEXT_PUBLIC_API}/api/employee/logout`, {
        refreshToken,
        accessToken,
      });
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      localStorage.clear();
      router.push("/");
    }
  };

  const navLinks = [
    { id: "profile", label: "الملف الشخصي", icon: <FaAddressBook /> },
    { id: "rules", label: "سياسة الشركة", icon: <FaBookReader /> },
    { id: "Drivers", label: "السائقين", icon: <FaCarSide /> },
    { id: "Companies", label: "الشركات", icon: <FaBuilding /> },
    { id: "RegisterDays", label: "أيام التسجيل", icon: <FaCalendarAlt /> },
    ...(role === "admin" ? [{ id: "Employees", label: "الموظفين", icon: <FaUsers /> }] : []),
  ];

  const handleTabChange = (tab: any) => {
    onChangeTab(tab);
    setIsMobileMenuOpen(false);
  };

  return (
    <>
      <nav
        dir="rtl"
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-white/90 backdrop-blur-md shadow-md py-2"
            : "bg-linear-to-r from-blue-700 to-indigo-800 py-3"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14">
            {/* Logo Section */}
            <div className="flex items-center gap-3">
              <div className="bg-white p-1.5 rounded-xl shadow-sm overflow-hidden flex items-center justify-center">
                <span className="text-xl font-black text-blue-700 tracking-tight">
                  BB
                </span>
              </div>
              <div className={`hidden md:block font-bold text-xl tracking-tight transition-colors duration-300 ${scrolled ? "text-gray-900" : "text-white"}`}>
                Blue Bird
              </div>
            </div>

            {/* Desktop Navigation Links */}
            <div className="hidden lg:flex items-center gap-1">
              {navLinks.map((link) => (
                <button
                  key={link.id}
                  onClick={() => handleTabChange(link.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
                    activeTab === link.id
                      ? scrolled
                        ? "bg-blue-600 text-white shadow-md shadow-blue-200"
                        : "bg-white text-blue-700 shadow-lg"
                      : scrolled
                        ? "text-gray-600 hover:bg-gray-100 hover:text-blue-600"
                        : "text-white/80 hover:bg-white/15 hover:text-white"
                  }`}
                >
                  <span className="text-base">{link.icon}</span>
                  {link.label}
                </button>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowLogoutConfirm(true)}
                className={`hidden md:flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all duration-200 ${
                  scrolled
                    ? "text-red-600 hover:bg-red-50"
                    : "bg-white/15 text-white hover:bg-white/25 border border-white/20"
                }`}
              >
                <IoLogOut className="text-lg" />
                <span>خروج</span>
              </button>

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className={`lg:hidden p-2 rounded-xl transition-colors ${
                  scrolled ? "text-gray-900 hover:bg-gray-100" : "text-white hover:bg-white/10"
                }`}
              >
                {isMobileMenuOpen ? <IoClose size={28} /> : <IoMenu size={28} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        <div
          className={`lg:hidden overflow-hidden transition-all duration-300 ease-in-out ${
            isMobileMenuOpen ? "max-h-screen border-t border-gray-100 bg-white" : "max-h-0"
          }`}
        >
          <div className="px-4 py-4 space-y-2">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => handleTabChange(link.id)}
                className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl text-base font-bold transition-all ${
                  activeTab === link.id
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-100"
                    : "text-gray-700 hover:bg-gray-50 active:bg-gray-100"
                }`}
              >
                <span className="text-xl opacity-80">{link.icon}</span>
                {link.label}
              </button>
            ))}
            <div className="pt-4 mt-4 border-t border-gray-100">
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setShowLogoutConfirm(true);
                }}
                className="w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl text-base font-bold text-red-600 hover:bg-red-50 active:bg-red-100 transition-all"
              >
                <IoLogOut className="text-xl" />
                <span>تسجيل الخروج</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Spacer to prevent content jump due to fixed navbar */}
      <div className="h-20 md:h-24"></div>

      {/* Logout Modal */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-8 animate-in fade-in zoom-in duration-300">
            <div className="text-center">
              <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <IoLogOut size={32} />
              </div>
              <h3 className="text-2xl font-black text-gray-900 mb-3">
                هل أنت متأكد؟
              </h3>
              <p className="text-gray-600 mb-8 leading-relaxed">
                هل تود حقاً تسجيل الخروج؟ ستحتاج لإدخال بياناتك مرة أخرى للعودة.
              </p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setShowLogoutConfirm(false)}
                  className="px-6 py-3.5 rounded-2xl bg-gray-100 text-gray-700 font-bold hover:bg-gray-200 transition-all active:scale-95"
                >
                  تراجع
                </button>
                <button
                  onClick={handleLogout}
                  className="px-6 py-3.5 rounded-2xl bg-red-600 text-white font-bold hover:bg-red-700 shadow-lg shadow-red-200 transition-all active:scale-95 flex items-center justify-center gap-2"
                >
                  <span>نعم، خروج</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

