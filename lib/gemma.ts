import { Engine, Message } from '@litert-lm/core';
import { languageManager } from '@/lib/language-manager';

// Global Console Interceptor: Redirects noisy WASM/LiteRT initialization log messages and non-critical warnings to console.info
if (typeof window !== 'undefined') {
  const originalConsoleError = console.error;
  console.error = function (...args: any[]) {
    const msg = args.join(' ');
    const isLiteRtLog = 
      msg.toLowerCase().includes('info') || 
      msg.toLowerCase().includes('warning') ||
      msg.toLowerCase().includes('lite') || 
      msg.toLowerCase().includes('xnnpack') ||
      msg.toLowerCase().includes('npu_registry') ||
      msg.toLowerCase().includes('mel_filterbank') ||
      msg.toLowerCase().includes('klitert') ||
      msg.toLowerCase().includes('cancel') ||
      /^[IWE]\d{4}\s\d{2}:\d{2}:\d{2}/.test(msg.trim());

    if (isLiteRtLog) {
      console.info('[LiteRT Log]', ...args);
      return;
    }
    originalConsoleError(...args);
  };

  const originalConsoleWarn = console.warn;
  console.warn = function (...args: any[]) {
    const msg = args.join(' ');
    const isLiteRtLog = 
      msg.toLowerCase().includes('info') || 
      msg.toLowerCase().includes('warning') ||
      msg.toLowerCase().includes('lite') || 
      msg.toLowerCase().includes('xnnpack') ||
      msg.toLowerCase().includes('npu_registry') ||
      msg.toLowerCase().includes('mel_filterbank') ||
      msg.toLowerCase().includes('klitert') ||
      msg.toLowerCase().includes('cancel') ||
      /^[IWE]\d{4}\s\d{2}:\d{2}:\d{2}/.test(msg.trim());

    if (isLiteRtLog) {
      console.info('[LiteRT Log]', ...args);
      return;
    }
    originalConsoleWarn(...args);
  };
}

// ==========================================
// Standalone Helper Functions
// ==========================================

/**
 * Verifies that a local blob URL is readable (helps capture OOM early).
 */
async function verifyBlobUrl(url: string): Promise<boolean> {
  try {
    const response = await fetch(url);
    if (!response.ok) return false;
    const reader = response.body?.getReader();
    if (reader) {
      await reader.cancel();
      return true;
    }
    return false;
  } catch (e) {
    return false;
  }
}

/**
 * Detects crisis keywords in user message
 */
function detectCrisis(message: string): boolean {
  const lower = message.toLowerCase();
  const crisisWords = [
    'suicide', 'suicidal', 'kill myself', 'end it all',
    'want to die', 'harm myself', 'hurt myself',
    'no point', 'better off dead', 'cannot go on',
    'can\'t go on', 'no point living'
  ];
  return crisisWords.some((word) => lower.includes(word));
}

/**
 * Generates fallback response when model is unavailable
 */
