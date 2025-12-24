import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as api from "../../api/index.js";

// =============================
// 📥 Async Thunks
// =============================

// Get paginated posts
export const getPosts = createAsyncThunk(
  "posts/getPosts",
  async (page, { rejectWithValue }) => {
    try {
      const data = await api.fetchPosts(page); // ✅ axios interceptor already returns response.data
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Failed to fetch posts");
    }
  }
);

// Get a single post
export const getPost = createAsyncThunk(
  "posts/getPost",
  async (id, { rejectWithValue }) => {
    try {
      const data = await api.fetchPost(id);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Failed to fetch post");
    }
  }
);

// Search posts
export const getPostsBySearch = createAsyncThunk(
  "posts/getPostsBySearch",
  async (searchQuery, { rejectWithValue }) => {
    try {
      const { data } = await api.fetchPostsBySearch(searchQuery);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Search failed");
    }
  }
);

// Create new post
export const createPost = createAsyncThunk(
  "posts/createPost",
  async (post, { rejectWithValue }) => {
    try {
      const { data } = await api.createPost(post);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Failed to create post");
    }
  }
);

// Update existing post
export const updatePost = createAsyncThunk(
  "posts/updatePost",
  async ({ id, post }, { rejectWithValue }) => {
    try {
      const { data } = await api.updatePost(id, post);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Failed to update post");
    }
  }
);

// Delete post
export const deletePost = createAsyncThunk(
  "posts/deletePost",
  async (id, { rejectWithValue }) => {
    try {
      await api.deletePost(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Failed to delete post");
    }
  }
);

// Like post
export const likePost = createAsyncThunk(
  "posts/likePost",
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await api.likePost(id);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Failed to like post");
    }
  }
);

// Add comment
export const commentPost = createAsyncThunk(
  "posts/commentPost",
  async ({ value, id }, { rejectWithValue }) => {
    try {
      const { data } = await api.commentPost(value, id);
      console.log("🟢 commentPost data:", data);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Failed to add comment");
    }
  }
);

// =============================
// 🧩 Slice Definition
// =============================
const postsSlice = createSlice({
  name: "posts",
  initialState: {
    posts: [],
    post: {},
    isLoading: false,
    numberOfPages: 1,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // === GET POSTS ===
      .addCase(getPosts.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getPosts.fulfilled, (state, action) => {
        state.isLoading = false;
        state.posts = action.payload.data;
        state.numberOfPages = action.payload.numberOfPages;
      })
      .addCase(getPosts.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // === GET SINGLE POST ===
      .addCase(getPost.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getPost.fulfilled, (state, action) => {
        state.isLoading = false;
        state.post = action.payload.data || action.payload;
      })
      .addCase(getPost.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // === CREATE POST ===
      .addCase(createPost.fulfilled, (state, action) => {
        if (!Array.isArray(state.posts)) state.posts = [];
        const newPost = action.payload?.data || action.payload;
        if (newPost) state.posts.unshift(newPost);
      })
      .addCase(createPost.rejected, (state, action) => {
        state.error = action.payload;
      })

      // === UPDATE POST ===
      .addCase(updatePost.fulfilled, (state, action) => {
        state.posts = state.posts.map((post) =>
          post._id === action.payload._id ? action.payload : post
        );
      })

      // === DELETE POST ===
      .addCase(deletePost.fulfilled, (state, action) => {
        state.posts = state.posts.filter((post) => post._id !== action.payload);
      })
      .addCase(deletePost.rejected, (state, action) => {
        console.error("Delete failed:", action.payload);
        state.error = action.payload;
      })

      // === LIKE POST ===
      .addCase(likePost.fulfilled, (state, action) => {
        if (!Array.isArray(state.posts)) state.posts = [];

        // ✅ Support both API response shapes
        const updatedPost =
          action.payload?.data && typeof action.payload.data === "object"
            ? action.payload.data
            : action.payload;

        // ✅ Guard against bad data
        if (!updatedPost || !updatedPost._id) {
          console.warn("⚠️ likePost returned invalid payload:", action.payload);
          return;
        }

        // ✅ Update posts list
        state.posts = state.posts.map((post) =>
          post._id === updatedPost._id ? updatedPost : post
        );

        // ✅ Update single post if it's currently open
        if (state.post && state.post._id === updatedPost._id) {
          state.post = updatedPost;
        }
      })
      // === COMMENT POST ===
      .addCase(commentPost.fulfilled, (state, action) => {
        state.posts = state.posts.map((post) =>
          post._id === action.payload._id ? action.payload : post
        );
      })

      // === SEARCH POSTS ===
      .addCase(getPostsBySearch.fulfilled, (state, action) => {
        state.posts = action.payload.data;
      })
      .addCase(getPostsBySearch.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export default postsSlice.reducer;
