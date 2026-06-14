import { useState } from "react";
import http from "../../connection/http";

export default function CallMe() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null); // "success" | "error"

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) return;
    setLoading(true);
    setStatus(null);
    try {
      await http.client.post("/admin/feedback", form);
      setStatus("success");
      setForm({ name: "", email: "", message: "" });
    } catch {
      setStatus("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <section className="bg-gray-100 py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-12">contact us.</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            <div>
              <div className="flex flex-col items-center">
                <div className="bg-white p-4 rounded-full mb-4">
                  <span className="text-2xl">📍</span>
                </div>
                <h4 className="font-semibold">Location</h4>
                <p className="text-sm text-gray-600">
                  34 Abdel Aziz Street, El Abaseri, Beni Suef, Egypt
                </p>
              </div>
            </div>
            <div>
              <div className="flex flex-col items-center">
                <div className="bg-white p-4 rounded-full mb-4">
                  <span className="text-2xl">✉️</span>
                </div>
                <h4 className="font-semibold">Email</h4>
                <p className="text-sm text-gray-600">Support@yourcompany.com</p>
              </div>
            </div>
            <div>
              <div className="flex flex-col items-center">
                <div className="bg-white p-4 rounded-full mb-4">
                  <span className="text-2xl">📞</span>
                </div>
                <h4 className="font-semibold">phone</h4>
                <p className="text-sm text-gray-600">+20 010 3052 8273</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="max-w-3xl mx-auto space-y-4">
            <div className="flex flex-col md:flex-row gap-4">
              <input
                type="text"
                placeholder="name"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                className="w-full p-3 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
              <input
                type="email"
                placeholder="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
                className="w-full p-3 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
            <textarea
              placeholder="message"
              name="message"
              value={form.message}
              onChange={handleChange}
              required
              className="w-full p-3 rounded-md border border-gray-300 h-32 resize-none focus:outline-none focus:ring-2 focus:ring-blue-400"
            />

            {status === "success" && (
              <p className="text-green-600 font-medium text-sm">
                ✅ Message sent successfully! We'll get back to you soon.
              </p>
            )}
            {status === "error" && (
              <p className="text-red-500 font-medium text-sm">
                ❌ Something went wrong. Please try again.
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 text-white px-6 py-3 rounded-full font-semibold hover:bg-blue-700 transition disabled:opacity-60"
            >
              {loading ? "Sending..." : "submit"}
            </button>
          </form>
        </div>
      </section>
    </>
  );
}
