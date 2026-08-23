"use client";

import { useRouter, usePathname } from "next/navigation";
import Image from "next/image";
import { useAuthStore } from "../lib/store/auth";

interface NavItem {
  name: string;
  href: string;
  current: boolean;
}

export default function AdminNavbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout } = useAuthStore();

  const navigation: NavItem[] = [
    { name: "Dashboard", href: "/admin/home", current: pathname === "/admin/home" },
    { name: "Management", href: "/admin/manage", current: pathname === "/admin/manage" },
    {
      name: "Users",
      href: "/admin/manage/users",
      current: pathname === "/admin/manage/users",
    },
    {
      name: "Analytics",
      href: "/admin/manage/analytics",
      current: pathname === "/admin/manage/analytics",
    },
    {
      name: "Comments",
      href: "/admin/manage/comments",
      current: pathname === "/admin/manage/comments",
    },
    {
      name: "Feature Toggles",
      href: "/admin/manage/toggles",
      current: pathname === "/admin/manage/toggles",
    },
    { name: "Drafts", href: "/admin/manage/drafts", current: pathname === "/admin/manage/drafts" },
    {
      name: "Database",
      href: "/admin/manage/database",
      current: pathname === "/admin/manage/database",
    },
  ];

  const handleLogout = async () => {
    await logout();
    router.push("/admin");
  };

  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <h1 className="text-xl font-semibold text-gray-900">
              NZMarie Blog Admin
            </h1>
          </div>
          <div className="flex items-center space-x-4">
            <div className="hidden lg:flex space-x-1">
              {navigation.map((item) => (
                <button
                  key={item.name}
                  onClick={() => router.push(item.href)}
                  className={`px-3 py-2 text-sm rounded-md transition-colors ${
                    item.current
                      ? "bg-indigo-100 text-indigo-700"
                      : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                  }`}
                >
                  {item.name}
                </button>
              ))}
            </div>
            <div className="flex items-center space-x-3">
              {user?.picture ? (
                <Image
                  src={user.picture}
                  alt={user.name}
                  referrerPolicy="no-referrer"
                  width={32}
                  height={32}
                  className="w-8 h-8 rounded-full"
                />
              ) : null}
              {user && (
                <span className="hidden sm:inline text-sm text-gray-600">
                  Welcome, {user.name}
                </span>
              )}
              <button
                onClick={handleLogout}
                className="px-3 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
        <div className="lg:hidden flex overflow-x-auto pb-2 space-x-1">
          {navigation.map((item) => (
            <button
              key={`m-${item.name}`}
              onClick={() => router.push(item.href)}
              className={`px-3 py-1.5 text-xs whitespace-nowrap rounded-md transition-colors ${
                item.current
                  ? "bg-indigo-100 text-indigo-700"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
              }`}
            >
              {item.name}
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
}
