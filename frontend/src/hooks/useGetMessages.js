import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { setMessage } from "../redux/messageSlice.js";

const useGetMessages = () => {
  const { selectedUser } = useSelector(store => store.user);
  const { socket } = useSelector(store => store.socket);
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const refetch = useCallback(() => setReloadKey(key => key + 1), []);

  useEffect(() => {
    if (!selectedUser?._id) return;
    let cancelled = false;
    let busy = false;
    const controller = new AbortController();
    dispatch(setMessage([]));
    setIsLoading(true);
    setError(null);

    const fetchMessages = async (initial = false) => {
      if (busy || cancelled) return;
      busy = true;
      try {
        const res = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/v1/message/${selectedUser._id}`,
          { withCredentials: true, signal: controller.signal }
        );
        if (!cancelled) {
          dispatch(setMessage(Array.isArray(res.data) ? res.data : []));
          setError(null);
        }
      } catch (err) {
        if (!cancelled && initial) setError("failed");
      } finally {
        busy = false;
        if (!cancelled) setIsLoading(false);
      }
    };

    void fetchMessages(true);
    const refresh = () => void fetchMessages();
    // MongoDB-backed fallback when sockets land on different instances.
    const timer = setInterval(() => {
      if (!document.hidden) refresh();
    }, 4000);
    socket?.on("connect", refresh);
    socket?.on("newMessage", refresh);
    window.addEventListener("focus", refresh);

    return () => {
      cancelled = true;
      controller.abort();
      clearInterval(timer);
      socket?.off("connect", refresh);
      socket?.off("newMessage", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, [selectedUser?._id, reloadKey, dispatch, socket]);

  return { isLoading, error, refetch };
};

export default useGetMessages;
