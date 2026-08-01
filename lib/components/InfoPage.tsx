'use client';

import React from 'react';
import { X } from 'lucide-react';
import { useLanguage } from '@/lib/language-context';
import { Language } from '@/lib/languages';

interface InfoPageProps {
  isOpen: boolean;
  onClose: () => void;
}

const INFO_CONTENT: Record<Language, {
  title: string;
  aboutTitle: string;
  aboutText: string;
  skillsTitle: string;
  skills: string[];
  howTitle: string;
  howSteps: string[];
  privacyTitle: string;
  privacyText: string;
  disclaimerTitle: string;
  disclaimerText: string;
}> = {
  en: {
    title: 'About HealthReason',
    aboutTitle: 'What is HealthReason?',
    aboutText: 'HealthReason is your global healthcare reasoning partner. It helps you understand health information, reason through medical decisions, and prepare for healthcare conversations - all completely privately on your device.',
    skillsTitle: '4 Healthcare Reasoning Skills',
    skills: [
      'Medication Safety - Check drug interactions and safety',
      'Clinical Reasoning - Assess symptoms and urgency levels',
      'Document Understanding - Explain medical records in plain language',
      'Healthcare Navigation - Find appropriate care levels globally'
    ],
    howTitle: 'How to Use',
    howSteps: [
      'Upload a medical document (discharge summary, lab results, etc.)',
      'Get instant analysis and personalized questions',
      'Answer questions to personalize reasoning',
      'Download professional healthcare documents',
      'Switch languages to use HealthReason globally'
    ],
    privacyTitle: 'Privacy & Security',
    privacyText: '100% on-device processing. No internet access. No cloud storage. No data collection. Everything stays on your device.',
    disclaimerTitle: 'Disclaimer',
    disclaimerText: 'HealthReason is healthcare reasoning only, not medical advice. Always consult with a licensed healthcare provider before making any medical decisions.'
  },
  es: {
    title: 'Acerca de HealthReason',
    aboutTitle: '¿Qué es HealthReason?',
    aboutText: 'HealthReason es tu compañero global de razonamiento sanitario. Te ayuda a entender información de salud, a razonar decisiones médicas y a prepararte para conversaciones de atención médica, todo completamente privado en tu dispositivo.',
    skillsTitle: '4 Habilidades de Razonamiento Sanitario',
    skills: [
      'Seguridad de Medicamentos - Verificar interacciones farmacológicas',
      'Razonamiento Clínico - Evaluar síntomas y niveles de urgencia',
      'Comprensión de Documentos - Explicar registros médicos en lenguaje claro',
      'Navegación de Atención Médica - Encontrar niveles de atención apropiados globalmente'
    ],
    howTitle: 'Cómo Usar',
    howSteps: [
      'Sube un documento médico (resumen de alta, resultados de laboratorio, etc.)',
      'Obtén análisis instantáneo y preguntas personalizadas',
      'Responde preguntas para personalizar el razonamiento',
      'Descarga documentos profesionales de atención médica',
      'Cambia idiomas para usar HealthReason globalmente'
    ],
    privacyTitle: 'Privacidad y Seguridad',
    privacyText: '100% procesamiento en dispositivo. Sin acceso a internet. Sin almacenamiento en la nube. Sin recopilación de datos. Todo permanece en tu dispositivo.',
    disclaimerTitle: 'Descargo de Responsabilidad',
    disclaimerText: 'HealthReason es razonamiento de salud solamente, no asesoramiento médico. Siempre consulta con un proveedor de atención médica con licencia antes de tomar decisiones médicas.'
  },
  fr: {
    title: 'À Propos de HealthReason',
    aboutTitle: 'Qu\'est-ce que HealthReason?',
    aboutText: 'HealthReason est votre partenaire mondial de raisonnement sanitaire. Il vous aide à comprendre l\'information sanitaire, à raisonner les décisions médicales et à vous préparer aux conversations de soins de santé, le tout complètement privé sur votre appareil.',
    skillsTitle: '4 Compétences de Raisonnement Sanitaire',
    skills: [
      'Sécurité des Médicaments - Vérifier les interactions médicamenteuses',
      'Raisonnement Clinique - Évaluer les symptômes et les niveaux d\'urgence',
      'Compréhension de Documents - Expliquer les dossiers médicaux en langage clair',
      'Navigation en Soins de Santé - Trouver les niveaux de soins appropriés mondialement'
    ],
    howTitle: 'Comment Utiliser',
    howSteps: [
      'Téléchargez un document médical (résumé de congé, résultats de labo, etc.)',
      'Obtenez une analyse instantanée et des questions personnalisées',
      'Répondez aux questions pour personnaliser le raisonnement',
      'Téléchargez des documents professionnels de soins de santé',
      'Changez de langue pour utiliser HealthReason mondialement'
    ],
    privacyTitle: 'Confidentialité et Sécurité',
    privacyText: '100% traitement sur l\'appareil. Pas d\'accès à Internet. Pas de stockage en cloud. Pas de collecte de données. Tout reste sur votre appareil.',
    disclaimerTitle: 'Avis de Non-Responsabilité',
    disclaimerText: 'HealthReason est un raisonnement sanitaire uniquement, pas un avis médical. Consultez toujours un prestataire de soins de santé autorisé avant de prendre des décisions médicales.'
  },
  de: {
    title: 'Über HealthReason',
    aboutTitle: 'Was ist HealthReason?',
    aboutText: 'HealthReason ist Ihr globaler Gesundheitsüberlegungspartner. Es hilft Ihnen, Gesundheitsinformationen zu verstehen, medizinische Entscheidungen zu treffen und sich auf Gesundheitsgespräche vorzubereiten - alles vollständig privat auf Ihrem Gerät.',
    skillsTitle: '4 Fähigkeiten zum Gesundheitsdenken',
    skills: [
      'Arzneimittelsicherheit - Überprüfen Sie Arzneimittelwechselwirkungen',
      'Klinisches Denken - Bewerten Sie Symptome und Dringlichkeitsstufen',
      'Dokumentenverständnis - Erklären Sie medizinische Unterlagen in einfacher Sprache',
      'Navigationshilfen für Gesundheitswesen - Finden Sie weltweit angemessene Versorgungsstufen'
    ],
    howTitle: 'So verwenden Sie',
    howSteps: [
      'Laden Sie ein medizinisches Dokument hoch (Entlassungszusammenfassung, Laborergebnisse usw.)',
      'Sofortige Analyse und personalisierte Fragen erhalten',
      'Beantworten Sie Fragen, um das Denken zu personalisieren',
      'Laden Sie professionelle Gesundheitsdokumente herunter',
      'Wechseln Sie die Sprache, um HealthReason weltweit zu nutzen'
    ],
    privacyTitle: 'Datenschutz und Sicherheit',
    privacyText: '100% Verarbeitung auf dem Gerät. Kein Internetzugriff. Kein Cloud-Speicher. Keine Datenerfassung. Alles bleibt auf Ihrem Gerät.',
    disclaimerTitle: 'Haftungsausschluss',
    disclaimerText: 'HealthReason ist nur Gesundheitsüberlegung, keine medizinische Beratung. Wenden Sie sich immer an einen lizenzierten Gesundheitsdienstleister, bevor Sie medizinische Entscheidungen treffen.'
  },
  zh: {
    title: '关于 HealthReason',
    aboutTitle: 'HealthReason 是什么?',
    aboutText: 'HealthReason 是您全球医疗推理伙伴。它帮助您理解健康信息、进行医疗决策推理并准备医疗对话 - 完全私密地在您的设备上进行。',
    skillsTitle: '4 个医疗推理技能',
    skills: [
      '药物安全 - 检查药物相互作用',
      '临床推理 - 评估症状和紧迫程度',
      '文件理解 - 用简明语言解释医疗记录',
      '医疗导航 - 全球范围内找到适当的护理级别'
    ],
    howTitle: '如何使用',
    howSteps: [
      '上传医疗文件（出院总结、实验室结果等）',
      '获得即时分析和个性化问题',
      '回答问题以个性化推理',
      '下载专业医疗文件',
      '切换语言以在全球范围内使用 HealthReason'
    ],
    privacyTitle: '隐私和安全',
    privacyText: '100% 设备上处理。没有互联网访问。没有云存储。没有数据收集。一切都留在您的设备上。',
    disclaimerTitle: '免责声明',
    disclaimerText: 'HealthReason 仅是医疗推理，不是医疗建议。在做任何医疗决定之前，请始终咨询有执照的医疗提供者。'
  },
  hi: {
    title: 'HealthReason के बारे में',
    aboutTitle: 'HealthReason क्या है?',
    aboutText: 'HealthReason आपका वैश्विक स्वास्थ्य सहायक है। यह आपको स्वास्थ्य जानकारी समझने, चिकित्सा निर्णयों पर विचार करने और स्वास्थ्य सेवा बातचीत के लिए तैयार होने में मदद करता है - सब कुछ पूरी तरह निजी तौर पर आपके डिवाइस पर।',
    skillsTitle: '4 स्वास्थ्य सहायक कौशल',
    skills: [
      'दवा सुरक्षा - दवा इंटरैक्शन जांचें',
      'नैदानिक तर्क - लक्षणों और तात्कालिकता स्तर का मूल्यांकन करें',
      'दस्तावेज समझ - चिकित्सा रिकॉर्ड को सरल भाषा में समझाएं',
      'स्वास्थ्य सेवा नेविगेशन - विश्व स्तर पर उपयुक्त देखभाल स्तर खोजें'
    ],
    howTitle: 'कैसे उपयोग करें',
    howSteps: [
      'चिकित्सा दस्तावेज अपलोड करें (अस्पताल से छुट्टी का सारांश, लैब परिणाम, आदि)',
      'तत्काल विश्लेषण और व्यक्तिगत प्रश्न प्राप्त करें',
      'तर्क को व्यक्तिगत करने के लिए प्रश्नों का उत्तर दें',
      'पेशाদार स्वास्थ्य दस्तावेज डाउनलोड करें',
      'भाषा बदलें और HealthReason को विश्व स्तर पर उपयोग करें'
    ],
    privacyTitle: 'गोपनीयता और सुरक्षा',
    privacyText: '100% डिवाइस पर प्रोसेसिंग। कोई इंटरनेट एक्सेस नहीं। कोई क्लाउड स्टोरेज नहीं। कोई डेटा संग्रह नहीं। सब कुछ आपके डिवाइस पर रहता है।',
    disclaimerTitle: 'अस्वीकरण',
    disclaimerText: 'HealthReason केवल स्वास्थ्य तर्क है, चिकित्सा सलाह नहीं। कोई भी चिकित्सा निर्णय लेने से पहले हमेशा लाइसेंस प्राप्त स्वास्थ्य सेवा प्रदाता से सलाह लें।'
  },
  ar: {
    title: 'حول HealthReason',
    aboutTitle: 'ما هو HealthReason؟',
    aboutText: 'HealthReason هو شريكك العالمي في التفكير الصحي. يساعدك على فهم المعلومات الصحية والتفكير من خلال القرارات الطبية والتحضير لمحادثات الرعاية الصحية - كل ذلك بخصوصية تامة على جهازك.',
    skillsTitle: '4 مهارات التفكير الصحي',
    skills: [
      'سلامة الأدوية - تحقق من تفاعلات الأدوية',
      'التفكير السريري - تقييم الأعراض ومستويات الطوارئ',
      'فهم المستندات - شرح السجلات الطبية بلغة بسيطة',
      'التنقل في الرعاية الصحية - العثور على مستويات الرعاية المناسبة عالميًا'
    ],
    howTitle: 'كيفية الاستخدام',
    howSteps: [
      'تحميل مستند طبي (ملخص الخروج، نتائج الاختبار، إلخ)',
      'الحصول على تحليل فوري وأسئلة مخصصة',
      'الإجابة على الأسئلة لتخصيص التفكير',
      'تحميل مستندات الرعاية الصحية المهنية',
      'تبديل اللغات لاستخدام HealthReason عالميًا'
    ],
    privacyTitle: 'الخصوصية والأمان',
    privacyText: '100% معالجة على الجهاز. بدون وصول إلى الإنترنت. بدون تخزين سحابي. بدون جمع بيانات. كل شيء يبقى على جهازك.',
    disclaimerTitle: 'إخلاء المسؤولية',
    disclaimerText: 'HealthReason هو التفكير الصحي فقط وليس النصيحة الطبية. استشر دائمًا مع مقدم رعاية صحية مرخص قبل اتخاذ أي قرارات طبية.'
  },
  pt: {
    title: 'Sobre HealthReason',
    aboutTitle: 'O que é HealthReason?',
    aboutText: 'HealthReason é seu parceiro global de raciocínio de saúde. Ajuda você a entender informações de saúde, raciocinar decisões médicas e se preparar para conversas de saúde - tudo completamente privado em seu dispositivo.',
    skillsTitle: '4 Habilidades de Raciocínio de Saúde',
    skills: [
      'Segurança de Medicamentos - Verifique interações de drogas',
      'Raciocínio Clínico - Avalie sintomas e níveis de urgência',
      'Compreensão de Documentos - Explique registros médicos em linguagem simples',
      'Navegação em Saúde - Encontre níveis de cuidado apropriados globalmente'
    ],
    howTitle: 'Como Usar',
    howSteps: [
      'Carregue um documento médico (resumo de alta, resultados de laboratório, etc)',
      'Obtenha análise instantânea e perguntas personalizadas',
      'Responda perguntas para personalizar o raciocínio',
      'Baixe documentos profissionais de saúde',
      'Mude de idioma para usar HealthReason globalmente'
    ],
    privacyTitle: 'Privacidade e Segurança',
    privacyText: '100% de processamento no dispositivo. Sem acesso à Internet. Sem armazenamento em nuvem. Sem coleta de dados. Tudo permanece em seu dispositivo.',
    disclaimerTitle: 'Aviso Legal',
    disclaimerText: 'HealthReason é apenas raciocínio de saúde, não aconselhamento médico. Sempre consulte um provedor de saúde licenciado antes de tomar decisões médicas.'
  },
  bn: {
    title: 'HealthReason সম্পর্কে',
    aboutTitle: 'HealthReason কি?',
    aboutText: 'HealthReason আপনার বৈশ্বিক স্বাস্থ্য যুক্তি অংশীদার। এটি আপনাকে স্বাস্থ্য তথ্য বুঝতে, চিকিৎসা সিদ্ধান্তের মধ্য দিয়ে যুক্তি দিতে এবং স্বাস্থ্যসেবা কথোপকথনের জন্য প্রস্তুত করতে সাহায্য করে - সবকিছু সম্পূর্ণভাবে আপনার ডিভাইসে ব্যক্তিগতভাবে।',
    skillsTitle: '4 স্বাস্থ্য যুক্তি দক্ষতা',
    skills: [
      'ওষুধের সুরক্ষা - ওষুধের ইন্টারঅ্যাকশন পরীক্ষা করুন',
      'ক্লিনিকাল যুক্তি - লক্ষণ এবং জরুরীতা স্তর মূল্যায়ন করুন',
      'নথি বোঝা - চিকিৎসা নথি সাধারণ ভাষায় ব্যাখ্যা করুন',
      'স্বাস্থ্যসেবা নেভিগেশন - বিশ্বব্যাপী উপযুক্ত যত্ন স্তর খুঁজুন'
    ],
    howTitle: 'কীভাবে ব্যবহার করবেন',
    howSteps: [
      'চিকিৎসা নথি আপলোড করুন (ছাড়পত্র সারাংশ, ল্যাব ফলাফল ইত্যাদি)',
      'তাৎক্ষণিক বিশ্লেষণ এবং ব্যক্তিগত প্রশ্ন পান',
      'যুক্তি ব্যক্তিগত করতে প্রশ্নের উত্তর দিন',
      'পেশাদার স্বাস্থ্য নথি ডাউনলোড করুন',
      'HealthReason বিশ্বব্যাপী ব্যবহার করতে ভাষা পরিবর্তন করুন'
    ],
    privacyTitle: 'গোপনীয়তা এবং নিরাপত্তা',
    privacyText: '100% ডিভাইস প্রক্রিয়াকরণ। ইন্টারনেট অ্যাক্সেস নেই। ক্লাউড স্টোরেজ নেই। ডেটা সংগ্রহ নেই। সবকিছু আপনার ডিভাইসে থাকে।',
    disclaimerTitle: 'দায়বদ্ধতার অস্বীকৃতি',
    disclaimerText: 'HealthReason শুধুমাত্র স্বাস্থ্য যুক্তি, চিকিৎসা পরামর্শ নয়। যেকোনো চিকিৎসা সিদ্ধান্ত নেওয়ার আগে সর্বদা লাইসেন্সপ্রাপ্ত স্বাস্থ্যসেবা প্রদানকারীর সাথে পরামর্শ করুন।'
  },
  ur: {
    title: 'HealthReason کے بارے میں',
    aboutTitle: 'HealthReason کیا ہے؟',
    aboutText: 'HealthReason آپ کا عالمی صحت کی سوچ کا ساتھی ہے۔ یہ آپ کو صحت کی معلومات سمجھنے، طبی فیصلوں پر غور کرنے اور صحت کی خدمات کی بات چیت کے لیے تیار ہونے میں مدد دیتا ہے - سب کچھ مکمل طور پر آپ کے ڈیوائس پر نجی طریقے سے۔',
    skillsTitle: '4 صحت کی سوچ کی مہارتیں',
    skills: [
      'دوا کی حفاظت - دوا کے تعاملات کی جانچ کریں',
      'طبی سوچ - علامات اور ابتدائیت کی سطح کا جائزہ لیں',
      'دستاویز کی سمجھ - طبی ریکارڈ کو سادہ زبان میں سمجھائیں',
      'صحت کی خدمات کی رہنمائی - دنیا بھر میں مناسب نگہداشت کی سطح تلاش کریں'
    ],
    howTitle: 'کیسے استعمال کریں',
    howSteps: [
      'طبی دستاویز اپ لوڈ کریں (ڈسچارج کا خلاصہ، لیب کے نتائج وغیرہ)',
      'فوری تجزیہ اور ذاتی نوعیت کے سوالات حاصل کریں',
      'سوچ کو ذاتی نوعیت کے لیے سوالات کے جوابات دیں',
      'پیشہ ورانہ صحت کی دستاویزات ڈاؤن لوڈ کریں',
      'HealthReason کو دنیا بھر میں استعمال کرنے کے لیے زبان تبدیل کریں'
    ],
    privacyTitle: 'رازداری اور تحفظ',
    privacyText: '100% ڈیوائس پروسیسنگ۔ کوئی انٹرنیٹ رسائی نہیں۔ کوئی کلاؤڈ اسٹوریج نہیں۔ کوئی ڈیٹا جمع نہیں۔ سب کچھ آپ کے ڈیوائس پر رہتا ہے۔',
    disclaimerTitle: 'عدم ذمہ داری کا بیان',
    disclaimerText: 'HealthReason صرف صحت کی سوچ ہے، طبی مشورہ نہیں۔ کوئی بھی طبی فیصلہ لینے سے پہلے ہمیشہ لائسنس یافتہ صحت کی خدمات کی فراہمی کنندہ سے رجوع کریں۔'
  }
};

