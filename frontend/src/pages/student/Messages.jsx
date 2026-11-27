import React, { useState, useEffect, useRef } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  MessageSquare, Send, User, Search,
  CheckCheck, Clock
} from 'lucide-react';

export default function Messages() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [activeContact, setActiveContact] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    loadConversations();
  }, []);

  const loadConversations = async () => {
    try {
      const res = await api.getConversations();
      setConversations(res.conversations);
      if (res.conversations.length > 0 && !activeContact) {
        selectContact(res.conversations[0]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const selectContact = async (conv) => {
    setActiveContact(conv);
    try {
      const res = await api.getMessages(conv.contact_id);
      setMessages(res.messages);
      scrollToBottom();
    } catch (err) {
      console.error(err);
    }
  };

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeContact) return;

    setSending(true);
    try {
      const res = await api.sendMessage({
        receiver_id: activeContact.contact_id,
        message: newMessage.trim()
      });
      setMessages((prev) => [...prev, res.data]);
      setNewMessage('');
      scrollToBottom();
      loadConversations();
    } catch (err) {
      console.error("Failed to send message:", err);
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', marginBottom: '6px' }}>
          Peer Student Messages
        </h1>
        <p style={{ color: '#64748b', fontSize: '0.96rem', margin: 0 }}>
          Coordinate learning sessions, ask questions, and share session materials directly.
        </p>
      </div>

      <div className="card" style={{ height: 'calc(100vh - 240px)', minHeight: '520px', display: 'flex', overflow: 'hidden' }}>
        {/* Left Contacts List */}
        <div style={{ width: '320px', borderRight: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '16px', borderBottom: '1px solid #f1f5f9' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', margin: '0 0 10px 0' }}>
              Conversations
            </h3>
            <div style={{ position: 'relative' }}>
              <Search size={16} color="#94a3b8" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                placeholder="Search messages..."
                className="form-input"
                style={{ padding: '8px 12px 8px 32px', fontSize: '0.84rem' }}
              />
            </div>
          </div>

          <div style={{ flex: 1, overflowY: 'auto' }}>
            {conversations.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 16px', color: '#94a3b8' }}>
                <MessageSquare size={32} style={{ margin: '0 auto 8px', opacity: 0.5 }} />
                <p style={{ fontSize: '0.86rem' }}>No conversations yet.</p>
              </div>
            ) : (
              conversations.map((c) => {
                const isSelected = activeContact?.contact_id === c.contact_id;
                return (
                  <div
                    key={c.contact_id}
                    onClick={() => selectContact(c)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '14px 16px',
                      cursor: 'pointer',
                      borderBottom: '1px solid #f8fafc',
                      backgroundColor: isSelected ? '#f0fdfa' : 'transparent',
                      borderLeft: isSelected ? '4px solid #0d9488' : '4px solid transparent'
                    }}
                  >
                    <img
                      src={c.contact_avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"}
                      alt={c.contact_name}
                      style={{ width: '42px', height: '42px', borderRadius: '50%', objectFit: 'cover' }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h4 style={{ margin: 0, fontSize: '0.9rem', fontWeight: 700, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {c.contact_name}
                        </h4>
                        {c.unread_count > 0 && (
                          <span style={{ background: '#0d9488', color: 'white', borderRadius: '50%', width: '18px', height: '18px', fontSize: '0.72rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
                            {c.unread_count}
                          </span>
                        )}
                      </div>
                      <p style={{ margin: '2px 0 0 0', fontSize: '0.78rem', color: '#64748b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {c.last_message || 'Tap to start conversation'}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Chat Transcript */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: '#fcfcfd' }}>
          {activeContact ? (
            <>
              {/* Chat Header */}
              <div style={{ padding: '16px 24px', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '12px', backgroundColor: '#ffffff' }}>
                <img
                  src={activeContact.contact_avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"}
                  alt={activeContact.contact_name}
                  style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }}
                />
                <div>
                  <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>
                    {activeContact.contact_name}
                  </h3>
                  <p style={{ margin: 0, fontSize: '0.75rem', color: '#64748b' }}>
                    {activeContact.contact_university || 'Skill Chain Student'}
                  </p>
                </div>
              </div>

              {/* Messages Body */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {messages.length === 0 ? (
                  <div style={{ textAlign: 'center', margin: 'auto', color: '#94a3b8' }}>
                    <p style={{ fontSize: '0.9rem' }}>No messages yet. Send a greeting to start chatting!</p>
                  </div>
                ) : (
                  messages.map((m) => {
                    const isMe = m.sender_id === user?._id;
                    return (
                      <div
                        key={m._id || m.id}
                        style={{
                          alignSelf: isMe ? 'flex-end' : 'flex-start',
                          maxWidth: '70%',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: isMe ? 'flex-end' : 'flex-start'
                        }}
                      >
                        <div
                          style={{
                            padding: '12px 16px',
                            borderRadius: isMe ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                            backgroundColor: isMe ? '#0d9488' : '#ffffff',
                            color: isMe ? '#ffffff' : '#0f172a',
                            fontSize: '0.92rem',
                            lineHeight: 1.45,
                            boxShadow: 'var(--shadow-sm)',
                            border: isMe ? 'none' : '1px solid #e2e8f0'
                          }}
                        >
                          {m.message}
                        </div>
                        <span style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '4px', padding: '0 4px' }}>
                          {new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Form */}
              <form onSubmit={handleSendMessage} style={{ padding: '16px 20px', borderTop: '1px solid #e2e8f0', display: 'flex', gap: '10px', backgroundColor: '#ffffff' }}>
                <input
                  type="text"
                  placeholder="Type a message or session coordination details..."
                  className="form-input"
                  style={{ flex: 1, padding: '10px 14px' }}
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                />
                <button
                  type="submit"
                  disabled={sending || !newMessage.trim()}
                  className="btn-primary"
                  style={{ padding: '10px 20px', fontSize: '0.9rem' }}
                >
                  <Send size={16} /> Send
                </button>
              </form>
            </>
          ) : (
            <div style={{ textAlign: 'center', margin: 'auto', color: '#94a3b8' }}>
              <MessageSquare size={44} style={{ opacity: 0.4, margin: '0 auto 12px' }} />
              <p>Select a contact to view message transcript</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
