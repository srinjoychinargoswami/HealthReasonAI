'use client';

import React, { useState, useEffect } from 'react';
import { LLMService } from '@/lib/gemma';
import { audioService } from '@/lib/audio';
import { useLocalStorage } from '@/localStorage/useLocalStorage';
import { FileUpload } from '@/lib/components/FileUpload';
import { FileProcessor } from '@/lib/file-processor';
import { AgentSkillExecutor } from '@/lib/agentic-skill-executor';
import { LanguageSelector } from '@/lib/components/LanguageSelector';
import { languageManager } from '@/lib/language-manager';
import { Language } from '@/lib/languages';
import { useLanguage } from '@/lib/language-context';
import { DownloadScreen } from './screens/DownloadScreen';
import { ChatScreen } from './screens/ChatScreen';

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

const GEMMA_4_URL = "https://huggingface.co/litert-community/gemma-4-E2B-it-litert-lm/resolve/main/gemma-4-E2B-it-web.litertlm";
export default function Home() {
  const { currentLanguage, setLanguage } = useLanguage();
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const [progress, setProgress] = useState(0);
  const [initStatus, setInitStatus] = useState('Initializing');
  const [error, setError] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 0);
  const [chats, setChats] = useLocalStorage<Chat[]>('gemma-chats', []);
  const [isLoading, setIsLoading] = useState(false);
  const [isReasoningEnabled] = useLocalStorage<boolean>('gemma-reasoning', true);
  const [isRecording, setIsRecording] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [recordingIndicator, setRecordingIndicator] = useState(false);
  const [isProcessingFile, setIsProcessingFile] = useState(false);
  const [lastFileContent, setLastFileContent] = useState<string>('');
  const [lastDetectedSkill, setLastDetectedSkill] = useState<string>('');
  const [pendingQuestions, setPendingQuestions] = useState<any[]>([]);
  const [awaitingAnswers, setAwaitingAnswers] = useState(false);
  const isCancelledRef = React.useRef(false);

  // Detect mobile device
  useEffect(() => {
    const checkMobile = () => {
      const UA = navigator.userAgent || navigator.vendor || (window as any).opera;
      return /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(UA.toLowerCase());
    };
    if (checkMobile()) {
      setIsMobile(true);
      setInitStatus('Compatibility Error');
      setError('Gemma 4 E2B on web is not fully compatible with mobile devices. For the best experience and to access on-device processing, please visit this page from a computer.');
    }
  }, []);

  // Setup
  useEffect(() => {
    setMounted(true);
    setChats(prev => prev.filter(c => c.messages && c.messages.length > 0));

    if (typeof window !== 'undefined' && 'caches' in window) {
      caches.open('gemma-model-cache').then((cache) => {
        cache.keys().then((requests) => {
          requests.forEach((request) => {
            const url = request.url;
            if (url.includes('.task')) {
              cache.delete(request);
            }
          });
        });
      });
    }

    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Initialize model
  useEffect(() => {
    if (!mounted) return;
    const initModel = async () => {
      if (isMobile) return;
      setProgress(0);
      setInitStatus('Initializing');
      setError(null);
      try {
        // Initialize Gemma 4
        await LLMService.getInstance(GEMMA_4_URL, (p, status) => {
          setProgress(p);
          setInitStatus(status);
        });

        console.log('[HealthReason] Healthcare reasoning engine initialized - Powered by Gemma 4 E2B');
        setIsModelLoaded(true);
      } catch (err: any) {
        console.error("Initialization error:", err);
        let message = "Failed to initialize model.";
        if (err.message === "Failed to fetch") {
          message = "Failed to download model. Please check your connection.";
        } else {
          message = err.message || message;
        }
        setError(message);
      }
    };
    initModel();
  }, [mounted]);

  const handleVoiceInput = async () => {
    if (isRecording) {
      // Stop recording and send to Gemma 4
      try {
        setIsRecording(false);
        setRecordingIndicator(false);
        setIsLoading(true);

        const audioBlob = await audioService.stopRecording();

        console.log('[Voice] Audio recorded, sending to Gemma 4 E2B...');

        // Process audio through Gemma 4 E2B
        const response = await LLMService.generateResponseFromAudio(audioBlob, voiceEnabled);

        console.log('[Voice Debug] Response received:', response);
        console.log('[Voice Debug] Response type:', typeof response);
        console.log('[Voice Debug] Response length:', response?.length);

        // Add user message indicating voice input
        setChats((prev) => {
          const activeChatId = prev[0]?.id;
          if (!activeChatId) return prev;

          return prev.map((chat) => {
            if (chat.id === activeChatId) {
              return {
                ...chat,
                messages: [
                  ...(chat.messages || []),
                  {
                    id: Date.now().toString(),
                    role: 'user' as const,
                    content: '🎙️ Voice message',
                    timestamp: Date.now(),
                  },
                ],
              };
            }
            return chat;
          });
        });

        // Add Gemma 4's response
        setChats((prev) => {
          const activeChatId = prev[0]?.id;
          if (!activeChatId) return prev;

          return prev.map((chat) => {
            if (chat.id === activeChatId) {
              return {
                ...chat,
                messages: [
                  ...(chat.messages || []),
                  {
                    id: (Date.now() + 1).toString(),
                    role: 'assistant' as const,
                    content: response,
                    timestamp: Date.now(),
                  },
                ],
              };
            }
            return chat;
          });
        });
      } catch (err) {
        console.error('[Voice] Processing failed:', err);
        const errorMsg = err instanceof Error ? err.message : 'Voice processing failed';

        setChats((prev) => {
          const activeChatId = prev[0]?.id;
          if (!activeChatId) return prev;

          return prev.map((chat) => {
            if (chat.id === activeChatId) {
              return {
                ...chat,
                messages: [
                  ...(chat.messages || []),
                  {
                    id: (Date.now() + 1).toString(),
                    role: 'assistant' as const,
                    content: `Error: ${errorMsg}`,
                    timestamp: Date.now(),
                  },
                ],
              };
            }
            return chat;
          });
        });
      } finally {
        setIsLoading(false);
      }
    } else {
      // Start recording
      try {
        await audioService.startRecording();
        setIsRecording(true);
        setRecordingIndicator(true);
      } catch (err) {
        console.error('[Voice] Failed to start recording:', err);
        const errorMsg = err instanceof Error ? err.message : 'Failed to start recording';
        alert(`Microphone Error: ${errorMsg}`);
      }
    }
  };

  const handleVoiceToggle = () => {
    setVoiceEnabled(!voiceEnabled);
    console.log(`[Voice] Output ${!voiceEnabled ? 'enabled' : 'disabled'}`);
  };

  const handleFileUpload = async (fileContent: string, fileName: string) => {
    try {
      setIsProcessingFile(true);
      console.log('[HealthReason] File upload handler called');

      // Store file content for later refinement
      setLastFileContent(fileContent);

      // Get or create active chat
      let activeChatId: string | null = null;
      let currentChats = [...chats];

      const firstChat = currentChats[0];
      if (firstChat) {
        activeChatId = firstChat.id;
      } else {
        const newChat: Chat = {
          id: Date.now().toString(),
          title: '...',
          messages: [],
          updatedAt: Date.now(),
        };
        activeChatId = newChat.id;
        currentChats = [newChat, ...currentChats];
        setChats(currentChats);
      }

      // Add user message
      setChats((prev) => {
        return prev.map((c) => {
          if (c.id === activeChatId) {
            return {
              ...c,
              messages: [
                ...(c.messages || []),
                {
                  id: Date.now().toString(),
                  role: 'user' as const,
                  content: `📎 Uploaded: ${fileName}`,
                  timestamp: Date.now(),
                },
              ],
              updatedAt: Date.now(),
            };
          }
          return c;
        });
      });

      // Process file
      const result = await FileProcessor.processFile(fileContent, fileName);

      // Format and display result
      const formattedResult = FileProcessor.formatResult(result);

      // Store detected skill for refinement
      setLastDetectedSkill(result.detectedSkill);

      // Add assistant response
      setChats((prev) => {
        return prev.map((c) => {
          if (c.id === activeChatId) {
            return {
              ...c,
              messages: [
                ...(c.messages || []),
                {
                  id: (Date.now() + 1).toString(),
                  role: 'assistant' as const,
                  content: formattedResult,
                  timestamp: Date.now(),
                },
              ],
              updatedAt: Date.now(),
            };
          }
          return c;
        });
      });

      // Add follow-up prompt after showing initial analysis
      setTimeout(() => {
        setChats(prev => {
          return prev.map(c => {
            if (c.id === activeChatId) {
              return {
                ...c,
                messages: [
                  ...(c.messages || []),
                  {
                    id: (Date.now() + 2).toString(),
                    role: 'assistant' as const,
                    content: `❓ To give you better reasoning, I have a few clarifying questions:

1. What part of this document is most confusing or concerning to you?
2. Do you see any values or results marked as "abnormal" or "high/low"?
3. Do you have any specific concerns about the results or recommendations?

You can answer one or all of them. The more context you share, the more personalized my reasoning will be.`,
                    timestamp: Date.now(),
                  },
                ],
                updatedAt: Date.now(),
              };
            }
            return c;
          });
        });

        setAwaitingAnswers(true);
      }, 500);

      console.log('[HealthReason] File processing complete');
    } catch (error) {
      console.error('[HealthReason] File upload error:', error);
      setChats((prev) => {
        const activeChatId = prev[0]?.id;
        if (!activeChatId) return prev;

        return prev.map((c) => {
          if (c.id === activeChatId) {
            return {
              ...c,
              messages: [
                ...(c.messages || []),
                {
                  id: (Date.now() + 1).toString(),
                  role: 'assistant' as const,
                  content: '❌ Error processing file. Please try again or manually paste the content.',
                  timestamp: Date.now(),
                },
              ],
            };
          }
          return c;
        });
      });
    } finally {
      setIsProcessingFile(false);
    }
  };

  const handleSendMessage = async (userInput: string) => {
    if (!userInput.trim() || isLoading) return;

    console.log('[HealthReason] User sent message:', userInput.substring(0, 50));

    // Get or create active chat
    let activeChatId: string | null = null;
    let currentChats = [...chats];

    const firstChat = currentChats[0];
    if (firstChat) {
      activeChatId = firstChat.id;
    } else {
      const newChat: Chat = {
        id: Date.now().toString(),
        title: '...',
        messages: [],
        updatedAt: Date.now(),
      };
      activeChatId = newChat.id;
      currentChats = [newChat, ...currentChats];
      setChats(currentChats);
    }

    // Add user message to chat
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: userInput,
      timestamp: Date.now(),
    };

    setChats(prev => {
      return prev.map(c => {
        if (c.id === activeChatId) {
          return {
            ...c,
            messages: [...(c.messages || []), userMessage],
            updatedAt: Date.now(),
            title: (c.messages || []).length === 0 ? '...' : c.title
          };
        }
        return c;
      });
    });

    setIsLoading(true);
    const assistantMessageId = (Date.now() + 1).toString();

    try {
      let assistantResponse: string;

      // CASE 1: User uploaded document and is asking follow-up question
      if (lastFileContent && lastDetectedSkill) {
        console.log('[HealthReason] Case 1: Follow-up question about document');

        const prompt = `DOCUMENT CONTENT:
${lastFileContent}

USER FOLLOW-UP QUESTION:
${userInput}

Provide clear, helpful healthcare reasoning based on the document and user's question.`;

        assistantResponse = await LLMService.generateDirectResponse(prompt, GEMMA_4_URL);
      }
      // CASE 2: Direct question (no document uploaded)
      else {
        console.log('[HealthReason] Case 2: Direct healthcare question');

        const prompt = `HEALTHCARE QUESTION:
${userInput}

Provide clear, helpful healthcare reasoning for this question.`;

        assistantResponse = await LLMService.generateDirectResponse(prompt, GEMMA_4_URL);
      }

      // Format response
      const formattedResponse = `🎯 Healthcare Reasoning

${assistantResponse}

📝 Do you have any other questions or concerns?

⚖️ Disclaimer: This is healthcare reasoning only, not medical advice. Always consult your healthcare provider before making decisions.`;

      // Add response to chat
      setChats(prev => {
        return prev.map(c => {
          if (c.id === activeChatId) {
            return {
              ...c,
              messages: [
                ...(c.messages || []),
                {
                  id: assistantMessageId,
                  role: 'assistant',
                  content: formattedResponse,
                  timestamp: Date.now(),
                }
              ],
              updatedAt: Date.now(),
            };
          }
          return c;
        });
      });

      // Generate title if first message
      if ((chats[0]?.messages || []).length === 1) {
        try {
          const titlePrompt = `Capture this user's intent in a SINGLE brief title (max 5 words). Respond ONLY with the title text.

User: ${userInput}`;
          const generatedTitle = await LLMService.generateDirectResponse(titlePrompt, GEMMA_4_URL);
          let cleanTitle = generatedTitle.trim();
          if (cleanTitle.length > 50) {
            cleanTitle = userInput.substring(0, 40);
          }
          setChats(prev => prev.map(c =>
            c.id === activeChatId ? { ...c, title: cleanTitle || userInput.substring(0, 40) } : c
          ));
        } catch (err) {
          console.error("Failed to generate title:", err);
        }
      }

      // Reset for next question
      setAwaitingAnswers(false);

    } catch (error) {
      console.error('[HealthReason] Error generating response:', error);
      setChats(prev => {
        return prev.map(c => {
          if (c.id === activeChatId) {
            return {
              ...c,
              messages: [
                ...(c.messages || []),
                {
                  id: assistantMessageId,
                  role: 'assistant',
                  content: 'Unable to generate response. Please try again.',
                  timestamp: Date.now(),
                }
              ]
            };
          }
          return c;
        });
      });
    } finally {
      setIsLoading(false);
    }
  };


  if (!mounted) {
    return (
      <div style={{ display: 'flex', height: '100vh', width: '100%', alignItems: 'center', justifyContent: 'center', backgroundColor: '#09090b' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
          <div style={{ height: '32px', width: '32px', animation: 'spin 1s linear infinite', color: '#9ca3af' }} />
          <p style={{ fontSize: '14px', color: '#6b7280' }}>Loading...</p>
        </div>
      </div>
    );
  }

  if (!isModelLoaded) {
    return (
      <DownloadScreen
        progress={progress}
        initStatus={initStatus}
        error={error}
        isMobile={isMobile}
      />
    );
  }

  return (
    <ChatScreen
      chats={chats}
      setChats={setChats}
      onSendMessage={handleSendMessage}
      onFileUpload={handleFileUpload}
      isLoading={isLoading}
      isProcessingFile={isProcessingFile}
      error={error}
      windowWidth={windowWidth}
      isRecording={isRecording}
      voiceEnabled={voiceEnabled}
      recordingIndicator={recordingIndicator}
      onVoiceInput={handleVoiceInput}
      onVoiceToggle={handleVoiceToggle}
    />
  );
}
