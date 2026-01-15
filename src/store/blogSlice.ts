import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { supabase } from "../lib/supabase";
import type { RootState } from "./store";

export type Blog = {
  id: string;
  user_id: string;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
};

type BlogState = {
  items: Blog[];
  total: number;
  page: number;
  pageSize: number;
  loading: boolean;
  error: string | null;
};

const initialState: BlogState = {
  items: [],
  total: 0,
  page: 1,
  pageSize: 6,
  loading: false,
  error: null,
};

export const fetchBlogs = createAsyncThunk(
  "blogs/fetch",
  async (payload: { page: number; pageSize: number }, { rejectWithValue }) => {
    const from = (payload.page - 1) * payload.pageSize;
    const to = from + payload.pageSize - 1;

    const { data, error, count } = await supabase
      .from("blogs")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(from, to);

    if (error) return rejectWithValue(error.message);
    return { data: (data || []) as Blog[], count: count || 0 };
  }
);

export const createBlog = createAsyncThunk(
  "blogs/create",
  async (
    payload: { title: string; content: string },
    { getState, rejectWithValue }
  ) => {
    const state = getState() as RootState;
    const user = state.auth.user;
    if (!user) return rejectWithValue("Not authenticated");

    const { data, error } = await supabase
      .from("blogs")
      .insert([
        { user_id: user.id, title: payload.title, content: payload.content },
      ])
      .select()
      .single();

    if (error) return rejectWithValue(error.message);
    return data as Blog;
  }
);

export const updateBlog = createAsyncThunk(
  "blogs/update",
  async (
    payload: { id: string; title: string; content: string },
    { rejectWithValue }
  ) => {
    const { data, error } = await supabase
      .from("blogs")
      .update({
        title: payload.title,
        content: payload.content,
        updated_at: new Date().toISOString(),
      })
      .eq("id", payload.id)
      .select()
      .single();

    if (error) return rejectWithValue(error.message);
    return data as Blog;
  }
);

export const deleteBlog = createAsyncThunk(
  "blogs/delete",
  async (id: string, { rejectWithValue }) => {
    const { error } = await supabase.from("blogs").delete().eq("id", id);
    if (error) return rejectWithValue(error.message);
    return id;
  }
);

const blogSlice = createSlice({
  name: "blogs",
  initialState,
  reducers: {
    setPage(state, action) {
      state.page = action.payload as number;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchBlogs.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBlogs.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.data;
        state.total = action.payload.count;
      })
      .addCase(fetchBlogs.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to fetch blogs";
      })
      .addCase(createBlog.fulfilled, (state, action) => {
        state.items = [action.payload, ...state.items];
        state.total += 1;
      })
      .addCase(updateBlog.fulfilled, (state, action) => {
        state.items = state.items.map((b) =>
          b.id === action.payload.id ? action.payload : b
        );
      })
      .addCase(deleteBlog.fulfilled, (state, action) => {
        state.items = state.items.filter((b) => b.id !== action.payload);
        state.total = Math.max(0, state.total - 1);
      });
  },
});

export const { setPage } = blogSlice.actions;
export default blogSlice.reducer;
