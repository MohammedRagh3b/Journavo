import { useEffect, useState, useContext } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { UserContext } from "../../Context/UserContext";
import http from "../../connection/http";

import hotelsImg from "../../assets/hotels.jpg";
import transportsImg from "../../assets/transports.jpg";
import tripsImg from "../../assets/trips.jpg";

const StatCard = ({ label, value, color, icon, to }) => (
  <Link to={to}>
    <motion.div
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.97 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-white rounded-2xl shadow-md p-6 flex items-center gap-4 border-l-4 ${color} cursor-pointer hover:shadow-lg transition-shadow`}
    >
      <div className="text-3xl">{icon}</div>
      <div>
        <p className="text-gray-500 text-sm font-medium">{label}</p>
        <p className="text-2xl font-bold text-gray-800">{value ?? "..."}</p>
      </div>
    </motion.div>
  </Link>
);

const Admin = () => {
  const { users, setUsers } = useContext(UserContext);
  const [dataStats, setDataStats] = useState({ Hotels: 0, Trips: 0, Transportation: 0 });
  const [loadingStats, setLoadingStats] = useState(true);

    const [stats, setStats] = useState({
    totalUsers: 0,
    totalBookings: 0,
    totalRevenue: 0,
  });

    const fetchStatsDashboard = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await http.client.get("/admin/stats", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStats(res.data.data);
    } catch (e) {
      console.log("Failed to fetch stats:", e.message);
    }
  };

  useEffect(() => {
    fetchStatsDashboard();
    const token = localStorage.getItem("token");
    if (token) {
      http.client
        .get("/admin/all", { headers: { Authorization: `Bearer ${token}` } })
        .then((res) => setUsers(res.data.data || []))
        .catch((e) => console.log("Failed to fetch users:", e.message));
    }

    const fetchStats = async () => {
      try {
        const res = await http.client.get("/data/all");
        const all = res.data.data || [];
        setDataStats({
          Hotels: all.filter((d) => d.category === "Hotels").length,
          Trips: all.filter((d) => d.category === "Trips").length,
          Transportation: all.filter((d) => d.category === "Transportation").length,
        });
      } catch {
        // keep zeros
      } finally {
        setLoadingStats(false);
      }
    };
    fetchStats();
  }, []);

  // const totalBookings = users.reduce((sum, u) => sum + (u.cart?.length || 0), 0);
  // const totalRevenue = users.reduce((sum, u) => sum + (u.totalPrice || 0), 0);

  const sections = [
    {
      id: 1,
      title: "Hotels",
      description: "Manage hotel listings, availability, and bookings across Egypt.",
      image: hotelsImg,
      link: "/AdminHotels",
      count: dataStats.Hotels,
      color: "bg-blue-600",
    },
    {
      id: 2,
      title: "Transports",
      description: "Manage transport companies, routes, and pricing.",
      image: transportsImg,
      link: "/AdminTransports",
      count: dataStats.Transportation,
      color: "bg-orange-500",
    },
    {
      id: 3,
      title: "Trips",
      description: "Organize and promote exciting trips and tours for customers.",
      image: tripsImg,
      link: "/AdminTrips",
      count: dataStats.Trips,
      color: "bg-green-600",
    },
  ];

  return (
    <div className="mt-16 min-h-screen bg-gradient-to-br from-gray-100 to-white py-12 px-4 sm:px-8 md:px-16">
      <h1 className="text-3xl sm:text-4xl font-bold text-center text-gray-800 mb-2">
        Admin Dashboard
      </h1>
      <p className="text-center text-gray-500 mb-10 text-sm">
        Welcome back! Here is an overview of Journavo.
      </p>

      {/* Stats Row - all clickable */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
       <StatCard
        label="Total Users"
        value={stats.totalUsers}
        color="border-blue-500"
        icon="👥"
        to="/AdminUsers"
      />
      <StatCard
        label="Total Bookings"
        value={stats.totalBookings}
        color="border-green-500"
        icon="📋"
        to="/AdminBookings"
      />
      <StatCard
        label="Total Revenue"
        value={`${stats.totalRevenue.toLocaleString()} EGP`}
        color="border-yellow-500"
        icon="💰"
        to="/AdminRevenue"
      />
        <StatCard
          label="Listed Items"
          value={
            loadingStats
              ? "..."
              : dataStats.Hotels + dataStats.Trips + dataStats.Transportation
          }
          color="border-purple-500"
          icon="🗂️"
          to="/AdminListedItems"
        />
      </div>

      {/* Section Cards */}
      <div className="grid gap-6 sm:gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {sections.map((section) => (
          <motion.div
            key={section.id}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="bg-white shadow-xl rounded-2xl overflow-hidden flex flex-col"
          >
            <div className="relative">
              <img
                src={section.image}
                alt={section.title}
                className="h-44 object-cover w-full"
              />
              <span
                className={`absolute top-3 right-3 ${section.color} text-white text-xs font-bold px-3 py-1 rounded-full`}
              >
                {loadingStats ? "..." : `${section.count} items`}
              </span>
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-800 mb-1">{section.title}</h2>
                <p className="text-gray-500 text-sm">{section.description}</p>
              </div>
              <Link
                to={section.link}
                className={`mt-4 w-full ${section.color} text-white text-center py-2 text-sm rounded-xl hover:opacity-90 transition font-semibold block`}
              >
                Manage {section.title} →
              </Link>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default Admin;
