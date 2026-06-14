import { useEffect, useState } from "react";
import http from "../../connection/http";

const AdminHotels = () => {
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", location: "", price: "", image: null });
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  const fetchHotels = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await http.client.get("/data/all");
      const allData = res.data.data || [];
      setHotels(allData.filter((item) => item.category === "Hotels"));
    } catch {
      setError("Failed to load hotels data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHotels();
  }, []);

  const handleFormChange = (e) => {
    const { name, value, files } = e.target;
    setForm((prev) => ({ ...prev, [name]: files ? files[0] : value }));
  };

  const handleAddHotel = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("category", "Hotels");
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
      setSuccessMsg("Hotel added successfully!");
      setForm({ title: "", location: "", price: "", image: null });
      setShowForm(false);
      fetchHotels();
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch {
      setError("Failed to add hotel.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 to-white py-32 px-4 md:px-16">
      <div className="flex justify-between items-center mb-8 flex-wrap gap-4">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-800">Manage Hotels</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 transition font-semibold"
        >
          {showForm ? "Cancel" : "+ Add Hotel"}
        </button>
      </div>

      {successMsg && (
        <div className="mb-4 bg-green-100 text-green-700 px-4 py-3 rounded-lg font-medium">{successMsg}</div>
      )}

      {showForm && (
        <form
          onSubmit={handleAddHotel}
          className="bg-white shadow-lg rounded-xl p-6 mb-8 grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Hotel Name</label>
            <input
              name="title"
              value={form.title}
              onChange={handleFormChange}
              required
              placeholder="e.g. Kempinski Nile"
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
            <input
              name="location"
              value={form.location}
              onChange={handleFormChange}
              required
              placeholder="e.g. Cairo, Egypt"
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Price per Night ($)</label>
            <input
              name="price"
              value={form.price}
              onChange={handleFormChange}
              required
              placeholder="e.g. 250"
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Hotel Image</label>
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
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition font-semibold disabled:opacity-50"
            >
              {submitting ? "Adding..." : "Add Hotel"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : error ? (
        <div className="text-red-500 text-center py-10">{error}</div>
      ) : hotels.length === 0 ? (
        <div className="text-gray-500 text-center py-10">No hotels found. Add your first hotel!</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-[700px] w-full bg-white border border-gray-200 rounded-xl shadow-lg">
            <thead className="bg-blue-50 text-gray-700 text-sm">
              <tr>
                <th className="p-3 text-center">#</th>
                <th className="p-3 text-center">Image</th>
                <th className="p-3 text-center">Name</th>
                <th className="p-3 text-center">Location</th>
                <th className="p-3 text-center">Price</th>
              </tr>
            </thead>
            <tbody>
              {hotels.map((hotel, idx) => (
                <tr key={hotel._id || idx} className="border-t border-gray-100 hover:bg-blue-50 transition text-sm text-center">
                  <td className="p-3 text-gray-500">{idx + 1}</td>
                  <td className="p-3">
                    <img
                      src={hotel.image}
                      alt={hotel.title}
                      className="w-20 h-14 object-cover rounded-lg mx-auto shadow-sm"
                    />
                  </td>
                  <td className="p-3 font-semibold text-gray-800">{hotel.title}</td>
                  <td className="p-3 text-gray-600">{hotel.location}</td>
                  <td className="p-3 text-blue-700 font-bold">${hotel.price}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminHotels;
