import { useEffect, useState, useContext } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { UserContext } from "../../Context/UserContext";
import http from "../../connection/http";

const AdminRevenue = () => {
  const { users, setUsers } = useContext(UserContext);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");
  const authHeader = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await http.client.get("/admin/all", { headers: authHeader });
        setUsers(res.data.data || []);
      } catch (e) {
        console.log("Fetch error:", e.message);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const totalRevenue = users.reduce((sum, u) => sum + (u.totalPrice || 0), 0);
  const totalBookings = users.reduce((sum, u) => sum + (u.cart?.length || 0), 0);
  const avgPerBooking = totalBookings > 0 ? (totalRevenue / totalBookings).toFixed(2) : 0;
  const payingUsers = users.filter((u) => (u.totalPrice || 0) > 0).length;

  const stats = [
    { label: "Total Revenue", value: `$${totalRevenue.toLocaleString()}`, icon: "💰", color: "border-yellow-500 bg-yellow-50", textColor: "text-yellow-700" },
    { label: "Total Bookings", value: totalBookings, icon: "📋", color: "border-green-500 bg-green-50", textColor: "text-green-700" },
    { label: "Avg. Per Booking", value: `$${avgPerBooking}`, icon: "📊", color: "border-blue-500 bg-blue-50", textColor: "text-blue-700" },
    { label: "Paying Users", value: payingUsers, icon: "👥", color: "border-purple-500 bg-purple-50", textColor: "text-purple-700" },
  ];

  return (
    <div className="mt-16 min-h-screen bg-gradient-to-br from-gray-100 to-white py-12 px-4 sm:px-8 md:px-16">
      {/* Header */}
      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Revenue Overview</h1>
          <p className="text-gray-500 text-sm mt-1">Summary of all earnings from Journavo</p>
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
          <div className="animate-spin rounded-full h-10 w-10 border-4 border-yellow-500 border-t-transparent" />
        </div>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-12">
            {stats.map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className={`rounded-2xl shadow-md p-6 flex flex-col items-center justify-center border-l-4 ${s.color}`}
              >
                <div className="text-4xl mb-3">{s.icon}</div>
                <p className="text-gray-500 text-sm font-medium mb-1">{s.label}</p>
                <p className={`text-3xl font-extrabold ${s.textColor}`}>{s.value}</p>
              </motion.div>
            ))}
          </div>

          {/* Big revenue highlight */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gradient-to-r from-yellow-400 to-orange-400 rounded-3xl shadow-xl p-10 text-center text-white"
          >
            <p className="text-lg font-semibold opacity-80 mb-2">Total Earnings</p>
            <p className="text-6xl font-extrabold tracking-tight">
              ${totalRevenue.toLocaleString()}
            </p>
            <p className="mt-3 opacity-70 text-sm">
              From {totalBookings} bookings by {payingUsers} paying user
              {payingUsers !== 1 ? "s" : ""}
            </p>
          </motion.div>
        </>
      )}
    </div>
  );
};

export default AdminRevenue;
