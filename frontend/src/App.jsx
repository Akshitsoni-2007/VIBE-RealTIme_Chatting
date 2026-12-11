import { createBrowserRouter, RouterProvider } from "react-router-dom"
import Homepage from "./components/Homepage.jsx"
import SignUp from "./components/SignUp.jsx"
import Login from "./components/Login.jsx"
import NotFound from "./components/NotFound.jsx"
import { useDispatch, useSelector } from "react-redux"
import io from "socket.io-client"
import { useEffect } from "react"
import { setOnlineUsers } from "./redux/userSlice.js"
import { setSocket } from "./redux/socketSlice.js"

const router = createBrowserRouter([
  {
    path: "/",
    element: <Homepage />
  },
  {
    path: "/register",
    element: <SignUp />
  },
  {
    path: "/login",
    element: <Login />
  },
  {
    path: "*",
    element: <NotFound />
  },
])


const App = () => {
  const { authUser } = useSelector(store => store.user)
  const { socket } = useSelector(store => store.socket)
  const dispatch = useDispatch()

  useEffect(() => {
    if (authUser) {
      const socketio = io(import.meta.env.VITE_API_URL, {
        withCredentials: true,
        transports: ["websocket"]
      })
      dispatch(setSocket(socketio))

      socketio.on('getOnlineUsers', (onlineUsers) => {
        dispatch(setOnlineUsers(onlineUsers))
      });
      socketio.on("connect_error", (error) => {
        dispatch(setOnlineUsers([]));
        console.error("Socket connection failed:", error.message);
      });

      socketio.on("disconnect", () => {
        dispatch(setOnlineUsers([]));
      });

      return () => {
        socketio.removeAllListeners();
        socketio.close();
        dispatch(setOnlineUsers([]));
        dispatch(setSocket(null));
      }

    } else {
      if (socket) {
        socket.close()
        dispatch(setSocket(null))
      }
    }
  }, [authUser])

  return (
    <div className="min-h-dvh w-full">
      <RouterProvider router={router} />
    </div>
  )
}

export default App
