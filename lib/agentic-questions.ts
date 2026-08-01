// lib/agentic-questions.ts - Agentic question generation for personalization

import { languageManager } from '@/lib/language-manager';
import { UI_TRANSLATIONS } from '@/lib/languages';

export interface AgentQuestion {
  id: string;
  skill: string;
  question: string;
  followUp: boolean;
  priority: number;
}

export class AgentQuestions {
  /**
   * Generate questions for medication safety skill
   */
  static getMedicationSafetyQuestions(medications: string[]): AgentQuestion[] {
    return [
      {
        id: 'med-kidney',
        skill: 'medication-safety',
        question: 'Do you have any kidney problems, kidney disease, or issues with kidney function?',
        followUp: false,
        priority: 1
      },
      {
        id: 'med-gi',
        skill: 'medication-safety',
        question: 'Do you have any stomach, GI, or ulcer issues?',
        followUp: false,
        priority: 2
      },
      {
        id: 'med-liver',
        skill: 'medication-safety',
        question: 'Do you have any liver disease or liver function problems?',
        followUp: false,
        priority: 3
      },
      {
        id: 'med-dosages',
        skill: 'medication-safety',
        question: 'What are your exact dosages for each medication? (e.g., 500mg twice daily)',
        followUp: false,
        priority: 4
      },
      {
        id: 'med-other',
        skill: 'medication-safety',
        question: 'Are you taking any other medications, supplements, or over-the-counter drugs not mentioned?',
        followUp: true,
        priority: 5
      }
    ];
  }

  /**
   * Generate questions for clinical reasoning skill
   */
  static getClinicalReasoningQuestions(symptom: string): AgentQuestion[] {
    return [
      {
        id: 'clin-history',
        skill: 'clinical-reasoning',
        question: 'Do you have any relevant medical history? (heart disease, diabetes, lung disease, high blood pressure, etc.)',
        followUp: false,
        priority: 1
      },
      {
        id: 'clin-previous',
        skill: 'clinical-reasoning',
        question: 'Have you had similar symptoms before? If so, what was the cause?',
        followUp: false,
        priority: 2
      },
      {
        id: 'clin-duration',
        skill: 'clinical-reasoning',
        question: 'How long have you had this symptom? (hours, days, weeks)',
        followUp: false,
        priority: 3
      },
      {
        id: 'clin-severity',
        skill: 'clinical-reasoning',
        question: 'On a scale of 1-10, how severe is this symptom?',
        followUp: false,
        priority: 4
      },
      {
        id: 'clin-triggered',
        skill: 'clinical-reasoning',
        question: 'What makes this symptom better or worse? What triggered it?',
        followUp: true,
        priority: 5
      }
    ];
  }

