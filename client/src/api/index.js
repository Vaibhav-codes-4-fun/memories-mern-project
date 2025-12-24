import axios from "axios";

// ===== API Setup =====
const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000",
  withCredentials: true, // Include cookies for auth
});

// ===== Request Interceptor: Attach JWT (if using token-based auth) =====
API.interceptors.request.use((req) => {
  const profile = JSON.parse(localStorage.getItem("profile"));
  if (profile?.token) {
    req.headers.Authorization = `Bearer ${profile.token}`;
  }
  return req;
});

// ===== Response Interceptor =====
API.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      console.warn("Unauthorized — session expired or cookie missing");
      // Don't force redirect here — let your Redux or router handle it
    }
    return Promise.reject(error);
  }
);

export const fetchPosts = (page) => API.get(`/posts?page=${page}`);
export const fetchPost = (id) => API.get(`/posts/${id}`);
export const fetchPostsBySearch = ({ search, tags }) =>
  API.get(`/posts/search?searchQuery=${search || "none"}&tags=${tags || ""}`);
export const createPost = (newPost) => API.post("/posts", newPost);
export const updatePost = (id, updatedPost) =>
  API.patch(`/posts/${id}`, updatedPost);
export const deletePost = (id) => API.delete(`/posts/${id}`);
export const likePost = (id) => API.patch(`/posts/${id}/likePost`);
export const commentPost = (value, id) =>
  API.post(`/posts/${id}/commentPost`, { value });

// ===== AUTH API =====
export const signIn = (formData) => API.post("/users/signin", formData);
export const signUp = (formData) => API.post("/users/signup", formData);
export const googleSignIn = (credential) =>
  API.post("/users/googleSignIn", credential);
export const getUser = () => API.get("/users/me");
export const logout = () => API.get("/users/logout");
