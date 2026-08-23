"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import AuthCheck from "../auth-check";
import AdminNavbar from "../../../../components/AdminNavbar";

interface ManagedUser {
  id: string;
  email: string;
  name: string;
  role: "admin" | "user" | string;
  avatarurl: string | null;
  createdAt: string;
}

export default function UsersManagementPage() {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newName, setNewName] = useState("");
  const [newRole, setNewRole] = useState<"admin" | "user">("user");
  const [actionMessage, setActionMessage] = useState("");

  const loadUsers = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/users");
      if (!response.ok) throw new Error("Failed to load users");
      const data = await response.json();
      setUsers(data.users);
    } catch {
      setError("Failed to load users. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionMessage("");
    setError("");

    if (!newEmail.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      const response = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: newEmail, name: newName, role: newRole }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to add user.");
        return;
      }

      setActionMessage(`User ${data.user.email} added successfully.`);
      setNewEmail("");
      setNewName("");
      setNewRole("user");
      await loadUsers();
    } catch {
      setError("Network error. Please try again.");
    }
  };

  const handleRoleChange = async (user: ManagedUser, role: "admin" | "user") => {
    setActionMessage("");
    setError("");
    try {
      const response = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: user.id, role }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to update role.");
        return;
      }

      setActionMessage(`${data.user.email} is now a${role === "admin" ? "n admin" : " regular user"}.`);
      await loadUsers();
    } catch {
      setError("Network error. Please try again.");
    }
  };

  const handleDeleteUser = async (user: ManagedUser) => {
    if (
      !window.confirm(
        `Remove ${user.email} from the blog? They will no longer be able to sign in.`
      )
    ) {
      return;
    }

    setActionMessage("");
    setError("");
    try {
      const response = await fetch(`/api/admin/users?id=${user.id}`, {
        method: "DELETE",
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to delete user.");
        return;
      }

      setActionMessage(`${user.email} removed.`);
      await loadUsers();
    } catch {
      setError("Network error. Please try again.");
    }
  };

  return (
    <AuthCheck>
      <div className="min-h-screen bg-gray-50">
        <AdminNavbar />
        <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
          <div className="space-y-6">
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-medium text-gray-900">User Management</h2>
                <p className="mt-1 text-sm text-gray-600">
                  Manage who can sign in with Google and their roles
                </p>
              </div>
              <div className="px-6 py-6 space-y-6">
                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-800 rounded-md px-4 py-3 text-sm">
                    {error}
                  </div>
                )}
                {actionMessage && !error && (
                  <div className="bg-green-50 border border-green-200 text-green-800 rounded-md px-4 py-3 text-sm">
                    {actionMessage}
                  </div>
                )}

                <form
                  onSubmit={handleAddUser}
                  className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
                >
                  <div className="sm:col-span-1">
                    <label
                      htmlFor="invite-email"
                      className="block text-xs font-medium text-gray-700 mb-1"
                    >
                      Email
                    </label>
                    <input
                      id="invite-email"
                      type="email"
                      required
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      placeholder="someone@gmail.com"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                  <div className="sm:col-span-1">
                    <label
                      htmlFor="invite-name"
                      className="block text-xs font-medium text-gray-700 mb-1"
                    >
                      Name (optional)
                    </label>
                    <input
                      id="invite-name"
                      type="text"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="Display name"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                  <div className="sm:col-span-1">
                    <label
                      htmlFor="invite-role"
                      className="block text-xs font-medium text-gray-700 mb-1"
                    >
                      Role
                    </label>
                    <select
                      id="invite-role"
                      value={newRole}
                      onChange={(e) =>
                        setNewRole(e.target.value as "admin" | "user")
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    >
                      <option value="user">User</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 text-white rounded-md text-sm font-medium hover:bg-indigo-700 transition-colors"
                  >
                    Add User
                  </button>
                </form>

                <p className="text-xs text-gray-500">
                  Added users can sign in with their Google account as long as the
                  email matches. The owner email in ADMIN_EMAIL always has admin
                  access.
                </p>

                {loading ? (
                  <div className="text-center py-8 text-sm text-gray-500">
                    Loading users...
                  </div>
                ) : (
                  <div className="overflow-x-auto border border-gray-200 rounded-lg">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            User
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Email
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Role
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {users.map((user) => (
                          <tr key={user.id}>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <div className="flex items-center gap-3">
                                {user.avatarurl ? (
                                  <Image
                                    src={user.avatarurl}
                                    alt={user.name}
                                    referrerPolicy="no-referrer"
                                    width={32}
                                    height={32}
                                    className="w-8 h-8 rounded-full"
                                  />
                                ) : (
                                  <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 text-sm font-medium">
                                    {(user.name || "?")[0].toUpperCase()}
                                  </div>
                                )}
                                <span className="text-sm text-gray-900">
                                  {user.name}
                                </span>
                              </div>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                              {user.email}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <span
                                className={`inline-flex px-2 py-1 text-xs rounded-full ${
                                  user.role === "admin"
                                    ? "bg-purple-100 text-purple-800"
                                    : "bg-gray-100 text-gray-700"
                                }`}
                              >
                                {user.role}
                              </span>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm space-x-3">
                              {user.role === "admin" ? (
                                <button
                                  onClick={() => handleRoleChange(user, "user")}
                                  className="text-indigo-600 hover:text-indigo-800 font-medium"
                                >
                                  Demote to User
                                </button>
                              ) : (
                                <button
                                  onClick={() => handleRoleChange(user, "admin")}
                                  className="text-purple-600 hover:text-purple-800 font-medium"
                                >
                                  Make Admin
                                </button>
                              )}
                              <button
                                onClick={() => handleDeleteUser(user)}
                                className="text-red-600 hover:text-red-800 font-medium"
                              >
                                Remove
                              </button>
                            </td>
                          </tr>
                        ))}
                        {users.length === 0 && (
                          <tr>
                            <td
                              colSpan={4}
                              className="px-4 py-6 text-center text-sm text-gray-500"
                            >
                              No users found yet.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AuthCheck>
  );
}