  /**
   * Generate questions for document understanding skill
   */
  static getDocumentUnderstandingQuestions(): AgentQuestion[] {
    const lang = languageManager.getLanguage();

    const questionsByLanguage: Record<string, AgentQuestion[]> = {
      en: [
        {
          id: 'doc-confusing',
          skill: 'document-understanding',
          question: 'What part of this document is most confusing or concerning to you?',
          followUp: false,
          priority: 1
        },
        {
          id: 'doc-abnormal',
          skill: 'document-understanding',
          question: 'Do you see any values or results marked as "abnormal" or "high/low"?',
          followUp: false,
          priority: 2
        },
        {
          id: 'doc-concerns',
          skill: 'document-understanding',
          question: 'Do you have any specific concerns about the results or recommendations?',
          followUp: true,
          priority: 3
        }
      ],
      es: [
        {
          id: 'doc-confusing',
          skill: 'document-understanding',
          question: '¿Qué parte de este documento te resulta más confusa o preocupante?',
          followUp: false,
          priority: 1
        },
        {
          id: 'doc-abnormal',
          skill: 'document-understanding',
          question: '¿Ves algún valor o resultado marcado como "anormal" o "alto/bajo"?',
          followUp: false,
          priority: 2
        },
        {
          id: 'doc-concerns',
          skill: 'document-understanding',
          question: '¿Tienes alguna preocupación específica sobre los resultados o recomendaciones?',
          followUp: true,
          priority: 3
        }
      ],
      bn: [
        {
          id: 'doc-confusing',
          skill: 'document-understanding',
          question: 'এই নথির কোন অংশ আপনার কাছে সবচেয়ে বিভ্রান্তিকর বা উদ্বেগজনক?',
          followUp: false,
          priority: 1
        },
        {
          id: 'doc-abnormal',
          skill: 'document-understanding',
          question: 'আপনি কি কোনো মান বা ফলাফল "অস্বাভাবিক" বা "উচ্চ/নিম্ন" হিসাবে চিহ্নিত দেখছেন?',
          followUp: false,
          priority: 2
        },
        {
          id: 'doc-concerns',
          skill: 'document-understanding',
          question: 'আপনার ফলাফল বা সুপারিশ সম্পর্কে কি কোনো নির্দিষ্ট উদ্বেগ আছে?',
          followUp: true,
          priority: 3
        }
      ],
      fr: [
        {
          id: 'doc-confusing',
          skill: 'document-understanding',
          question: 'Quelle partie de ce document vous semble la plus confuse ou préoccupante?',
          followUp: false,
          priority: 1
        },
        {
          id: 'doc-abnormal',
          skill: 'document-understanding',
          question: 'Voyez-vous des valeurs ou des résultats marqués comme «anormaux» ou «élevés/bas»?',
          followUp: false,
          priority: 2
        },
        {
          id: 'doc-concerns',
          skill: 'document-understanding',
          question: 'Avez-vous des préoccupations spécifiques concernant les résultats ou les recommandations?',
          followUp: true,
          priority: 3
        }
      ],
      de: [
        {
          id: 'doc-confusing',
          skill: 'document-understanding',
          question: 'Welcher Teil dieses Dokuments ist für Sie am verwirrend oder besorgniserregend?',
          followUp: false,
          priority: 1
        },
        {
          id: 'doc-abnormal',
          skill: 'document-understanding',
          question: 'Sehen Sie Werte oder Ergebnisse, die als «abnormal» oder «hoch/niedrig» gekennzeichnet sind?',
          followUp: false,
          priority: 2
        },
        {
          id: 'doc-concerns',
          skill: 'document-understanding',
          question: 'Haben Sie spezifische Bedenken bezüglich der Ergebnisse oder Empfehlungen?',
          followUp: true,
          priority: 3
        }
      ],
      hi: [
        {
          id: 'doc-confusing',
          skill: 'document-understanding',
          question: 'इस दस्तावेज़ का कौन सा हिस्सा आपको सबसे भ्रामक या चिंताजनक लगता है?',
          followUp: false,
          priority: 1
        },
        {
          id: 'doc-abnormal',
          skill: 'document-understanding',
          question: 'क्या आप कोई मान या परिणाम देखते हैं जो "असामान्य" या "उच्च/निम्न" के रूप में चिह्नित हैं?',
          followUp: false,
          priority: 2
        },
        {
          id: 'doc-concerns',
          skill: 'document-understanding',
          question: 'क्या आपको परिणामों या सिफारिशों के बारे में कोई विशेष चिंता है?',
          followUp: true,
          priority: 3
        }
      ],
      zh: [
        {
          id: 'doc-confusing',
          skill: 'document-understanding',
          question: '此文档的哪一部分对您来说最令人困惑或担忧？',
          followUp: false,
          priority: 1
        },
        {
          id: 'doc-abnormal',
          skill: 'document-understanding',
          question: '您看到有任何值或结果标记为"异常"或"高/低"吗？',
          followUp: false,
          priority: 2
        },
        {
          id: 'doc-concerns',
          skill: 'document-understanding',
          question: '您对结果或建议有任何具体的担忧吗？',
          followUp: true,
          priority: 3
        }
      ],
      ar: [
        {
          id: 'doc-confusing',
          skill: 'document-understanding',
          question: 'أي جزء من هذا المستند يبدو لك الأكثر التباساً أو قلقاً؟',
          followUp: false,
          priority: 1
        },
        {
          id: 'doc-abnormal',
          skill: 'document-understanding',
          question: 'هل ترى أي قيم أو نتائج محددة بـ "غير طبيعي" أو "مرتفع / منخفض"؟',
          followUp: false,
          priority: 2
        },
        {
          id: 'doc-concerns',
          skill: 'document-understanding',
          question: 'هل لديك أي مخاوف محددة بشأن النتائج أو التوصيات؟',
          followUp: true,
          priority: 3
        }
      ],
      pt: [
        {
          id: 'doc-confusing',
          skill: 'document-understanding',
          question: 'Qual parte deste documento é mais confusa ou preocupante para você?',
          followUp: false,
          priority: 1
        },
        {
          id: 'doc-abnormal',
          skill: 'document-understanding',
          question: 'Você vê algum valor ou resultado marcado como "anormal" ou "alto/baixo"?',
          followUp: false,
          priority: 2
        },
        {
          id: 'doc-concerns',
          skill: 'document-understanding',
          question: 'Você tem alguma preocupação específica sobre os resultados ou recomendações?',
          followUp: true,
          priority: 3
        }
      ],
      ur: [
        {
          id: 'doc-confusing',
          skill: 'document-understanding',
          question: 'اس دستاویز کا کون سا حصہ آپ کے لیے سب سے زیادہ الجھن والا یا فکری مند ہے؟',
          followUp: false,
          priority: 1
        },
        {
          id: 'doc-abnormal',
          skill: 'document-understanding',
          question: 'کیا آپ کو کوئی قیمت یا نتیجہ "غیر معمولی" یا "اعلیٰ/کم" کے طور پر نشان زد نظر آتا ہے؟',
          followUp: false,
          priority: 2
        },
        {
          id: 'doc-concerns',
          skill: 'document-understanding',
          question: 'کیا آپ کو نتائج یا سفارشات کے بارے میں کوئی خاص فکر ہے؟',
          followUp: true,
          priority: 3
        }
      ]
    };

    return questionsByLanguage[lang] || questionsByLanguage['en'];
  }

  /**
   * Generate questions for healthcare navigation skill
   */
  static getHealthcareNavigationQuestions(): AgentQuestion[] {
    return [
      {
        id: 'nav-location',
        skill: 'healthcare-navigation',
        question: 'What country or region are you in?',
        followUp: false,
        priority: 1
      },
      {
        id: 'nav-insurance',
        skill: 'healthcare-navigation',
        question: 'Do you have health insurance? If so, what type? (private, public, none, etc.)',
        followUp: false,
        priority: 2
      },
      {
        id: 'nav-language',
        skill: 'healthcare-navigation',
        question: 'Do you have any language barriers or accessibility needs when seeking care?',
        followUp: true,
        priority: 3
      }
    ];
  }

  /**
   * Format questions for display
   */
  static formatQuestionsForDisplay(questions: AgentQuestion[]): string {
    if (questions.length === 0) return '';

    const lang = languageManager.getLanguage();
    const t = UI_TRANSLATIONS[lang] || UI_TRANSLATIONS['en'];

    let output = `❓ **${t.clarifying_questions}**\n\n`;

    questions.slice(0, 3).forEach((q, idx) => {
      output += `${idx + 1}. ${q.question}\n`;
    });

    output += `\n_${t.answer_questions}_`;

    return output;
  }
}
