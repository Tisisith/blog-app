import { useState } from "react";
import { useAppDispatch } from "../store/hooks";
import { createBlog } from "../store/blogSlice";
import { useNavigate, Link } from "react-router-dom";

export default function BlogCreatePage() {
  const dispatch = useAppDispatch();
  const nav = useNavigate();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await dispatch(createBlog({ title, content }));
    if (createBlog.fulfilled.match(res)) nav("/blogs");
  }

  return (
    <div style={{ padding: 24 }}>
      <h2>Create Blog</h2>
      <Link to="/blogs">Back</Link>

      <form
        onSubmit={onSubmit}
        style={{ display: "grid", gap: 12, maxWidth: 600, marginTop: 12 }}
      >
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title"
        />
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Content"
          rows={8}
        />
        <button type="submit">Create</button>
      </form>
    </div>
  );
}
