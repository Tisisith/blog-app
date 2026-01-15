import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { updateBlog } from "../store/blogSlice";

export default function BlogEditPage() {
  const { id } = useParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const nav = useNavigate();

  const blog = useAppSelector((s) => s.blogs.items.find((b) => b.id === id));
  const user = useAppSelector((s) => s.auth.user);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  // ✅ Prevent "setState in effect" lint + repeated overwrites
  const initializedRef = useRef(false);

  useEffect(() => {
    if (!blog) return;

    // If user navigates between different ids without unmount:
    if (!initializedRef.current) {
      setTitle(blog.title);
      setContent(blog.content);
      initializedRef.current = true;
    }
  }, [blog]);

  // Reset initialization when route id changes
  useEffect(() => {
    initializedRef.current = false;
  }, [id]);

  if (!id) {
    return <p style={{ padding: 24 }}>Missing blog id.</p>;
  }

  if (!blog) {
    return (
      <p style={{ padding: 24 }}>
        Blog not found (go back and open from list).
      </p>
    );
  }

  if (!user || user.id !== blog.user_id) {
    return <p style={{ padding: 24 }}>Not allowed.</p>;
  }

  // ✅ Capture stable blogId after blog exists (fixes TS narrowing in onSubmit)
  const blogId = blog.id;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const res = await dispatch(updateBlog({ id: blogId, title, content }));
    if (updateBlog.fulfilled.match(res)) nav("/blogs");
  }

  return (
    <div style={{ padding: 24 }}>
      <h2>Edit Blog</h2>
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
          rows={8}
        />
        <button type="submit">Save</button>
      </form>
    </div>
  );
}
