import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ImagePlus, LoaderCircle, Send, X } from "lucide-react";
import { useAuth, getSocket } from "../context/AuthContext";
import api from "../services/api";
import { Alert, SignIn, Skeletons } from "../components/ui/Feedback";
import { isOwnerRole } from "../utils/catalog";

let typingTimeout;

export default function Chat() {
  const { bookingId } = useParams();
  const { user } = useAuth();

  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [typingUser, setTypingUser] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const [socket, setSocket] = useState(null);
  const [offline, setOffline] = useState(false);

  const listRef = useRef(null);
  const currentUserId = user?._id || user?.id;

  const loadMessages = async () => {
    try {
      setLoading(true);
      const { data } = await api.get(`/chat/${bookingId}`);
      setMessages(data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load chat.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) loadMessages();
  }, [bookingId, user]);

  // AuthProvider opens the socket in its own effect, which runs after this one on a page refresh.
  useEffect(() => {
    const timer = setTimeout(() => setSocket(getSocket()), 0);
    return () => clearTimeout(timer);
  }, [user]);

  useEffect(() => {
    if (!socket) return;

    // Rejoin the room after a reconnect.
    const join = () => {
      setOffline(false);
      socket.emit("joinBookingRoom", bookingId);
    };
    const lost = () => setOffline(true);
    socket.on("connect", join);
    socket.on("disconnect", lost);

    socket.emit("joinBookingRoom", bookingId);

    socket.off("chatMessage");
    socket.off("userTyping");
    socket.off("userStoppedTyping");

    socket.on("chatMessage", (message) => {
      const roomId = message.booking?._id || message.booking;
      if (roomId !== bookingId) return;

      setMessages((prev) => {
        const exists = prev.some((msg) => msg._id === message._id);
        return exists ? prev : [...prev, message];
      });
    });

    socket.on("userTyping", ({ bookingId: roomId, userName }) => {
      if (roomId === bookingId) setTypingUser(userName || "Someone");
    });

    socket.on("userStoppedTyping", ({ bookingId: roomId }) => {
      if (roomId === bookingId) setTypingUser("");
    });

    return () => {
      socket.emit("leaveBookingRoom", bookingId);
      socket.off("connect", join);
      socket.off("disconnect", lost);
      socket.off("chatMessage");
      socket.off("userTyping");
      socket.off("userStoppedTyping");
    };
  }, [bookingId, socket]);

  useEffect(() => {
    const list = listRef.current;
    list?.scrollTo({ top: list.scrollHeight, behavior: "smooth" });
  }, [messages, typingUser]);

  const handleTyping = (e) => {
    setText(e.target.value);

    const socket = getSocket();
    if (!socket) return;

    socket.emit("typing", {
      bookingId,
      userName: user?.name || "User",
    });

    clearTimeout(typingTimeout);

    typingTimeout = setTimeout(() => {
      socket.emit("stopTyping", { bookingId });
    }, 1000);
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setSelectedImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const uploadImage = async () => {
    if (!selectedImage) return "";

    const formData = new FormData();
    formData.append("image", selectedImage);

    const { data } = await api.post("/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    return data.imageUrl;
  };

  const sendMessage = async (e) => {
    e.preventDefault();

    if (!text.trim() && !selectedImage) return;

    try {
      setSending(true);
      setError("");

      const socket = getSocket();
      socket?.emit("stopTyping", { bookingId });

      let imageUrl = "";

      if (selectedImage) {
        imageUrl = await uploadImage();
      }

      const { data } = await api.post("/chat", {
        bookingId,
        message: text.trim(),
        image: imageUrl,
      });

      setMessages((prev) => {
        const exists = prev.some((msg) => msg._id === data._id);
        return exists ? prev : [...prev, data];
      });

      setText("");
      setSelectedImage(null);
      setPreview("");
    } catch (err) {
      setError(err.response?.data?.message || "Could not send message.");
    } finally {
      setSending(false);
    }
  };

  if (!user) return <SignIn title="Log in to open this chat">Chats are private to the customer and the boutique.</SignIn>;

  const owner = isOwnerRole(user);

  return (
    <main className="sn-container sn-page narrow">
      <section className="chat">
        <header className="chat__head">
          <Link className="sn-icon-btn" to={owner ? "/dashboard" : "/orders"} aria-label={owner ? "Back to dashboard" : "Back to my orders"}>
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1>Chat</h1>
            <p>{owner ? "Talk with your customer" : "Talk with the boutique"}</p>
          </div>
        </header>

        {offline && <p className="chat__offline" role="status">Reconnecting...</p>}
        <Alert>{error}</Alert>

        <div className="chat__messages" ref={listRef} role="log" aria-label="Messages" tabIndex={0}>
          {loading ? (
            <Skeletons count={3} className="sk-row" label="Loading conversation" />
          ) : messages.length === 0 ? (
            <p className="chat__empty">No messages yet. Say hello to start the conversation.</p>
          ) : (
            messages.map((msg) => {
              const isMine = (msg.sender?._id || msg.sender) === currentUserId;
              return (
                <div key={msg._id} className={`bubble ${isMine ? "bubble--mine" : ""}`}>
                  <span className="sr-only">{isMine ? "You" : msg.sender?.name || "Them"}: </span>
                  {msg.image && <img src={msg.image} alt="Shared photo" />}
                  {msg.message && <p>{msg.message}</p>}
                  <small>{new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</small>
                </div>
              );
            })
          )}
          {typingUser && <p className="chat__typing">{typingUser} is typing...</p>}
        </div>

        {preview && (
          <div className="chat__preview">
            <img src={preview} alt="Attachment preview" />
            <button type="button" className="sn-icon-btn" aria-label="Remove attachment" onClick={() => { setSelectedImage(null); setPreview(""); }}>
              <X size={18} />
            </button>
          </div>
        )}

        <form className="chat__form" onSubmit={sendMessage}>
          <label className="sn-icon-btn chat__attach">
            <ImagePlus size={20} aria-hidden="true" />
            <input type="file" accept="image/*" className="sr-only" aria-label="Attach a photo" onChange={handleImageChange} />
          </label>
          <input value={text} onChange={handleTyping} placeholder="Type your message" aria-label="Message" />
          <button type="submit" className="sn-btn" disabled={sending} aria-label="Send">
            {sending ? <LoaderCircle size={18} className="sn-spin" /> : <Send size={18} />}
          </button>
        </form>
      </section>
    </main>
  );
}
