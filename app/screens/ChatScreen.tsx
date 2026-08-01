'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  MdOutlineAdd,
  MdChatBubbleOutline,
  MdDeleteOutline,
  MdOutlineDeleteForever,
  MdSend,
  MdStop,
  MdOutlineAccountCircle,
  MdOutlineMenu,
  MdOutlineClose,
  MdOutlineRefresh,
  MdOutlineLightbulb,
  MdOutlineAutoAwesome,
  MdOutlineHistoryEdu,
  MdOutlineScience,
  MdOutlineCode,
  MdKeyboardArrowDown,
  MdKeyboardArrowUp,
  MdContentCopy,
  MdCheck,
  MdSettings,
  MdMic,
  MdMicOff,
  MdVolumeUp,
  MdVolumeOff,
} from 'react-icons/md';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeHighlight from 'rehype-highlight';
import rehypeRaw from 'rehype-raw';
import { FileUpload } from '@/lib/components/FileUpload';
import { DocumentDownload } from '@/lib/components/DocumentDownload';
import { InfoPage } from '@/lib/components/InfoPage';
import { LanguageSelector } from '@/lib/components/LanguageSelector';
import { Language } from '@/lib/languages';
import { useLanguage } from '@/lib/language-context';
import { AgentSkillExecutor } from '@/lib/agentic-skill-executor';
import { conversationMemory } from '@/lib/conversation-context';
import 'katex/dist/katex.min.css';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  reasoning?: string;
  reasoningDuration?: number;
  isReasoningComplete?: boolean;
  isCancelled?: boolean;
}

interface Chat {
  id: string;
  title: string;
  messages: Message[];
  updatedAt: number;
}

interface ChatScreenProps {
  chats: Chat[];
  setChats: (chats: Chat[]) => void;
  onSendMessage: (message: string) => Promise<void>;
  onFileUpload?: (content: string, fileName: string) => Promise<void>;
  isLoading: boolean;
  isProcessingFile?: boolean;
  error: string | null;
  windowWidth: number;
  isRecording?: boolean;
  voiceEnabled?: boolean;
  recordingIndicator?: boolean;
  onVoiceInput?: () => Promise<void>;
  onVoiceToggle?: () => void;
}

const CopyButton = ({ text, className = "", iconSize = 16 }: { text: string; className?: string; iconSize?: number }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <button
      onClick={handleCopy}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        transition: 'all 0.3s',
        backgroundColor: 'transparent',
        border: 'none',
        cursor: 'pointer'
      }}
      className={className}
      title="Copy to clipboard"
    >
      {copied ? (
        <>
          <MdCheck size={iconSize} style={{ color: '#10B981' }} />
          <span style={{ fontSize: '10px', fontWeight: 'bold', color: '#10B981', letterSpacing: 'tight' }}>Copied</span>
        </>
      ) : (
        <>
          <MdContentCopy size={iconSize} />
          <span style={{ fontSize: '10px', fontWeight: 'bold', letterSpacing: 'tight' }}>Copy</span>
        </>
      )}
    </button>
  );
};

const formatTime = (timestamp: number) => {
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: 'numeric',
    hour12: true
  }).format(new Date(timestamp));
};

const formatRelativeTime = (timestamp: number) => {
  const now = Date.now();
  const diff = now - timestamp;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return new Date(timestamp).toLocaleDateString();
};

// Moved to component to support multilingual messages

