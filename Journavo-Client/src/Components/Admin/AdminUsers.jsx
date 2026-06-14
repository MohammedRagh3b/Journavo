import { useEffect, useState, useContext } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { UserContext } from "../../Context/UserContext";
import http from "../../connection/http";

const AdminUsers = () => {
  const { users, setUsers } = useContext(UserContext);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmId, setConfirmId] = useState(null);

  const token = localStorage.getItem("token");
  const authHeader = { Authorization: `Bearer ${token}` };

  const fetchUsers = async () => {
    try {
      const res = await http.client.get("/admin/all", { headers: authHeader });
      setUsers(res.data.data || []);
    } catch (e) {
      console.log("Failed to fetch users:", e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      await http.client.delete(`/admin/user/${id}`, { headers: authHeader });
      setUsers((prev) => prev.filter((u) => u._id !== id));
    } catch (e) {
      console.log("Delete failed:", e.message);
    } finally {
      setDeletingId(null);
      setConfirmId(null);
    }
  };

  return (
    <div className="mt-16 min-h-screen bg-gradient-to-br from-gray-100 to-white py-12 px-4 sm:px-8 md:px-16">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Registered Users</h1>
          <p className="text-gray-500 text-sm mt-1">
            Total: <span className="font-semibold text-blue-600">{users.length}</span> users
          </p>
        </div>
        <Link
          to="/Admin"
          className="flex items-center gap-2 bg-white border border-gray-200 text-gray-600 px-4 py-2 rounded-xl shadow-sm hover:bg-gray-50 transition text-sm font-medium"
        >
          ← Back to Dashboard
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-48">
          <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-500 border-t-transparent" />
        </div>
      ) : users.length === 0 ? (
        <div className="text-center py-20 text-gray-400 text-lg">No users registered yet.</div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="overflow-x-auto"
        >
          <table className="min-w-[700px] w-full bg-white border border-gray-200 rounded-2xl shadow-md text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="p-3 text-center">#</th>
                <th className="p-3 text-center">Name</th>
                <th className="p-3 text-center">Email</th>
                <th className="p-3 text-center">Phone</th>
                <th className="p-3 text-center">Cart Items</th>
                <th className="p-3 text-center">Wishlist</th>
                <th className="p-3 text-center">Total Paid</th>
                <th className="p-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u, idx) => (
                <tr
                  key={u._id || idx}
                  className="border-t border-gray-100 hover:bg-gray-50 transition text-center"
                >
                  <td className="p-3 text-gray-400">{idx + 1}</td>
                  <td className="p-3 font-medium text-gray-800">{u.name}</td>
                  <td className="p-3 text-gray-600">{u.email}</td>
                  <td className="p-3 text-gray-600">{u.phone || "—"}</td>
                  <td className="p-3">
                    <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-semibold">
                      {u.cart?.length || 0}
                    </span>
                  </td>
                  <td className="p-3">
                    <span className="bg-pink-100 text-pink-700 px-2 py-0.5 rounded-full font-semibold">
                      {u.wishlist?.length || 0}
                    </span>
                  </td>
                  <td className="p-3 text-green-700 font-bold">${u.totalPrice || 0}</td>
                  <td className="p-3">
                    {confirmId === u._id ? (
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleDelete(u._id)}
                          disabled={deletingId === u._id}
                          className="bg-red-600 text-white text-xs px-3 py-1 rounded-lg hover:bg-red-700 transition disabled:opacity-60"
                        >
                          {deletingId === u._id ? "Deleting..." : "Confirm"}
                        </button>
                        <button
                          onClick={() => setConfirmId(null)}
                          className="bg-gray-200 text-gray-700 text-xs px-3 py-1 rounded-lg hover:bg-gray-300 transition"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setConfirmId(u._id)}
                        className="bg-red-100 text-red-600 text-xs px-3 py-1.5 rounded-lg hover:bg-red-200 transition font-semibold"
                      >
                        🗑 Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      )}
    </div>
  );
};

export default AdminUsers;
