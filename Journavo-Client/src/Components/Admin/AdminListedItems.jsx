import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import http from "../../connection/http";

const categoryConfig = {
  Hotels: { color: "bg-blue-600", badge: "bg-blue-100 text-blue-700", icon: "🏨" },
  Trips: { color: "bg-green-600", badge: "bg-green-100 text-green-700", icon: "✈️" },
  Transportation: { color: "bg-orange-500", badge: "bg-orange-100 text-orange-700", icon: "🚌" },
};

const AdminListedItems = () => {
  const [allItems, setAllItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");

  useEffect(() => {
    const fetchItems = async () => {
      try {
        const res = await http.client.get("/data/all");
        setAllItems(res.data.data || []);
      } catch (e) {
        console.log("Fetch error:", e.message);
      } finally {
        setLoading(false);
      }
    };
    fetchItems();
  }, []);

  const categories = ["All", "Hotels", "Trips", "Transportation"];
  const counts = {
    Hotels: allItems.filter((i) => i.category === "Hotels").length,
    Trips: allItems.filter((i) => i.category === "Trips").length,
    Transportation: allItems.filter((i) => i.category === "Transportation").length,
  };

  const filtered =
    activeCategory === "All"
      ? allItems
      : allItems.filter((i) => i.category === activeCategory);

  return (
    <div className="mt-16 min-h-screen bg-gradient-to-br from-gray-100 to-white py-12 px-4 sm:px-8 md:px-16">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Listed Items</h1>
          <p className="text-gray-500 text-sm mt-1">
            Total:{" "}
            <span className="font-semibold text-purple-600">{allItems.length}</span> items across all
            categories
          </p>
        </div>
        <Link
          to="/Admin"
          className="flex items-center gap-2 bg-white border border-gray-200 text-gray-600 px-4 py-2 rounded-xl shadow-sm hover:bg-gray-50 transition text-sm font-medium"
        >
          ← Back to Dashboard
        </Link>
      </div>

      {/* Category summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {["Hotels", "Trips", "Transportation"].map((cat) => {
          const cfg = categoryConfig[cat];
          return (
            <motion.div
              key={cat}
              whileHover={{ scale: 1.03 }}
              onClick={() => setActiveCategory(cat === activeCategory ? "All" : cat)}
              className={`cursor-pointer rounded-2xl p-5 flex items-center gap-4 shadow-md border-2 transition ${
                activeCategory === cat
                  ? `border-current ${cfg.badge}`
                  : "border-transparent bg-white"
              }`}
            >
              <span className="text-3xl">{cfg.icon}</span>
              <div>
                <p className="text-gray-500 text-sm">{cat}</p>
                <p className="text-2xl font-extrabold text-gray-800">{counts[cat]}</p>
                <p className="text-xs text-gray-400">items</p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-1.5 rounded-full text-sm font-semibold transition ${
              activeCategory === cat
                ? "bg-purple-600 text-white shadow"
                : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
            }`}
          >
            {cat} {cat !== "All" ? `(${counts[cat]})` : `(${allItems.length})`}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-48">
          <div className="animate-spin rounded-full h-10 w-10 border-4 border-purple-500 border-t-transparent" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-gray-400 text-lg">No items found.</div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="overflow-x-auto"
        >
          <table className="min-w-[600px] w-full bg-white border border-gray-200 rounded-2xl shadow-md text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="p-3 text-center">#</th>
                <th className="p-3 text-center">Name</th>
                <th className="p-3 text-center">Category</th>
                <th className="p-3 text-center">Price</th>
                <th className="p-3 text-center">Location</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item, idx) => {
                const cfg = categoryConfig[item.category] || {};
                return (
                  <tr
                    key={item._id || idx}
                    className="border-t border-gray-100 hover:bg-gray-50 transition text-center"
                  >
                    <td className="p-3 text-gray-400">{idx + 1}</td>
                    <td className="p-3 font-medium text-gray-800">
                      {item.name || item.title || "—"}
                    </td>
                    <td className="p-3">
                      <span
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${
                          cfg.badge || "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {cfg.icon} {item.category}
                      </span>
                    </td>
                    <td className="p-3 text-green-700 font-bold">
                      ${item.price?.toLocaleString() || "—"}
                    </td>
                    <td className="p-3 text-gray-600">{item.location || item.city || "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </motion.div>
      )}
    </div>
  );
};

export default AdminListedItems;
