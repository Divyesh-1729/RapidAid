import { useEffect, useRef, useState } from 'react';
import { socket } from '../../socket/socket.js';
import { SOCKET_EVENTS } from '../../constants/socketEvents.js';
import { getTripMessages } from '../../services/chatService.js';

export default function ChatPanel({ tripId }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    if (!tripId) return;
    getTripMessages(tripId).then((res) => setMessages(res.data.messages || []));
  }, [tripId]);

  useEffect(() => {
    const onMessage = (payload) => setMessages((prev) => [...prev, payload]);
    socket.on(SOCKET_EVENTS.NEW_MESSAGE, onMessage);
    return () => socket.off(SOCKET_EVENTS.NEW_MESSAGE, onMessage);
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = () => {
    if (!tripId || !input.trim()) return;
    socket.emit(SOCKET_EVENTS.SEND_MESSAGE, { tripId, message: input.trim() });
    setInput('');
  };

  if (!tripId) return null;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3 text-sm font-semibold text-slate-900">Trip Chat</div>
      <div className="h-48 overflow-y-auto rounded-md border border-slate-200 p-2">
        {messages.map((m, idx) => (
          <div key={`${m._id || idx}`} className="mb-2 text-sm">
            <span className="font-medium text-slate-900">{m.senderRole || 'user'}: </span>
            <span className="text-slate-700">{m.message}</span>
          </div>
        ))}
        <div ref={endRef} />
      </div>
      <div className="mt-2 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          className="flex-1 rounded-md border border-slate-200 px-3 py-2 text-sm"
          placeholder="Send an update..."
        />
        <button type="button" onClick={sendMessage} className="rounded-md bg-slate-900 px-3 py-2 text-sm text-white">
          Send
        </button>
      </div>
    </div>
  );
}