export const InfoPage: React.FC<InfoPageProps> = ({ isOpen, onClose }) => {
  const { currentLanguage } = useLanguage();
  const content = INFO_CONTENT[currentLanguage] || INFO_CONTENT['en'];

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.6)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '16px',
      zIndex: 50,
      backdropFilter: 'blur(4px)'
    }}>
      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: '12px',
        maxWidth: '600px',
        width: '100%',
        maxHeight: '80vh',
        overflowY: 'auto',
        padding: '24px',
        boxShadow: '0 20px 25px rgba(0, 0, 0, 0.1)'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px'
        }}>
          <h2 style={{
            fontSize: '24px',
            fontWeight: 'bold',
            color: '#0F172A',
            margin: 0
          }}>
            {content.title}
          </h2>
          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#94A3B8',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '8px'
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#64748B')}
            onMouseLeave={(e) => (e.currentTarget.style.color = '#94A3B8')}
          >
            <X size={24} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', color: '#475569' }}>
          <section>
            <h3 style={{ fontWeight: 'bold', fontSize: '18px', marginBottom: '8px', color: '#0F172A' }}>
              🏥 {content.aboutTitle}
            </h3>
            <p style={{ margin: '0', lineHeight: '1.6' }}>
              {content.aboutText}
            </p>
          </section>

          <section>
            <h3 style={{ fontWeight: 'bold', fontSize: '18px', marginBottom: '8px', color: '#0F172A' }}>
              🧠 {content.skillsTitle}
            </h3>
            <ul style={{ margin: '0', paddingLeft: '20px', lineHeight: '1.8' }}>
              {content.skills.map((skill, idx) => (
                <li key={idx}>{skill}</li>
              ))}
            </ul>
          </section>

          <section>
            <h3 style={{ fontWeight: 'bold', fontSize: '18px', marginBottom: '8px', color: '#0F172A' }}>
              📁 {content.howTitle}
            </h3>
            <ol style={{ margin: '0', paddingLeft: '20px', lineHeight: '1.8' }}>
              {content.howSteps.map((step, idx) => (
                <li key={idx}>{step}</li>
              ))}
            </ol>
          </section>

          <section>
            <h3 style={{ fontWeight: 'bold', fontSize: '18px', marginBottom: '8px', color: '#0F172A' }}>
              🔒 {content.privacyTitle}
            </h3>
            <p style={{ margin: '0', lineHeight: '1.6' }}>
              {content.privacyText}
            </p>
          </section>

          <section style={{ backgroundColor: '#FEF3C7', padding: '12px', borderRadius: '8px', borderLeft: '4px solid #FBBF24' }}>
            <h3 style={{ fontWeight: 'bold', fontSize: '16px', marginBottom: '8px', color: '#B45309', margin: '0 0 8px 0' }}>
              ⚖️ {content.disclaimerTitle}
            </h3>
            <p style={{ margin: '0', fontSize: '14px', color: '#92400E', lineHeight: '1.6' }}>
              {content.disclaimerText}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};
