import { useEffect } from "react";
import { useAppDispatch } from "../store/hooks";
import { logoutUser } from "../store/authSlice";
import { useNavigate } from "react-router-dom";

export default function LogoutPage() {
  const dispatch = useAppDispatch();
  const nav = useNavigate();

  useEffect(() => {
    (async () => {
      await dispatch(logoutUser());
      nav("/login");
    })();
  }, [dispatch, nav]);

  return <p style={{ padding: 24 }}>Signing out...</p>;
}
