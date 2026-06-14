import http from "../connection/http";

// Helper: always send token with "Bearer " prefix
const authHeader = () => ({
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

// Endpoint To Bring all Data
export async function getImages(URL, setCategory) {
  await http.client
    .get(URL)
    .then((res) => setCategory(res.data.data))
    .catch((e) => console.log(e.message));
}

// Endpoint For New User
export async function userRegistration(URL, form, navigate, setIsLoading) {
  await http.client
    .post(URL, form)
    .then(() => {
      setIsLoading(false);
      navigate("/login");
    })
    .catch((e) => {
      console.log(e.message);
      setIsLoading(false);
    });
}

// Check Credentials (returns role: "user" or "admin")
export async function checkCredentials(URL, values, setUser, setIsLoading, navigate, setLogin) {
  await http.client
    .post(URL, values)
    .then((res) => {
      if (res.data.data === "user") {
        login("/user/login", values, setUser, setIsLoading, navigate, setLogin);
      } else {
        login("/admin/login", values, setUser, setIsLoading, navigate, setLogin);
      }
    })
    .catch(() => setIsLoading(false));
}

// Endpoint For User / Admin Login
export async function login(URL, clientData, setUser, setIsLoading, navigate, setLogin) {
  await http.client
    .post(URL, clientData)
    .then((res) => {
      localStorage.setItem("user", JSON.stringify(res.data.data));
      localStorage.setItem("token", res.data.token);
      setUser(res.data.data);
      setLogin(true);
      setIsLoading(false);
      if (URL === "/user/login") {
        navigate("/");
      } else {
        navigate("/admin");
      }
    })
    .catch(() => {
      setIsLoading(false);
    });
}

// Endpoint For User Logout
export async function logout(URL, setLogin, navigate, setLoading, setAnimate) {
  await http.client
    .post(URL, "", { headers: authHeader() })
    .then(() => {
      localStorage.clear();
      navigate("/login");
      setLogin(false);
      setLoading(false);
      setAnimate(false);
    })
    .catch((e) => console.log(e));
}

// Endpoint For Add Item To The User Wishlist
export async function addToWishList(URL, setUser, setLoading, setAnimate) {
  await http.client
    .post(URL, "", { headers: authHeader() })
    .then((res) => {
      setUser(res.data.data);
      setLoading(false);
      setAnimate(false);
    });
}

// Endpoint For Remove Item From The User Wishlist
export async function removeItemFromWishlist(URL, setUser, setLoading, setAnimate) {
  await http.client
    .post(URL, "", { headers: authHeader() })
    .then((res) => {
      localStorage.setItem("user", JSON.stringify(res.data.data));
      setUser(res.data.data);
      setLoading(false);
      setAnimate(false);
    });
}

// Endpoint For Booking (Add Item To Cart)
export async function booking(URL, data, setUser, setLoading, setAnimate, navigate) {
  await http.client
    .post(URL, data, { headers: authHeader() })
    .then((res) => {
      localStorage.setItem("user", JSON.stringify(res.data.data));
      setUser(res.data.data);
      navigate("/cart");
      setLoading(false);
      setAnimate(false);
    });
}

// Endpoint For Remove Item From The User Cart
export async function removeItemFromCart(URL, setUser, setLoading, setAnimate) {
  await http.client
    .post(URL, "", { headers: authHeader() })
    .then((res) => {
      localStorage.setItem("user", JSON.stringify(res.data.data));
      setUser(res.data.data);
      setLoading(false);
      setAnimate(false);
    });
}

// Endpoint to get all users (admin only)
export async function getAllUsers(URL, setUsers) {
  await http.client
    .get(URL, { headers: authHeader() })
    .then((res) => setUsers(res.data.data))
    .catch((e) => console.log(e.message));
}

// Delete a user by ID (admin only)
export async function deleteUser(id) {
  await http.client.delete(`/admin/user/${id}`, { headers: authHeader() });
}
