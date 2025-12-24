import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as api from "../../api/index.js";

// =============================
// 🔐 Sign In
// =============================
export const signIn = createAsyncThunk(
  "auth/signIn",
  async ({ formData, navigate }, { rejectWithValue }) => {
    try {
      const { data } = await api.signIn(formData);
      navigate("/posts");
      return data.result;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Sign-in failed");
    }
  }
);

// =============================
// 🧾 Sign Up
// =============================
export const signUp = createAsyncThunk(
  "auth/signUp",
  async ({ formData, navigate }, { rejectWithValue }) => {
    try {
      const { data } = await api.signUp(formData);
      navigate("/posts");
      return data.result;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Sign-up failed");
    }
  }
);

// =============================
// 🔑 Google OAuth Sign-In
// =============================
export const googleSignIn = createAsyncThunk(
  "auth/googleSignIn",
  async ({ credential, navigate }, { rejectWithValue }) => {
    try {
      const { result } = await api.googleSignIn({ credential });
      navigate("/posts");
      return result;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Google sign-in failed");
    }
  }
);

// =============================
// 👤 Get Current User
// =============================
export const getUser = createAsyncThunk(
  "auth/getUser",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.getUser();
      console.log("✅ getUser success:", data.result);
      return data.result;
    } catch (error) {
      if (error.response?.status === 401) {
        console.log("⏳ Retrying getUser...");
        await new Promise((res) => setTimeout(res, 200));
        try {
          const { data } = await api.getUser();
          console.log("✅ Retried getUser success:", data.result);
          return data.result;
        } catch (err) {
          console.log("❌ getUser failed after retry:", err.response?.data);
          return rejectWithValue(err.response?.data);
        }
      }
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// =============================
// 🚪 Logout
// =============================
export const logout = createAsyncThunk(
  "auth/logout",
  async (navigate, { rejectWithValue }) => {
    try {
      await api.logout();
      navigate("/auth");
      return null;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Logout failed");
    }
  }
);

// =============================
// 🧩 Slice Definition
// =============================
const savedUser = localStorage.getItem("user");

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: savedUser ? JSON.parse(savedUser) : null,
    status: "idle", // idle | loading | succeeded | failed
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // === Sign In ===
      .addCase(signIn.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(signIn.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.user = action.payload;
        localStorage.setItem("user", JSON.stringify(action.payload));
      })
      .addCase(signIn.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })

      // === Sign Up ===
      .addCase(signUp.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(signUp.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.user = action.payload;
        localStorage.setItem("user", JSON.stringify(action.payload));
      })
      .addCase(signUp.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })

      // === Google Sign In ===
      .addCase(googleSignIn.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.user = action.payload;
        localStorage.setItem("user", JSON.stringify(action.payload));
      })
      .addCase(googleSignIn.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })

      // === Get User ===
      .addCase(getUser.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getUser.fulfilled, (state, action) => {
        state.user = action.payload?.result || null;
        state.isLoading = false;
      })
      .addCase(getUser.rejected, (state) => {
        // state.user = null;
        state.isLoading = false;
      })

      // === Logout ===
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.status = "idle";
        localStorage.removeItem("user");
      })
      .addCase(logout.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  },
});

export default authSlice.reducer;