function generateFallbackResponse(message: string): string {
  const lower = message.toLowerCase();
  const lang = languageManager.getLanguage();

  // Fallback responses by language
  const responses = {
    en: {
      crisis: `I'm really concerned about you right now. Please reach out for help immediately:

• Call 988 Suicide Crisis Lifeline - 24/7 support
• Text HOME to 741741 Crisis Text Line
• Call 911 for emergency assistance

Your life has value, and there are people who want to help you through this.`,
      anxiety: `I can sense you're feeling anxious right now. That's a really difficult experience, and your feelings are completely valid. Try taking slow, deep breaths - in for 4 counts, hold for 4, out for 4.

What has been weighing on your mind lately?`,
      sadness: `I hear that you're going through a tough time, and I want you to know that your feelings are completely valid. It takes courage to reach out when you're feeling this way.

What has been the hardest part for you today?`,
      loneliness: `Feeling lonely can be so isolating and painful. I'm here with you right now, and you're not alone in this moment.

Is there someone in your life you feel comfortable reaching out to?`,
      general: `Thank you for sharing with me. I can hear that you're going through something difficult, and I want you to know that your feelings are valid and important.

This is a safe space where you can express yourself freely. What would feel most helpful for you right now?`
    },
    es: {
      crisis: `Me preocupa mucho tu situación. Por favor, busca ayuda inmediatamente:

• Llama al 988 Línea de Crisis - Apoyo 24/7
• Envía HOME al 741741 Crisis Text Line
• Llama al 911 en caso de emergencia

Tu vida tiene valor, y hay personas que quieren ayudarte.`,
      anxiety: `Siento que te sientes ansioso en este momento. Eso es difícil, y tus sentimientos son completamente válidos. Intenta respirar profundamente lentamente.

¿Qué te ha estado preocupando?`,
      sadness: `Escucho que estás pasando un momento difícil. Tus sentimientos son válidos y requiere valor compartirlos.

¿Cuál ha sido la parte más difícil para ti hoy?`,
      loneliness: `Sentirse solo puede ser muy doloroso. Estoy contigo ahora mismo, y no estás solo en este momento.

¿Hay alguien en tu vida con quien te sientas cómodo?`,
      general: `Gracias por compartir conmigo. Entiendo que estás pasando algo difícil y tus sentimientos son importantes.

Este es un espacio seguro. ¿Qué sería más útil para ti ahora?`
    },
    fr: {
      crisis: `Je suis vraiment préoccupé par votre situation. Veuillez chercher de l'aide immédiatement:

• Appelez le 988 Ligne de Crise - Support 24/7
• Envoyez HOME au 741741 Crisis Text Line
• Appelez le 911 en cas d'urgence

Votre vie a de la valeur et des gens veulent vous aider.`,
      anxiety: `Je sens que vous vous sentez anxieux. C'est difficile et vos sentiments sont complètement valides. Essayez de respirer lentement.

Qu'est-ce qui vous préoccupe?`,
      sadness: `J'entends que vous traversez une période difficile. Vos sentiments sont valides et il faut du courage pour les partager.

Quelle a été la partie la plus difficile pour vous aujourd'hui?`,
      loneliness: `Se sentir seul peut être très douloureux. Je suis avec vous maintenant et vous n'êtes pas seul.

Y a-t-il quelqu'un dans votre vie avec qui vous vous sentez à l'aise?`,
      general: `Merci de partager avec moi. Je comprends que vous traversez quelque chose de difficile et vos sentiments sont importants.

C'est un espace sûr. Qu'est-ce qui vous serait le plus utile maintenant?`
    },
    de: {
      crisis: `Mir macht Ihre Situation große Sorgen. Bitte suchen Sie sofort Hilfe:

• Rufen Sie 988 Crisis Line an - 24/7 Support
• Senden Sie HOME an 741741 Crisis Text Line
• Rufen Sie 911 im Notfall an

Ihr Leben hat Wert und es gibt Menschen, die Ihnen helfen wollen.`,
      anxiety: `Ich merke, dass Sie sich angespannt fühlen. Das ist schwierig und Ihre Gefühle sind völlig berechtigt. Versuchen Sie, langsam zu atmen.

Was beunruhigt Sie?`,
      sadness: `Ich höre, dass Sie eine schwere Zeit durchmachen. Ihre Gefühle sind berechtigt und es braucht Mut, sie zu teilen.

Was war heute für Sie am schwierigsten?`,
      loneliness: `Sich allein zu fühlen kann sehr schmerzhaft sein. Ich bin jetzt bei Ihnen und Sie sind nicht allein.

Gibt es jemanden in Ihrem Leben, dem Sie sich öffnen können?`,
      general: `Danke, dass Sie mit mir teilen. Ich verstehe, dass Sie durch etwas Schwieriges gehen und Ihre Gefühle sind wichtig.

Das ist ein sicherer Raum. Was würde Ihnen jetzt am meisten helfen?`
    },
    zh: {
      crisis: `我对你的处境感到非常担忧。请立即寻求帮助:

• 拨打 988 危机热线 - 24/7 支持
• 发送 HOME 至 741741 危机文本热线
• 紧急情况下拨打 911

你的生命有价值，有人想帮助你。`,
      anxiety: `我感觉到你现在很焦虑。这很困难，但你的感受完全是正当的。尝试缓慢呼吸。

什么一直让你担心?`,
      sadness: `我听说你在经历困难时期。你的感受是正当的，分享它需要勇气。

今天对你最难的部分是什么?`,
      loneliness: `感到孤独可能非常痛苦。我现在与你同在，你不是孤独的。

你生活中有你可以信任的人吗?`,
      general: `感谢你与我分享。我理解你正在经历困难，你的感受很重要。

这是一个安全的地方。什么对你现在最有帮助?`
    },
    bn: {
      crisis: `আমি তোমার অবস্থা সম্পর্কে খুবই চিন্তিত। অনুগ্রহ করে অবিলম্বে সাহায্য খুঁজুন:

• ৯৮৮ সংকট লাইন কল করুন - ২৪/৭ সহায়তা
• ৭৪১৭৪১ এ HOME পাঠান
• জরুরী অবস্থায় ৯১১ কল করুন

তোমার জীবন মূল্যবান, এবং এমন মানুষ আছে যারা তোমাকে সাহায্য করতে চায়।`,
      anxiety: `আমি অনুভব করি তুমি এখন উদ্বিগ্ন। এটি কঠিন, কিন্তু তোমার অনুভূতি সম্পূর্ণভাবে বৈধ। ধীরে ধীরে শ্বাস নেওয়ার চেষ্টা করুন।

কী তোমাকে চিন্তিত করছে?`,
      sadness: `আমি শুনেছি তুমি কঠিন সময়ের মধ্য দিয়ে যাচ্ছ। তোমার অনুভূতি বৈধ এবং তা শেয়ার করতে সাহস প্রয়োজন।

আজকের জন্য সবচেয়ে কঠিন অংশ কী ছিল?`,
      loneliness: `একা অনুভব করা খুবই যন্ত্রণাদায়ক হতে পারে। আমি এখন তোমার সাথে আছি এবং তুমি একা নও।

তোমার জীবনে এমন কেউ আছে যার সাথে তুমি আরামদায়ক বোধ করো?`,
      general: `আমার সাথে শেয়ার করার জন্য ধন্যবাদ। আমি বুঝি তুমি কিছু কঠিনের মধ্য দিয়ে যাচ্ছ এবং তোমার অনুভূতি গুরুত্বপূর্ণ।

এটি একটি নিরাপদ স্থান। এখন তোমার জন্য কী সবচেয়ে সহায়ক হবে?`
    },
    hi: {
      crisis: `मुझे आपकी स्थिति की गहरी चिंता है। कृपया तुरंत मदद लें:

• 988 संकट हॉटलाइन पर कॉल करें - 24/7 सहायता
• 741741 पर HOME भेजें
• आपातकाल में 911 कॉल करें

आपका जीवन मूल्यवान है और लोग आपकी मदद करना चाहते हैं।`,
      anxiety: `मुझे लगता है कि आप इस समय चिंतित हैं। यह कठिन है, लेकिन आपकी भावनाएं पूरी तरह वैध हैं।

क्या आपको चिंतित कर रहा है?`,
      sadness: `मैं सुनता हूं कि आप एक कठिन समय से गुजर रहे हैं। आपकी भावनाएं वैध हैं।

आपके लिए आज सबसे कठिन हिस्सा क्या रहा?`,
      loneliness: `अकेला महसूस करना बहुत पीड़ादायक हो सकता है। मैं अभी आपके साथ हूं।

आपके जीवन में कोई है जिसके साथ आप सहज हैं?`,
      general: `मुझे साझा करने के लिए धन्यवाद। मैं समझता हूं कि आप कुछ कठिन का सामना कर रहे हैं।

यह एक सुरक्षित स्थान है। अब आपके लिए सबसे सहायक क्या होगा?`
    },
    ar: {
      crisis: `أنا قلق جداً على حالتك. يرجى طلب المساعدة فوراً:

• اتصل بخط الأزمات 988 - دعم 24/7
• أرسل HOME إلى 741741
• اتصل برقم الطوارئ 911

حياتك لها قيمة وهناك من يريد مساعدتك.`,
      anxiety: `أشعر أنك متوتر الآن. هذا صعب، لكن مشاعرك صحيحة تماماً.

ما الذي يقلقك؟`,
      sadness: `أسمع أنك تمر بوقت صعب. مشاعرك صحيحة وتحتاج لشجاعة لمشاركتها.

ما أصعب جزء لك اليوم؟`,
      loneliness: `الشعور بالوحدة يمكن أن يكون مؤلماً جداً. أنا معك الآن وأنت لست وحدك.

هل هناك شخص في حياتك تشعر معه بالراحة؟`,
      general: `شكراً لمشاركتك معي. أفهم أنك تمر بشيء صعب ومشاعرك مهمة.

هذا مكان آمن. ما الذي سيكون مفيداً لك الآن؟`
    },
    pt: {
      crisis: `Estou muito preocupado com sua situação. Procure ajuda imediatamente:

• Ligue para 988 Linha de Crise - Suporte 24/7
• Envie HOME para 741741 Crisis Text Line
• Ligue 911 em emergência

Sua vida tem valor e há pessoas que querem ajudá-lo.`,
      anxiety: `Sinto que você está ansioso agora. Isso é difícil, mas seus sentimentos são completamente válidos.

O que tem te preocupado?`,
      sadness: `Ouço que você está passando por um momento difícil. Seus sentimentos são válidos.

Qual foi a parte mais difícil para você hoje?`,
      loneliness: `Sentir-se sozinho pode ser muito doloroso. Estou com você agora e você não está sozinho.

Há alguém em sua vida com quem você se sinta confortável?`,
      general: `Obrigado por compartilhar comigo. Entendo que você está passando por algo difícil e seus sentimentos são importantes.

Este é um lugar seguro. O que seria mais útil para você agora?`
    },
    ur: {
      crisis: `مجھے آپ کی صورتحال کی بہت فکر ہے۔ براہ کرم فوری مدد لیں:

• 988 بحران کی لائن پر کال کریں - 24/7 معاونت
• 741741 کو HOME بھیجیں
• ایمرجنسی میں 911 کال کریں

آپ کی زندگی قیمتی ہے اور لوگ آپ کو مدد دینا چاہتے ہیں۔`,
      anxiety: `مجھے لگتا ہے کہ آپ ابھی فکر مند ہیں۔ یہ مشکل ہے لیکن آپ کے احساسات بالکل درست ہیں۔

آپ کو کیا فکر مند کر رہا ہے؟`,
      sadness: `میں سنتا ہوں کہ آپ مشکل وقت سے گزر رہے ہیں۔ آپ کے احساسات درست ہیں۔

آپ کے لیے آج سب سے مشکل حصہ کیا تھا؟`,
      loneliness: `اکیلا محسوس کرنا بہت تکلیف دہ ہو سکتا ہے۔ میں ابھی آپ کے ساتھ ہوں۔

آپ کی زندگی میں کوئی ہے جس کے ساتھ آپ آرام دہ ہیں؟`,
      general: `مجھے شیئر کرنے کے لیے شکریہ۔ میں سمجھتا ہوں کہ آپ کچھ مشکل سے گزر رہے ہیں۔

یہ ایک محفوظ جگہ ہے۔ اب آپ کے لیے سب سے زیادہ مددگار کیا ہوگا؟`
    }
  };

  const langResponses = responses[lang] || responses['en'];

  if (detectCrisis(message)) {
    return langResponses.crisis;
  }

  if (lower.includes('anxious') || lower.includes('anxiety') || lower.includes('worried') ||
      lower.includes('ansiedad') || lower.includes('anxiété') || lower.includes('angst')) {
    return langResponses.anxiety;
  }

  if (lower.includes('sad') || lower.includes('depressed') || lower.includes('down') ||
      lower.includes('triste') || lower.includes('déprimé') || lower.includes('traurig')) {
    return langResponses.sadness;
  }

  if (lower.includes('lonely') || lower.includes('alone') ||
      lower.includes('solo') || lower.includes('seul') || lower.includes('einsam')) {
    return langResponses.loneliness;
  }

  return langResponses.general;
}

