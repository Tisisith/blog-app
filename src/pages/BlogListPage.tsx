import { useEffect } from "react";
import { Link } from "react-router-dom";
import { fetchBlogs, setPage } from "../store/blogSlice";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { deleteBlog } from "../store/blogSlice";

export default function BlogListPage() {
  const dispatch = useAppDispatch();
  const { items, total, page, pageSize, loading, error } = useAppSelector(
    (s) => s.blogs
  );
  const user = useAppSelector((s) => s.auth.user);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  useEffect(() => {
    dispatch(fetchBlogs({ page, pageSize }));
  }, [dispatch, page, pageSize]);

  return (
    <div style={{ padding: 24 }}>
      <header style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <h2 style={{ marginRight: "auto" }}>Blogs</h2>
        {user ? (
          <>
            <span>{user.email}</span>
            <Link to="/blogs/new">New Blog</Link>
            <Link to="/logout">Logout</Link>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </header>

      {error && <p style={{ color: "crimson" }}>{error}</p>}
      {loading && <p>Loading...</p>}

      <div style={{ display: "grid", gap: 12, marginTop: 16 }}>
        {items.map((b) => (
          <div
            key={b.id}
            style={{ border: "1px solid #ddd", padding: 12, borderRadius: 8 }}
          >
            <h3 style={{ margin: 0 }}>{b.title}</h3>
            <p style={{ marginTop: 8, whiteSpace: "pre-wrap" }}>{b.content}</p>

            <div style={{ display: "flex", gap: 8 }}>
              {user?.id === b.user_id && (
                <>
                  <Link to={`/blogs/${b.id}/edit`}>Edit</Link>
                  <button onClick={() => dispatch(deleteBlog(b.id))}>
                    Delete
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      <div
        style={{ display: "flex", gap: 8, marginTop: 16, alignItems: "center" }}
      >
        <button
          disabled={page <= 1}
          onClick={() => dispatch(setPage(page - 1))}
        >
          Prev
        </button>
        <span>
          Page {page} / {totalPages}
        </span>
        <button
          disabled={page >= totalPages}
          onClick={() => dispatch(setPage(page + 1))}
        >
          Next
        </button>
      </div>
    </div>
  );
}
