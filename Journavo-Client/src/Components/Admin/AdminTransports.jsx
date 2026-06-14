import { useEffect, useState } from "react";
import http from "../../connection/http";

const AdminTransports = () => {
  const [transports, setTransports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", location: "", price: "", image: null });
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  const fetchTransports = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await http.client.get("/data/all");
      const allData = res.data.data || [];
      setTransports(allData.filter((item) => item.category === "Transportation"));
    } catch {
      setError("Failed to load transport data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransports();
  }, []);

  const handleFormChange = (e) => {
    const { name, value, files } = e.target;
    setForm((prev) => ({ ...prev, [name]: files ? files[0] : value }));
  };

  const handleAddTransport = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("category", "Transportation");
      formData.append("title", form.title);
      formData.append("location", form.location);
      formData.append("price", form.price);
      if (form.image) formData.append("img", form.image);

      await http.client.post("/data/new", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: localStorage.getItem("token"),
        },
      });
      setSuccessMsg("Transport added successfully!");
      setForm({ title: "", location: "", price: "", image: null });
      setShowForm(false);
      fetchTransports();
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch {
      setError("Failed to add transport.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white py-32 px-4 md:px-16">
      <div className="flex justify-between items-center mb-8 flex-wrap gap-4">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-800">Manage Transports</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-orange-500 text-white px-5 py-2 rounded-lg hover:bg-orange-600 transition font-semibold"
        >
          {showForm ? "Cancel" : "+ Add Transport"}
        </button>
      </div>

      {successMsg && (
        <div className="mb-4 bg-green-100 text-green-700 px-4 py-3 rounded-lg font-medium">{successMsg}</div>
      )}

      {showForm && (
        <form
          onSubmit={handleAddTransport}
          className="bg-white shadow-lg rounded-xl p-6 mb-8 grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
            <input
              name="title"
              value={form.title}
              onChange={handleFormChange}
              required
              placeholder="e.g. Go Bus"
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-400"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Route / Location</label>
            <input
              name="location"
              value={form.location}
              onChange={handleFormChange}
              required
              placeholder="e.g. Cairo to Alexandria"
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-400"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Price ($)</label>
            <input
              name="price"
              value={form.price}
              onChange={handleFormChange}
              required
              placeholder="e.g. 15"
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-400"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Logo / Image</label>
            <input
              name="image"
              type="file"
              accept="image/*"
              onChange={handleFormChange}
              className="w-full border rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2 flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600 transition font-semibold disabled:opacity-50"
            >
              {submitting ? "Adding..." : "Add Transport"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : error ? (
        <div className="text-red-500 text-center py-10">{error}</div>
      ) : transports.length === 0 ? (
        <div className="text-gray-500 text-center py-10">No transports found. Add your first transport!</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-[700px] w-full bg-white border border-gray-200 rounded-xl shadow-lg">
            <thead className="bg-orange-50 text-gray-700 text-sm">
              <tr>
                <th className="p-3 text-center">#</th>
                <th className="p-3 text-center">Logo</th>
                <th className="p-3 text-center">Company</th>
                <th className="p-3 text-center">Route</th>
                <th className="p-3 text-center">Price</th>
              </tr>
            </thead>
            <tbody>
              {transports.map((t, idx) => (
                <tr key={t._id || idx} className="border-t border-gray-100 hover:bg-orange-50 transition text-sm text-center">
                  <td className="p-3 text-gray-500">{idx + 1}</td>
                  <td className="p-3">
                    <img
                      src={t.image}
                      alt={t.title}
                      className="w-20 h-14 object-cover rounded-lg mx-auto shadow-sm"
                    />
                  </td>
                  <td className="p-3 font-semibold text-gray-800">{t.title}</td>
                  <td className="p-3 text-gray-600">{t.location}</td>
                  <td className="p-3 text-orange-600 font-bold">${t.price}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminTransports;
