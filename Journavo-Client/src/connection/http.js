// import axios from "axios";

// // const client = axios.create({
// //   baseURL: "https://journavo-server.onrender.com",
// // });

// const client = axios.create({
//   // const client = axios.create({
//   baseURL: "http://localhost:3000",
// });



// const actions = {
//   post: axios.post,
//   get: axios.get,
//   client,
// };

// export default actions;
import axios from "axios";

const client = axios.create({
  baseURL: "http://localhost:3000",
  withCredentials: true,
});

client.interceptors.request.use((req) => {
  const token = localStorage.getItem("token");

  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }

  return req;
});

const actions = {
  post: client.post,
  get: client.get,
  client,
};

export default actions;