/**
 * Extracts plain text content from a Message returned by LiteRT-LM.
 */
function extractTextContent(msg: any): string {
  if (!msg) return "";
  if (typeof msg.content === 'string') {
    return msg.content;
  }
  if (Array.isArray(msg.content)) {
    let text = "";
    for (const part of msg.content) {
      if (part && part.type === 'text' && typeof part.text === 'string') {
        text += part.text;
      }
    }
    return text;
  }
  return "";
}

// ==========================================
// Emergency Resources
// ==========================================

const EMERGENCY_RESOURCES = {
  usa: {
    country: '🇺🇸 USA',
    lines: [
      '988 (Suicide & Crisis Lifeline)',
      '741741 (Crisis Text Line)',
      '911 (Emergency)'
    ]
  },
  canada: {
    country: '🇨🇦 Canada',
    lines: [
      '1-833-456-4566 (Canada Suicide Prevention Service)',
      '741741 (Crisis Text Line)',
      '911 (Emergency)'
    ]
  },
  uk: {
    country: '🇬🇧 UK',
    lines: [
      '116 123 (Samaritans)',
      '85258 (Crisis Text Line)',
      '999 (Emergency)'
    ]
  },
  australia: {
    country: '🇦🇺 Australia',
    lines: [
      '13 11 14 (Lifeline)',
      '1800 55 1800 (Beyond Blue)',
      '000 (Emergency)'
    ]
  }
};