export const ChatScreen = ({
  chats,
  setChats,
  onSendMessage,
  onFileUpload,
  isLoading,
  isProcessingFile = false,
  error,
  windowWidth,
  isRecording = false,
  voiceEnabled = false,
  recordingIndicator = false,
  onVoiceInput,
  onVoiceToggle
}: ChatScreenProps) => {
  const { currentLanguage, setLanguage, getUIText } = useLanguage();
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(windowWidth >= 768);
  const [deleteModalTarget, setDeleteModalTarget] = useState<'all' | string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [pendingQuestions, setPendingQuestions] = useState<any[]>([]);
  const [awaitingAnswers, setAwaitingAnswers] = useState(false);
  const [currentSkillContext, setCurrentSkillContext] = useState<string>('');
  const [lastAnalysis, setLastAnalysis] = useState<string>('');
  const [showDocumentDownload, setShowDocumentDownload] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [lastFileContent, setLastFileContent] = useState<string>('');
  const [lastDetectedSkill, setLastDetectedSkill] = useState<string>('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const activeChat = useMemo(() =>
    chats.find(c => c.id === activeChatId) || null,
    [chats, activeChatId]);

  const sortedChats = useMemo(() =>
    [...chats].sort((a, b) => b.updatedAt - a.updatedAt),
    [chats]);

  const welcomeMessage = useMemo(() => {
    return `${getUIText('welcome')}, ${getUIText('global_partner')}.

${getUIText('help_reason')}

✓ **${getUIText('medication_safety')}** - ${getUIText('med_safety_desc')}
✓ **${getUIText('clinical_reasoning')}** - ${getUIText('clinical_desc')}
✓ **${getUIText('document_understanding')}** - ${getUIText('doc_understand_desc')}
✓ **${getUIText('healthcare_navigation')}** - ${getUIText('nav_desc')}

${getUIText('ondevice')}

${getUIText('emergencies')}

${getUIText('try_asking')}
- ${getUIText('example1')}
- ${getUIText('example2')}
- ${getUIText('example3')}
- ${getUIText('example4')}

${getUIText('help_with')}`;
  }, [currentLanguage, getUIText]);

  // Auto-select first chat when new chat created and activeChatId is null
  useEffect(() => {
    if (!activeChatId && chats.length > 0) {
      setActiveChatId(chats[0].id);
    }
  }, [chats, activeChatId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeChat?.messages]);

  // Track assistant messages for document download
  useEffect(() => {
    if (activeChat?.messages && activeChat.messages.length > 0) {
      const lastMessage = activeChat.messages[activeChat.messages.length - 1];
      if (lastMessage.role === 'assistant' && lastMessage.content) {
        setLastAnalysis(lastMessage.content);
        setShowDocumentDownload(true);
      }
    }
  }, [activeChat?.messages]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = `${Math.min(scrollHeight, 132)}px`;
    }
  }, [input]);

  // Add pulse animation for recording indicator
  useEffect(() => {
    if (typeof document === 'undefined') return;

    const styleId = 'voice-pulse-animation';
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style');
      style.id = styleId;
      style.textContent = `
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `;
      document.head.appendChild(style);
    }
  }, []);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    const message = input;
    setInput('');
    await onSendMessage(message);
  };

  const handleDeleteCache = async () => {
    try {
      // Delete browser caches
      if ('caches' in window) {
        const cacheNames = await caches.keys();
        await Promise.all(
          cacheNames.map(cacheName => caches.delete(cacheName))
        );
      }
      // Clear localStorage and sessionStorage
      localStorage.clear();
      sessionStorage.clear();
      setShowDeleteConfirm(false);
      setShowSettings(false);
      window.location.reload();
    } catch (error) {
      console.error('Error deleting cache:', error);
      alert('Failed to delete cache.');
    }
  };

  return (
    <div style={{
      display: 'flex',
      height: '100dvh',
      backgroundColor: '#0F172A',
      color: '#e2e8f0',
      overflow: 'hidden'
    }}>
      {/* Info Page Modal */}
      <InfoPage isOpen={showInfo} onClose={() => setShowInfo(false)} />

      {/* Sidebar Backdrop */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(4px)', zIndex: 40, display: windowWidth < 768 ? 'block' : 'none' }}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      {!false && (
        <>
          <motion.aside
            initial={false}
            animate={{
              x: isSidebarOpen ? 0 : -280,
              width: isSidebarOpen ? 280 : (windowWidth >= 768 ? 0 : 280)
            }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            style={{
              backgroundColor: '#1E293B',
              display: 'flex',
              flexDirection: 'column',
              height: '100%',
              zIndex: 50,
              position: 'fixed',
              top: 0,
              bottom: 0,
              left: 0,
              overflow: 'hidden',
              ...(windowWidth >= 768 && { position: 'relative' }),
              ...(!isSidebarOpen && { pointerEvents: 'none', ...(windowWidth >= 768 && { pointerEvents: 'auto' }) })
            }}
          >
            <div style={{ width: '280px', height: '100%', display: 'flex', flexDirection: 'column' }}>
              <div style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  onClick={() => {
                    const newChat: Chat = {
                      id: Date.now().toString(),
                      title: 'New Chat',
                      messages: [],
                      updatedAt: Date.now(),
                    };
                    setChats([newChat, ...chats]);
                    setActiveChatId(newChat.id);
                    if (windowWidth < 768) setIsSidebarOpen(false);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px 16px',
                    backgroundColor: '#0F172A',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '12px',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    flex: 1,
                    fontSize: '14px',
                    fontWeight: '500'
                  }}
                >
                  <MdOutlineAdd size={24} />
                  <span>New Chat</span>
                </button>
                <button
                  onClick={() => setIsSidebarOpen(false)}
                  style={{
                    padding: '12px',
                    border: 'none',
                    backgroundColor: 'transparent',
                    color: '#FFFFFF',
                    borderRadius: '12px',
                    cursor: 'pointer',
                    fontSize: '24px'
                  }}
                >
                  <MdOutlineClose size={24} />
                </button>
              </div>

              <div style={{ flex: 1, overflowY: 'auto', paddingLeft: '8px', paddingRight: '8px', gap: '4px', display: 'flex', flexDirection: 'column' }}>
                <div style={{ paddingLeft: '16px', paddingTop: '8px', paddingBottom: '8px', fontSize: '12px', fontWeight: '600', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Recent
                </div>
                {sortedChats.map(chat => (
                  <div
                    key={chat.id}
                    onClick={() => {
                      setActiveChatId(chat.id);
                      if (windowWidth < 768) setIsSidebarOpen(false);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      paddingLeft: '16px',
                      paddingRight: '16px',
                      paddingTop: '10px',
                      paddingBottom: '10px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      backgroundColor: activeChatId === chat.id ? '#0F172A' : 'transparent',
                      color: activeChatId === chat.id ? '#FFFFFF' : '#e2e8f0',
                      fontSize: '14px'
                    }}
                  >
                    <MdChatBubbleOutline size={20} style={{ flexShrink: 0 }} />
                    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 }}>
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{chat.title}</span>
                      <span style={{ fontSize: '10px', color: '#94A3B8' }}>{formatRelativeTime(chat.updatedAt)}</span>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteModalTarget(chat.id);
                      }}
                      style={{
                        opacity: 0,
                        padding: '4px',
                        transition: 'all 0.2s',
                        backgroundColor: 'transparent',
                        border: 'none',
                        color: '#94A3B8',
                        cursor: 'pointer',
                        fontSize: '18px'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.opacity = '1'}
                      onMouseLeave={(e) => e.currentTarget.style.opacity = '0'}
                    >
                      <MdDeleteOutline size={18} />
                    </button>
                  </div>
                ))}
              </div>

              <div style={{ paddingLeft: '16px', paddingRight: '16px', paddingBottom: '16px', paddingTop: '16px', borderTop: '1px solid rgba(148, 163, 184, 0.3)', gap: '8px', display: 'flex', flexDirection: 'column' }}>
                <button
                  onClick={() => setDeleteModalTarget('all')}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    paddingLeft: '16px',
                    paddingRight: '16px',
                    paddingTop: '8px',
                    paddingBottom: '8px',
                    borderRadius: '12px',
                    transition: 'all 0.2s',
                    width: '100%',
                    fontSize: '14px',
                    border: 'none',
                    backgroundColor: 'transparent',
                    color: '#94A3B8',
                    cursor: 'pointer'
                  }}
                >
                  <MdOutlineDeleteForever size={20} />
                  <span>Clear all chats</span>
                </button>
                <div style={{ paddingLeft: '16px', paddingTop: '8px', paddingBottom: '8px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div style={{ fontSize: '10px', color: '#94A3B8', fontWeight: '500' }}>
                    HealthReason • On-Device • Private
                  </div>
                  <div style={{ fontSize: '10px', color: 'rgba(148, 163, 184, 0.7)', fontWeight: '500' }}>
                    100% on-device, fully encrypted
                  </div>
                </div>
              </div>
            </div>
          </motion.aside>
        </>
      )}

      {/* Main Content */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative', minWidth: 0 }}>
        {/* Header */}
        <header style={{
          height: '64px',
          display: 'flex',
          alignItems: 'center',
          paddingLeft: '16px',
          paddingRight: '16px',
          position: 'relative',
          flexShrink: 0,
          backgroundColor: '#0F172A',
          borderBottom: (activeChat && activeChat.messages && activeChat.messages.length > 0) ? '1px solid rgba(148, 163, 184, 0.3)' : '1px solid transparent'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', zIndex: 10, minWidth: 0 }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              transition: 'all 0.3s',
              overflow: 'hidden',
              width: !isSidebarOpen ? '44px' : 0,
              opacity: !isSidebarOpen ? 1 : 0,
              marginRight: !isSidebarOpen ? '8px' : 0
            }}>
              <button
                onClick={() => setIsSidebarOpen(true)}
                style={{
                  padding: '8px',
                  border: 'none',
                  backgroundColor: 'transparent',
                  color: '#FFFFFF',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '24px'
                }}
              >
                <MdOutlineMenu size={24} />
              </button>
            </div>
          </div>

          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
            {activeChat && activeChat.messages && activeChat.messages.length > 0 && (
              <h2 style={{ fontSize: '14px', fontWeight: '500', color: '#94A3B8', overflow: 'hidden', paddingLeft: '128px', paddingRight: '192px', margin: 0 }}>
                {activeChat.title}
              </h2>
            )}
          </div>

          <div style={{ marginLeft: 'auto', zIndex: 10, display: 'flex', alignItems: 'center', gap: '12px', position: 'relative' }}>
            <LanguageSelector onLanguageChange={setLanguage} />

            <button
              onClick={() => setShowInfo(true)}
              style={{
                background: 'transparent',
                border: 'none',
                fontSize: '24px',
                color: '#94A3B8',
                cursor: 'pointer',
                padding: '8px',
                transition: 'transform 0.2s'
              }}
              title="About HealthReason"
              onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
              ℹ️
            </button>

            <button
              onClick={() => setShowSettings(!showSettings)}
              style={{
                background: 'transparent',
                border: 'none',
                fontSize: '24px',
                color: '#94A3B8',
                cursor: 'pointer',
                padding: '8px',
                transition: 'transform 0.2s'
              }}
              title="Settings"
              onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
              <MdSettings size={24} />
            </button>

            {/* Settings Menu */}
            <AnimatePresence>
              {showSettings && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  style={{
                    position: 'absolute',
                    top: '60px',
                    right: '0px',
                    background: '#1E293B',
                    padding: '8px',
                    borderRadius: '8px',
                    boxShadow: '0 10px 15px rgba(0, 0, 0, 0.3)',
                    minWidth: '200px',
                    zIndex: 100
                  }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    onClick={() => {
                      setShowDeleteConfirm(true);
                      setShowSettings(false);
                    }}
                    style={{
                      width: '100%',
                      background: 'transparent',
                      border: 'none',
                      color: '#EF4444',
                      cursor: 'pointer',
                      padding: '10px 12px',
                      fontSize: '14px',
                      fontWeight: '500',
                      textAlign: 'left',
                      borderRadius: '6px',
                      transition: 'all 0.2s',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <MdDeleteOutline size={16} />
                    Delete Model Cache
                  </button>
                  <div style={{ fontSize: '11px', color: '#94A3B8', padding: '6px 12px', fontWeight: '400', lineHeight: '1.4' }}>
                    Remove downloaded model and restart
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </header>

        {/* Chat Area */}
        <div style={{
          flex: 1,
          overflowY: 'auto',
          paddingLeft: '16px',
          paddingTop: '32px',
          paddingRight: '16px',
          overflowX: 'hidden',
          backgroundColor: '#0F172A',
          scrollBehavior: 'smooth',
          display: (!activeChat || !activeChat.messages || activeChat.messages.length === 0) ? 'flex' : 'block'
        }}>
          <div style={{
            maxWidth: '64rem',
            marginLeft: 'auto',
            marginRight: 'auto',
            gap: '24px',
            display: 'flex',
            flexDirection: 'column',
            width: '100%',
            paddingLeft: '16px',
            paddingRight: '24px',
            ...(!activeChat || !activeChat.messages || activeChat.messages.length === 0) ? { marginTop: 'auto', marginBottom: 'auto', paddingBottom: '24px' } : {}
          }}>
            {!activeChat || !activeChat.messages || activeChat.messages.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: '36px', paddingLeft: '16px', paddingRight: '24px' }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px', textAlign: 'center', maxWidth: '32rem' }}>
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <motion.div
                      animate={{
                        scale: [1, 1.15, 1],
                        opacity: [0.3, 0.6, 0.3],
                      }}
                      transition={{
                        duration: 4,
                        repeat: Infinity,
                        ease: "easeInOut"
                      }}
                      style={{ position: 'absolute', left: '-24px', backgroundColor: 'rgba(107, 115, 255, 0.2)', filter: 'blur(48px)', borderRadius: '9999px', width: '128px', height: '128px' }}
                    />
                    <div style={{ position: 'relative', width: '128px', height: '128px', backgroundColor: 'rgba(107, 115, 255, 0.1)', backdropFilter: 'blur(80px)', borderRadius: '9999px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }}>
                      <MdOutlineLightbulb size={96} style={{ color: '#6B73FF' }} />
                    </div>
                  </div>

                  <div style={{ gap: '24px', display: 'flex', flexDirection: 'column' }}>
                    <motion.h2
                      initial={{ opacity: 0, filter: "blur(10px)" }}
                      animate={{ opacity: 1, filter: "blur(0px)" }}
                      transition={{ delay: 0.2, duration: 0.8 }}
                      style={{ fontSize: '32px', fontWeight: 'bold', color: '#FFFFFF', letterSpacing: '-0.02em', margin: 0 }}
                    >
                      Welcome to <span style={{ color: '#6B73FF' }}>HealthReason</span>
                    </motion.h2>
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.4, duration: 0.8 }}
                      style={{ fontSize: '14px', lineHeight: 1.6, margin: 0, whiteSpace: 'pre-wrap' }}
                    >
                      {welcomeMessage.split('\n\n').map((paragraph, idx) => (
                        <div
                          key={idx}
                          style={{
                            marginBottom: idx < welcomeMessage.split('\n\n').length - 1 ? '16px' : '0',
                            color: idx === 1 ? '#FFFFFF' : '#94A3B8'
                          }}
                        >
                          {paragraph.split('\n').map((line, lineIdx) => (
                            <div key={lineIdx}>{line}</div>
                          ))}
                        </div>
                      ))}
                    </motion.div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <>
                {activeChat?.messages.map((msg, idx) => (
                  <div key={msg.id} style={{ gap: '16px', display: 'flex', marginBottom: msg.isCancelled ? '24px' : 0 }}>
                    {msg.role === 'assistant' && (
                      <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '9999px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        backgroundColor: '#1E293B'
                      }}>
                        <MdOutlineLightbulb size={28} style={{ color: '#6B73FF' }} />
                      </div>
                    )}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      {msg.role === 'assistant' && msg.content && (
                        <div style={{
                          display: 'block',
                          maxWidth: '100%',
                          padding: '12px 16px',
                          fontSize: '16px',
                          lineHeight: '1.5rem',
                          minWidth: 0,
                          boxShadow: '0 10px 15px rgba(0, 0, 0, 0.1)',
                          wordBreak: 'break-word',
                          backgroundColor: '#1E293B',
                          color: '#e2e8f0',
                          borderRadius: '0 24px 24px 24px',
                          marginRight: '32px'
                        }}>
                          <div style={{ color: '#e3e3e3', wordBreak: 'break-word', overflow: 'visible' }}>
                            <ReactMarkdown
                              remarkPlugins={[remarkGfm, remarkMath]}
                              rehypePlugins={[
                                [rehypeKatex, { strict: false, output: 'html', throwOnError: false }],
                                rehypeHighlight,
                                rehypeRaw
                              ]}
                            >
                              {msg.content}
                            </ReactMarkdown>
                          </div>
                        </div>
                      )}
                      {msg.role === 'user' && (
                        <div style={{
                          display: 'block',
                          maxWidth: '100%',
                          padding: '12px 16px',
                          fontSize: '16px',
                          lineHeight: '1.5rem',
                          minWidth: 0,
                          boxShadow: '0 10px 15px rgba(107, 115, 255, 0.3)',
                          wordBreak: 'break-word',
                          backgroundColor: '#6B73FF',
                          color: '#FFFFFF',
                          borderRadius: '24px 24px 0 24px',
                          marginLeft: '32px'
                        }}>
                          {msg.content}
                        </div>
                      )}
                    </div>
                    {msg.role === 'user' && (
                      <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '9999px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        backgroundColor: '#6B73FF'
                      }}>
                        <MdOutlineAccountCircle size={28} style={{ color: '#FFFFFF' }} />
                      </div>
                    )}
                  </div>
                ))}
                {showDocumentDownload && lastAnalysis && activeChat?.messages && activeChat.messages.length > 0 && (
                  <DocumentDownload
                    analysis={lastAnalysis}
                    title={activeChat.title}
                    onDownload={() => console.log('[HealthReason] Document downloaded')}
                  />
                )}
              </>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div style={{ padding: '16px 20px 20px 20px', background: 'linear-gradient(to top, #0F172A, rgba(15, 23, 42, 0.8), transparent)', position: 'sticky', bottom: 0 }}>
          <div style={{ maxWidth: '64rem', marginLeft: 'auto', marginRight: 'auto', position: 'relative' }}>
            {isLoading && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 5, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                style={{ position: 'absolute', bottom: '100%', left: 0, marginBottom: '16px', zIndex: 10 }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingLeft: '16px', paddingRight: '16px', paddingTop: '8px', paddingBottom: '8px', backgroundColor: 'rgba(30, 41, 59, 0.9)', backdropFilter: 'blur(8px)', borderRadius: '9999px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }}>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <motion.div
                      animate={{ opacity: [0.4, 1, 0.4] }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                      style={{ width: '8px', height: '8px', backgroundColor: '#6B73FF', borderRadius: '9999px' }}
                    />
                    <motion.div
                      animate={{ opacity: [0.4, 1, 0.4] }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut", delay: 0.2 }}
                      style={{ width: '8px', height: '8px', backgroundColor: '#6B73FF', borderRadius: '9999px' }}
                    />
                    <motion.div
                      animate={{ opacity: [0.4, 1, 0.4] }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
                      style={{ width: '8px', height: '8px', backgroundColor: '#6B73FF', borderRadius: '9999px' }}
                    />
                  </div>
                  <span style={{ fontSize: '12px', fontWeight: '500', color: '#94A3B8' }}>Thinking...</span>
                </div>
              </motion.div>
            )}

            {error && (
              <div style={{ position: 'absolute', bottom: '100%', left: 0, right: 0, marginBottom: '16px', paddingLeft: '12px', paddingRight: '12px', paddingTop: '12px', paddingBottom: '12px', backgroundColor: 'rgba(239, 68, 68, 0.3)', color: 'rgba(248, 113, 113, 0.8)', fontSize: '12px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px', zIndex: 20 }}>
                <MdOutlineClose size={16} style={{ flexShrink: 0 }} />
                <span>{error}</span>
              </div>
            )}

            {/* FileUpload moved to compact button in input area below */}

            <div style={{ display: 'flex', flexDirection: 'column', backgroundColor: '#1E293B', borderRadius: '24px', boxShadow: '0 10px 15px rgba(0, 0, 0, 0.1)', overflow: 'hidden' }}>
              <div style={{ paddingLeft: '16px', paddingTop: '12px' }}>
                <textarea
                  ref={textareaRef}
                  value={input}
                  disabled={isLoading}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  placeholder={isLoading ? "Generating response..." : "Share what's on your mind..."}
                  maxLength={4000}
                  style={{
                    width: '100%',
                    backgroundColor: 'transparent',
                    paddingTop: '12px',
                    resize: 'none',
                    outline: 'none',
                    border: 'none',
                    fontSize: '16px',
                    maxHeight: '160px',
                    overflowY: 'auto',
                    color: '#FFFFFF'
                  }}
                  rows={1}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingLeft: '16px', paddingRight: '16px', paddingBottom: '12px', paddingTop: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {onFileUpload && (
                    <label
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        cursor: 'pointer',
                        fontSize: '12px',
                        color: '#94A3B8',
                        padding: '4px 8px',
                        borderRadius: '6px',
                        transition: 'all 0.2s',
                        userSelect: 'none'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(107, 115, 255, 0.1)';
                        e.currentTarget.style.color = '#6B73FF';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                        e.currentTarget.style.color = '#94A3B8';
                      }}
                      title="Upload or drag document here"
                    >
                      <input
                        type="file"
                        accept=".txt,.pdf,.doc,.docx"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (file && onFileUpload) {
                            try {
                              const content = await file.text();
                              await onFileUpload(content, file.name);
                              e.target.value = '';
                            } catch (error) {
                              console.error('Error reading file:', error);
                            }
                          }
                        }}
                        disabled={isProcessingFile || isLoading}
                        style={{ display: 'none' }}
                      />
                      📎 Upload
                    </label>
                  )}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <AnimatePresence>
                    {input.length > 3000 && (
                      <motion.div
                        initial={{ opacity: 0, x: 5 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 5 }}
                        style={{
                          fontSize: '12px',
                          fontWeight: 'bold',
                          letterSpacing: 'tighter',
                          fontVariantNumeric: 'tabular-nums',
                          paddingLeft: '8px',
                          paddingRight: '8px',
                          paddingTop: '4px',
                          paddingBottom: '4px',
                          borderRadius: '8px',
                          backgroundColor: input.length >= 4000 ? 'rgba(239, 68, 68, 0.2)' : 'rgba(148, 163, 184, 0.1)',
                          color: input.length >= 4000 ? 'rgba(248, 113, 113, 0.8)' : '#94A3B8'
                        }}
                      >
                        {input.length.toLocaleString()}/4000
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {onVoiceInput && (
                    <button
                      onClick={onVoiceInput}
                      disabled={isLoading}
                      style={{
                        width: '40px',
                        height: '40px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: '9999px',
                        transition: 'all 0.2s',
                        flexShrink: 0,
                        border: 'none',
                        cursor: isLoading ? 'not-allowed' : 'pointer',
                        backgroundColor: isRecording ? '#EF4444' : 'transparent',
                        color: isRecording ? '#FFFFFF' : '#94A3B8',
                        opacity: isLoading ? 0.5 : 1,
                        animation: recordingIndicator ? 'pulse 1s cubic-bezier(0.4, 0, 0.6, 1) infinite' : 'none'
                      }}
                      title={isRecording ? 'Stop recording' : 'Start voice input'}
                    >
                      {isRecording ? <MdMicOff size={20} /> : <MdMic size={20} />}
                    </button>
                  )}

                  {onVoiceToggle && (
                    <button
                      onClick={onVoiceToggle}
                      disabled={isLoading}
                      style={{
                        width: '40px',
                        height: '40px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: '9999px',
                        transition: 'all 0.2s',
                        flexShrink: 0,
                        border: 'none',
                        cursor: isLoading ? 'not-allowed' : 'pointer',
                        backgroundColor: 'transparent',
                        color: voiceEnabled ? '#22C55E' : '#94A3B8',
                        opacity: isLoading ? 0.5 : 1
                      }}
                      title={voiceEnabled ? 'Voice output enabled' : 'Voice output disabled'}
                    >
                      {voiceEnabled ? <MdVolumeUp size={20} /> : <MdVolumeOff size={20} />}
                    </button>
                  )}

                  <button
                    onClick={isLoading ? () => { } : handleSend}
                    disabled={!isLoading && !input.trim()}
                    style={{
                      width: '40px',
                      height: '40px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: '9999px',
                      transition: 'all 0.2s',
                      flexShrink: 0,
                      fontWeight: '500',
                      border: 'none',
                      cursor: !isLoading && input.trim() ? 'pointer' : 'not-allowed',
                      backgroundColor: isLoading ? '#EF4444' : (input.trim() ? '#6B73FF' : 'transparent'),
                      color: '#FFFFFF',
                      boxShadow: isLoading ? '0 10px 15px rgba(239, 68, 68, 0.2)' : (input.trim() ? '0 10px 15px rgba(107, 115, 255, 0.3)' : 'none'),
                      opacity: !isLoading && !input.trim() ? 0.5 : 1
                    }}
                  >
                    {isLoading ? <MdStop size={20} /> : <MdSend size={20} />}
                  </button>
                </div>
              </div>
            </div>
            <p style={{ marginTop: '12px', fontSize: '12px', textAlign: 'center', color: 'rgba(148, 163, 184, 0.7)', lineHeight: 1.5, maxWidth: '32rem', marginLeft: 'auto', marginRight: 'auto' }}>
              HealthReason is not a substitute for professional medical care. For medical emergencies, call 911. Always consult with your healthcare provider.
              <br />
              <span style={{ fontWeight: '500', color: 'rgba(107, 115, 255, 0.9)' }}>100% on-device • Completely private • No internet required</span>
            </p>
          </div>
        </div>
      </main>

      {/* Delete Modal */}
      <AnimatePresence>
        {deleteModalTarget && (
          <div style={{ position: 'fixed', inset: 0, zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeleteModalTarget(null)}
              style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(4px)' }}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              style={{ position: 'relative', width: '100%', maxWidth: '28rem', backgroundColor: '#1E293B', borderRadius: '16px', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)', display: 'flex', flexDirection: 'column', gap: '24px' }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <h3 style={{ fontSize: '20px', fontWeight: 'bold', color: '#FFFFFF', margin: 0 }}>
                  {deleteModalTarget === 'all' ? 'Clear all chats?' : 'Delete chat?'}
                </h3>
                <p style={{ color: '#94A3B8', fontSize: '14px', margin: 0 }}>
                  {deleteModalTarget === 'all'
                    ? 'This will permanently delete your entire chat history. This action cannot be undone.'
                    : 'This will permanently delete this conversation from your history. This action cannot be undone.'}
                </p>
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  onClick={() => setDeleteModalTarget(null)}
                  style={{  flex: 1, padding: '12px 16px', borderRadius: '12px', backgroundColor: '#0F172A', border: 'none', color: '#FFFFFF', fontSize: '14px', fontWeight: '500', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    if (deleteModalTarget === 'all') {
                      setChats([]);
                      setActiveChatId(null);
                    } else if (deleteModalTarget) {
                      setChats(chats.filter(c => c.id !== deleteModalTarget));
                      if (activeChatId === deleteModalTarget) setActiveChatId(null);
                    }
                    setDeleteModalTarget(null);
                  }}
                  style={{ flex: 1, padding: '12px 16px', borderRadius: '12px', backgroundColor: '#EF4444', border: 'none', color: '#FFFFFF', fontSize: '14px', fontWeight: '500', cursor: 'pointer' }}
                >
                  {deleteModalTarget === 'all' ? 'Clear All' : 'Delete'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Cache Confirmation Modal */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <div style={{ position: 'fixed', inset: 0, zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowDeleteConfirm(false)}
              style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(4px)' }}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              style={{ position: 'relative', width: '100%', maxWidth: '28rem', backgroundColor: '#1E293B', borderRadius: '16px', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)', display: 'flex', flexDirection: 'column', gap: '24px' }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <h3 style={{ fontSize: '20px', fontWeight: 'bold', color: '#FFFFFF', margin: 0 }}>
                  Delete Model Cache?
                </h3>
                <p style={{ color: '#94A3B8', fontSize: '14px', margin: 0 }}>
                  This will delete the downloaded Gemma 4 E2B model and restart the app. It will take some time to download again.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  style={{
                    flex: 1,
                    padding: '12px 16px',
                    borderRadius: '12px',
                    backgroundColor: '#0F172A',
                    border: 'none',
                    color: '#FFFFFF',
                    fontSize: '14px',
                    fontWeight: '500',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1E293B'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0F172A'}
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteCache}
                  style={{
                    flex: 1,
                    padding: '12px 16px',
                    borderRadius: '12px',
                    backgroundColor: '#EF4444',
                    border: 'none',
                    color: '#FFFFFF',
                    fontSize: '14px',
                    fontWeight: '500',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#DC2626'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#EF4444'}
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