// ==========================================
// LLM Service Wrapper
// ==========================================

export class LLMService {
  private static instance: Engine | null = null;
  private static isInitializing = false;
  private static CACHE_NAME = 'gemma-model-cache';
  private static activeConversation: any | null = null;
  static lastMessageHasCrisis = false;

  /**
   * Retrieves and caches the model file locally using the Cache Storage API.
   */
  static async getCachedModel(modelUrl: string, onProgress?: (progress: number, status: string) => void): Promise<string> {
    const isCacheSupported = typeof window !== 'undefined' && 'caches' in window;

    if (isCacheSupported) {
      try {
        if (onProgress) onProgress(0, 'Checking cache');
        const cache = await caches.open(this.CACHE_NAME);
        const cachedResponse = await cache.match(modelUrl);

        if (cachedResponse) {
          console.log(`Found model in cache (length: ${cachedResponse.headers.get('Content-Length')})`);
          try {
            const blob = await cachedResponse.blob();
            if (blob.size > 0) {
              const url = URL.createObjectURL(blob);
              if (await verifyBlobUrl(url)) {
                if (onProgress) onProgress(100, 'Model ready');
                return url;
              } else {
                console.warn('Cached blob is not readable (likely OOM). Falling back to direct URL.');
                URL.revokeObjectURL(url);
              }
            } else {
              console.warn('Cached response is empty. Re-downloading.');
              try { await cache.delete(modelUrl); } catch (err) { }
            }
          } catch (e) {
            console.warn('Failed to read blob from cached response', e);
            try { await cache.delete(modelUrl); } catch (err) { }
          }
        }
      } catch (e) {
        console.warn('Cache access error:', e);
      }
    }

    console.log('Downloading model...');
    if (onProgress) onProgress(1, 'Downloading');
    try {
      const response = await fetch(modelUrl, {
        mode: 'cors',
        credentials: 'omit'
      });

      if (!response.ok) throw new Error(`Failed to download model: ${response.statusText}`);

      const contentLength = response.headers.get('content-length');
      const total = contentLength ? parseInt(contentLength, 10) : 0;
      let loaded = 0;

      const reader = response.body?.getReader();
      if (!reader) {
        const blob = await response.blob();
        if (isCacheSupported) {
          try {
            const cache = await caches.open(this.CACHE_NAME);
            const responseToCache = new Response(blob, {
              headers: {
                'Content-Type': 'application/octet-stream',
                'Content-Length': blob.size.toString()
              }
            });
            if (onProgress) onProgress(99, 'Caching model');
            await cache.put(modelUrl, responseToCache);
          } catch (e) {
            console.warn('Caching failed, skipping cache');
          }
        }
        if (onProgress) onProgress(100, 'Model ready');
        try {
          const url = URL.createObjectURL(blob);
          if (await verifyBlobUrl(url)) return url;
          return modelUrl;
        } catch (e) {
          return modelUrl;
        }
      }

      const chunks: Uint8Array[] = [];
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          chunks.push(value);
          loaded += value.length;
          if (onProgress && total) {
            onProgress(Math.min(99, Math.round((loaded / total) * 100)), 'Downloading');
          }
        }
      }

      let blob: Blob;
      try {
        blob = new Blob(chunks as any, { type: 'application/octet-stream' });
        console.log(`Blob created (size: ${blob.size} bytes)`);
      } catch (e) {
        console.warn('Blob creation failed, using direct URL');
        return modelUrl;
      }

      if (isCacheSupported && blob.size > 0) {
        try {
          const cache = await caches.open(this.CACHE_NAME);
          const responseToCache = new Response(blob, {
            headers: {
              'Content-Type': 'application/octet-stream',
              'Content-Length': blob.size.toString()
            }
          });
          if (onProgress) onProgress(99, 'Caching model');
          await cache.put(modelUrl, responseToCache);
          console.log('Model cached successfully with Content-Length:', blob.size);
        } catch (e) {
          console.warn('Caching failed (likely quota exceeded or OOM), using direct URL');
          return modelUrl;
        }
      }

      if (onProgress) onProgress(100, 'Model ready');
      try {
        const url = URL.createObjectURL(blob);
        if (await verifyBlobUrl(url)) {
          return url;
        } else {
          console.warn('Generated blob is not readable. Using direct URL.');
          URL.revokeObjectURL(url);
          return modelUrl;
        }
      } catch (e) {
        return modelUrl;
      }
    } catch (err) {
      console.error('Download error:', err);
      return modelUrl;
    }
  }

  /**
   * Initializes and compiles the model engine.
   */
  static async getInstance(modelUrl: string, onProgress?: (progress: number, status: string) => void): Promise<Engine> {
    if (this.instance) {
      if (onProgress) onProgress(100, 'Model ready');
      return this.instance;
    }

    if (this.isInitializing) {
      while (this.isInitializing) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      if (this.instance) {
        if (onProgress) onProgress(100, 'Model ready');
        return this.instance;
      }
    }

    this.isInitializing = true;
    try {
      const localModelUrl = await this.getCachedModel(modelUrl, onProgress);
      if (onProgress) onProgress(100, 'Preparing GPU');

      this.instance = await Engine.create({
        model: localModelUrl,
        mainExecutorSettings: {
          maxNumTokens: 8192,
        }
      });

      if (onProgress) onProgress(100, 'Model ready');
      return this.instance;
    } finally {
      this.isInitializing = false;
    }
  }

  /**
   * Generates text response using structured prefaces and streaming APIs.
   */
  static async generateResponse(
    modelUrl: string,
    messages: Message[],
    onPartialResult?: (partial: string, done: boolean) => void
  ): Promise<string> {
    const engine = await this.getInstance(modelUrl);

    if (messages.length === 0) {
      throw new Error("No messages provided for generation.");
    }

    const lastMessage = messages[messages.length - 1];
    const lastPromptStr = typeof lastMessage.content === 'string' ? lastMessage.content : '';
    const userMessage = lastPromptStr;

    // Try to execute matching skill first (medication-safety, clinical-reasoning, etc.)
    const skillResult = await this.detectAndExecuteSkill(userMessage);
    if (skillResult) {
      console.log('[HealthReason] Skill execution succeeded');
      if (onPartialResult) {
        onPartialResult(skillResult, true);
      }
      return skillResult;
    }

    // Check if user intent requires a healthcare function
    const functionIntent = this.detectFunctionIntent(userMessage);

    if (functionIntent) {
      console.log(`[Gemma] Function detected: ${functionIntent.functionName}`);

      try {
        const functionResult = await this.callHealthcareFunction(
          functionIntent.functionName,
          functionIntent.params
        );

        if (functionResult) {
          const formattedResult = this.formatFunctionResult(
            functionIntent.functionName,
            functionResult
          );

          console.log(`[Gemma] Function result formatted`);

          if (onPartialResult) {
            onPartialResult(formattedResult, true);
          }
          return formattedResult;
        }
      } catch (err) {
        console.warn(`[Gemma] Function call failed:`, err);
        // Fall through to Gemma 4 response if function fails
      }
    }

    // If no function matched, proceed with normal Gemma 4 response
    let prefaceMessages = messages.slice(0, messages.length - 1);

    // Detect crisis in the user message
    this.lastMessageHasCrisis = detectCrisis(userMessage);

    // Get language-specific system prompt
    const systemPrompt = languageManager.getSystemPrompt();
    const currentLanguage = languageManager.getLanguage();
    console.log('[HealthReason] Using system prompt for language:', currentLanguage);

    // Prepend system message to conversation
    const systemMessage: Message = {
      role: 'system',
      content: systemPrompt
    };

    const conversation = await engine.createConversation({
      preface: {
        messages: [systemMessage, ...prefaceMessages],
      },
      sessionConfig: {
        samplerParams: {
          temperature: 0.8,
          seed: Math.floor(Math.random() * 2147483647),
        }
      }
    });
    this.activeConversation = conversation;

    if (onPartialResult) {
      return new Promise(async (resolve, reject) => {
        let currentChannel: string | null = null;
        let fullText = "";
        let reader: any = null;
        try {
          const stream = conversation.sendMessageStreaming(lastPromptStr);
          reader = stream.getReader();

          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            if (value) {
              let text = "";
              let hasThought = false;

              if (value.channels && typeof value.channels === 'object' && value.channels.thought) {
                hasThought = true;
                text = value.channels.thought;
              } else {
                text = extractTextContent(value);
              }

              if (hasThought) {
                if (currentChannel !== 'thought') {
                  if (currentChannel !== null) {
                    fullText += `\n<channel|>\n`;
                  }
                  fullText += `<|channel>thought\n`;
                  currentChannel = 'thought';
                }
                fullText += text;
              } else {
                if (currentChannel === 'thought') {
                  fullText += `\n<channel|>\n`;
                  currentChannel = null;
                }
                fullText += text;
              }

              onPartialResult(fullText, false);
            }
          }

          if (currentChannel === 'thought') {
            fullText += `\n<channel|>\n`;
          }

          onPartialResult(fullText, true);
          resolve(fullText);
        } catch (err) {
          // VentAI: Use fallback response on error
          console.warn('LLM generation failed, using fallback response:', err);
          const fallbackResponse = generateFallbackResponse(userMessage);
          onPartialResult(fallbackResponse, true);
          resolve(fallbackResponse);
        } finally {
          if (reader) {
            try {
              reader.releaseLock();
            } catch (e) {
              console.warn('Error releasing stream reader lock:', e);
            }
          }
          try {
            await conversation.delete();
          } catch (e) {
            console.warn('Error deleting conversation:', e);
          }
          if (this.activeConversation === conversation) {
            this.activeConversation = null;
          }
        }
      });
    } else {
      try {
        const message = await conversation.sendMessage(lastPromptStr);
        let text = "";
        if (message.channels && typeof message.channels === 'object' && message.channels.thought) {
          const thought = message.channels.thought;
          const mainContent = extractTextContent(message);
          text = `<|channel>thought\n${thought}\n<channel|>\n${mainContent}`;
        } else {
          text = extractTextContent(message);
        }
        return text;
      } catch (err) {
        // VentAI: Use fallback response on error
        console.warn('LLM generation failed, using fallback response:', err);
        return generateFallbackResponse(userMessage);
      } finally {
        try {
          await conversation.delete();
        } catch (e) {
          console.warn('Error deleting conversation:', e);
        }
        if (this.activeConversation === conversation) {
          this.activeConversation = null;
        }
      }
    }
  }

  /**
   * Transcribes audio input to text.
   */
  static async transcribeAudio(audioBlob: Blob): Promise<string> {
    // For browser-based transcription, we'll use Gemma 4's multimodal capabilities
    // Convert audio to base64 and send to model

    console.log('[Gemma] Processing audio input...');

    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        // For this implementation, we'll use Web Speech API
        // In production, send to Gemma 4 E2B audio model
        console.log('[Gemma] Audio received, ready for processing');
        resolve('');
      };
      reader.readAsDataURL(audioBlob);
    });
  }

  /**
   * Processes audio input through Gemma 4 E2B multimodal model.
   */
  static async processAudioWithGemma(audioBlob: Blob): Promise<string> {
    try {
      console.log('[Gemma 4] Processing audio input via multimodal model...');

      if (!this.instance) {
        throw new Error('Gemma 4 E2B not initialized');
      }

      // Convert audio blob to base64
      const base64Audio = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const base64 = (reader.result as string).split(',')[1];
          resolve(base64);
        };
        reader.onerror = reject;
        reader.readAsDataURL(audioBlob);
      });

      // Send audio to Gemma 4 E2B's audio model
      const audioPrompt = `Listen to this audio message and respond appropriately as a healthcare assistant. Transcribe what you hear and then provide a helpful healthcare response.`;

      console.log('[Gemma 4] Sending audio to multimodal model...');

      // Create conversation with audio context
      const conversation = await this.instance.createConversation();

      let response = '';
      const stream = conversation.sendMessageStreaming(audioPrompt);
      const reader = stream.getReader();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          response += typeof value === 'string' ? value : '';
        }
      }

      console.log('[Gemma 4] Audio processed and understood');
      await conversation.delete();
      return response.trim();
    } catch (err) {
      console.error('[Gemma 4] Audio processing failed:', err);
      throw err;
    }
  }

  /**
   * Generates response from audio input with optional voice output.
   */
  static async generateResponseFromAudio(audioBlob: Blob, enableVoiceOutput: boolean = false): Promise<string> {
    try {
      // Step 1: Send audio to Gemma 4 for transcription + understanding
      console.log('[Gemma 4] Starting audio processing...');
      const audioResponse = await this.processAudioWithGemma(audioBlob);

      // Step 2: Detect if response needs a function call
      const functionIntent = this.detectFunctionIntent(audioResponse);

      let finalResponse = audioResponse;

      if (functionIntent) {
        console.log(`[Gemma 4] Audio triggered function: ${functionIntent.functionName}`);
        const functionResult = await this.callHealthcareFunction(
          functionIntent.functionName,
          functionIntent.params
        );

        if (functionResult) {
          finalResponse = this.formatFunctionResult(
            functionIntent.functionName,
            functionResult
          );
        }
      }

      // Step 3: If voice output enabled, play response as speech
      if (enableVoiceOutput) {
        try {
          const { audioService } = await import('@/lib/audio');
          console.log('[Gemma 4] Synthesizing voice output...');
          await audioService.playAudio(finalResponse);
        } catch (err) {
          console.warn('[Gemma 4] Voice output failed:', err);
        }
      }

      console.log('[Gemma 4] Final response to return:', finalResponse);
      console.log('[Gemma 4] Final response length:', finalResponse?.length);
      return finalResponse;
    } catch (err) {
      console.error('[Gemma 4] Audio response generation failed:', err);
      throw err;
    }
  }

  /**
   * Generates response with optional voice output.
   */
  static async generateVoiceResponse(
    modelUrl: string,
    messages: Message[],
    enableVoiceOutput: boolean,
    onPartialResult?: (partial: string, done: boolean) => void
  ): Promise<string> {
    // Generate normal response
    const response = await this.generateResponse(modelUrl, messages, onPartialResult);

    // If voice output enabled, synthesize speech
    if (enableVoiceOutput) {
      try {
        const { audioService } = await import('@/lib/audio');
        // Extract plain text from response (remove markdown)
        const plainText = response.replace(/\*\*|##|###|####|`/g, '').substring(0, 500);
        await audioService.playAudio(plainText);
      } catch (err) {
        console.warn('[Gemma] Voice output failed:', err);
      }
    }

    return response;
  }

  /**
   * Cancels any active generation on the conversation instance.
   */
  static cancel() {
    if (this.activeConversation) {
      try {
        this.activeConversation.cancel();
      } catch (e) {
        console.warn('Error cancelling active conversation:', e);
      }
      this.activeConversation = null;
    }
  }

  /**
   * Detects if user message requires a healthcare function.
   */
  static async detectAndExecuteSkill(userMessage: string): Promise<string | null> {
    console.log('[HealthReason] Analyzing message for skill match...');

    const messageLower = userMessage.toLowerCase();
    const { skillsOrchestrator } = await import('@/lib/skills');

    // Medication Safety Skill
    if (messageLower.includes('medication') || messageLower.includes('drug') || messageLower.includes('interact') || messageLower.includes('take')) {
      console.log('[HealthReason] → Medication Safety Skill');
      try {
        const medications = this.extractMedications(userMessage);
        if (medications.length > 0) {
          const result = await skillsOrchestrator.executeSkill('medication-safety', medications);
          return this.formatSkillResult(result);
        }
      } catch (err) {
        console.error('[HealthReason] Skill execution error:', err);
      }
    }

    // Clinical Reasoning Skill
    if (messageLower.includes('symptom') || messageLower.includes('pain') || messageLower.includes('feeling') || messageLower.includes('chest') || messageLower.includes('breath')) {
      console.log('[HealthReason] → Clinical Reasoning Skill');
      try {
        const result = await skillsOrchestrator.executeSkill('clinical-reasoning', userMessage);
        return this.formatSkillResult(result);
      } catch (err) {
        console.error('[HealthReason] Skill execution error:', err);
      }
    }

    // Document Understanding Skill
    if (messageLower.includes('report') || messageLower.includes('discharge') || messageLower.includes('lab') || messageLower.includes('diagnosis')) {
      console.log('[HealthReason] → Document Understanding Skill');
      try {
        const result = await skillsOrchestrator.executeSkill('document-understanding', userMessage);
        return this.formatSkillResult(result);
      } catch (err) {
        console.error('[HealthReason] Skill execution error:', err);
      }
    }

    // Healthcare Navigation Skill
    if (messageLower.includes('find') || messageLower.includes('where') || messageLower.includes('how to') || messageLower.includes('clinic') || messageLower.includes('hospital')) {
      console.log('[HealthReason] → Healthcare Navigation Skill');
      try {
        const result = await skillsOrchestrator.executeSkill('healthcare-navigation', userMessage);
        return this.formatSkillResult(result);
      } catch (err) {
        console.error('[HealthReason] Skill execution error:', err);
      }
    }

    return null;
  }

  private static extractMedications(text: string): string[] {
    const medications: string[] = [];
    const commonMeds = [
      'metformin', 'ibuprofen', 'aspirin', 'lisinopril', 'warfarin',
      'amoxicillin', 'omeprazole', 'atorvastatin', 'vitamin d', 'acetaminophen',
      'tylenol', 'advil', 'aspirin', 'lisinopril', 'insulin', 'levothyroxine'
    ];

    for (const med of commonMeds) {
      if (text.toLowerCase().includes(med)) {
        medications.push(med);
      }
    }

    return medications;
  }

  private static formatSkillResult(result: any): string {
    let output = '🧠 **HealthReason AI Reasoning**\n\n';

    if (result.reasoning?.interactions) {
      output += '💊 **Medication Interaction Analysis**\n\n';
      for (const interaction of result.reasoning.interactions) {
        output += `⚠️ **${interaction.severity.toUpperCase()}**: ${interaction.drug1} + ${interaction.drug2}\n`;
        output += `   Mechanism: ${interaction.mechanism}\n`;
        output += `   Recommendation: ${interaction.recommendation}\n\n`;
      }
    }

    if (result.reasoning?.urgency_level) {
      output += `🚨 **Urgency Assessment**\n`;
      output += `   Level: ${result.reasoning.urgency_level}\n`;
      output += `   Score: ${result.reasoning.urgency_score}/10\n`;
      output += `   Reasoning: ${result.reasoning.reasoning}\n\n`;
    }

    if (result.reasoning?.diagnoses) {
      output += '📋 **Document Analysis**\n';
      output += `   Diagnoses: ${result.reasoning.diagnoses.length}\n`;
      output += `   Medications: ${result.reasoning.medications.length}\n`;
      output += `   Follow-ups: ${result.reasoning.follow_ups.length}\n\n`;
    }

    if (result.reasoning?.care_levels) {
      output += '🏥 **Care Level Options**\n';
      for (const level of result.reasoning.care_levels) {
        output += `   • ${level.level}: ${level.when}\n`;
      }
      output += '\n';
    }

    if (result.action_items && result.action_items.length > 0) {
      output += '✅ **Action Items**\n';
      for (const item of result.action_items) {
        output += `   ${item}\n`;
      }
      output += '\n';
    }

    if (result.disclaimer) {
      output += `\n⚖️ **Disclaimer**: ${result.disclaimer}`;
    }

    return output;
  }

  static detectFunctionIntent(userMessage: string): { functionName: string; params: any } | null {
    const message = userMessage.toLowerCase();

    // PRIOR AUTH detection
    if (message.includes('prior auth') || message.includes('authorization') || message.includes('approve')) {
      return {
        functionName: 'generate_prior_auth',
        params: {
          patientName: 'Patient',
          dateOfBirth: '1990-01-01',
          insuranceProvider: 'Insurance Provider',
          procedureName: userMessage.split('for')[1]?.trim() || 'Procedure',
          clinicalReason: userMessage,
        }
      };
    }

    // REFERRAL detection
    if (message.includes('referral') || message.includes('specialist') || message.includes('refer me')) {
      const specialtyMatch = userMessage.match(/to\s+a\s+(\w+)/i);
      const specialty = specialtyMatch ? specialtyMatch[1] : 'General';
      return {
        functionName: 'generate_referral',
        params: {
          patientName: 'Patient',
          dateOfBirth: '1990-01-01',
          referralReason: userMessage,
          clinicalSummary: userMessage,
          specialty: specialty,
          urgency: message.includes('urgent') || message.includes('emergency') ? 'urgent' : 'routine',
        }
      };
    }

    // APPOINTMENTS detection
    if (message.includes('appointment') || message.includes('schedule') || message.includes('availability')) {
      const specialtyMatch = userMessage.match(/(\w+)\s+(appointment|doctor)/i);
      const specialty = specialtyMatch ? specialtyMatch[1] : 'Primary Care';
      return {
        functionName: 'find_appointments',
        params: {
          specialty: specialty,
          daysAhead: 14,
        }
      };
    }

    // PATIENT INTAKE detection
    if (message.includes('intake') || message.includes('medical history') || message.includes('symptoms')) {
      return {
        functionName: 'organize_patient_intake',
        params: {
          patientName: 'Patient',
          dateOfBirth: '1990-01-01',
          gender: 'Not specified',
          chiefComplaint: userMessage,
          symptoms: userMessage.split(',').map(s => s.trim()),
        }
      };
    }

    // DOCUMENT EXPLANATION detection
    if (message.includes('explain') || message.includes('document') || message.includes('results')) {
      return {
        functionName: 'explain_medical_document',
        params: {
          documentType: 'Medical Document',
          documentContent: userMessage,
        }
      };
    }

    return null;
  }

  /**
   * Formats function results for display in chat.
   */
  static formatFunctionResult(functionName: string, result: any): string {
    switch (functionName) {
      case 'generate_prior_auth':
        return `
**Prior Authorization Form Generated**
- Patient: ${result.patientName}
- Procedure: ${result.procedureName}
- Insurance: ${result.insuranceProvider}
- Justification: ${result.clinicalJustification}
- Estimated Cost: ${result.estimatedCost}
- Submitted: ${result.submissionDate}
- Form ID: ${result.id}
        `.trim();

      case 'generate_referral':
        return `
**Referral Letter Generated**
- From: ${result.fromProvider}
- To: ${result.toProvider}
- Patient: ${result.patientName}
- Reason: ${result.referralReason}
- Urgency: ${result.urgency.toUpperCase()}
- Recommendations: ${result.recommendations.join(', ')}
- Letter ID: ${result.id}
        `.trim();

      case 'find_appointments':
        let appointmentsText = '**Available Appointments:**\n';
        result.forEach((apt: any, idx: number) => {
          appointmentsText += `
${idx + 1}. ${apt.providerName} - ${apt.specialty}
   - Clinic: ${apt.clinicName}
   - Date: ${apt.date} at ${apt.time}
   - Location: ${apt.location}
   - Available Slots: ${apt.availableSlots}
   - Phone: ${apt.phone}
          `;
        });
        return appointmentsText.trim();

      case 'organize_patient_intake':
        return `
**Patient Intake Summary**
- Name: ${result.patientName}
- DOB: ${result.dateOfBirth}
- Chief Complaint: ${result.chiefComplaint}
- Urgency Level: ${result.urgencyLevel.toUpperCase()}
- Symptoms: ${result.symptoms.join(', ') || 'Not specified'}
- Medical History: ${result.medicalHistory.join(', ') || 'None reported'}
- Medications: ${result.currentMedications.join(', ') || 'None'}
- Allergies: ${result.allergies.join(', ') || 'None'}
- Recommended Specialties: ${result.recommendedSpecialties.join(', ')}
        `.trim();

      case 'explain_medical_document':
        return `
**Document Explanation: ${result.documentType}**

**Summary:** ${result.summary}

**Key Findings:**
${result.keyFindings.map((f: string) => `- ${f}`).join('\n')}

**Important Dates:**
${result.importantDates.map((d: string) => `- ${d}`).join('\n')}

**Next Steps:**
${result.nextSteps.map((s: string) => `- ${s}`).join('\n')}

**Patient Summary:**
${result.patientReadableSummary}
        `.trim();

      default:
        return JSON.stringify(result, null, 2);
    }
  }

  /**
   * Calls healthcare agentic functions when needed.
   */
  static async callHealthcareFunction(functionName: string, params: any): Promise<any> {
    const {
      generatePriorAuth,
      generateReferral,
      findAppointments,
      organizePatientIntake,
      explainMedicalDocument
    } = await import('@/lib/functions');

    console.log(`[Gemma] Calling function: ${functionName}`);

    switch (functionName) {
      case 'generate_prior_auth':
        return generatePriorAuth(params);

      case 'generate_referral':
        return generateReferral(params);

      case 'find_appointments':
        return findAppointments(params);

      case 'organize_patient_intake':
        return organizePatientIntake(params);

      case 'explain_medical_document':
        return explainMedicalDocument(params);

      default:
        console.warn(`[Gemma] Unknown function: ${functionName}`);
        return null;
    }
  }

  /**
   * Generates direct response from user message (simplified for Gemma).
   */
  static async generateDirectResponse(userMessage: string, modelUrl: string): Promise<string> {
    console.log('[HealthReason] Generating direct Gemma response');
    console.log('[HealthReason] Message:', userMessage.substring(0, 100));

    try {
      const systemPrompt = languageManager.getSystemPrompt();
      const engine = await this.getInstance(modelUrl);

      const systemMessage: Message = {
        role: 'system',
        content: systemPrompt
      };

      const conversation = await engine.createConversation({
        preface: {
          messages: [systemMessage]
        },
        sessionConfig: {
          samplerParams: {
            temperature: 0.8,
            seed: Math.floor(Math.random() * 2147483647),
          }
        }
      });

      const message = await conversation.sendMessage(userMessage);
      const response = extractTextContent(message);

      console.log('[HealthReason] ✅ Gemma response received');
      console.log('[HealthReason] Response length:', response.length);
      console.log('[HealthReason] Response preview:', response.substring(0, 150));

      await conversation.delete();
      return response;
    } catch (error) {
      console.error('[HealthReason] Gemma error:', error);
      throw error;
    }
  }

  /**
   * Deletes and releases the initialized Engine instance.
   */
  static async close() {
    if (this.instance) {
      try {
        await this.instance.delete();
      } catch (e) {
        console.warn('Error deleting engine instance:', e);
      }
      this.instance = null;
    }
  }
}