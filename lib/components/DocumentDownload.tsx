'use client';

import React, { useState, useMemo } from 'react';
import { Download, Eye, Copy, Loader } from 'lucide-react';
import { DocumentGenerator, DocumentType } from '@/lib/document-generator';
import { DownloadManager } from '@/lib/download-manager';
import { useLanguage } from '@/lib/language-context';

interface DocumentDownloadProps {
  analysis: string;
  title: string;
  onDownload?: () => void;
}

export const DocumentDownload: React.FC<DocumentDownloadProps> = ({
  analysis,
  title,
  onDownload
}) => {
  const { getUIText } = useLanguage();
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<DocumentType>('plain-language-summary');

  const documentOptions = useMemo(() => [
    {
      type: 'plain-language-summary' as DocumentType,
      label: `📄 ${getUIText('plain_language_summary')}`,
      description: getUIText('plain_language_summary')
    },
    {
      type: 'action-items-checklist' as DocumentType,
      label: `✅ ${getUIText('action_checklist')}`,
      description: getUIText('action_checklist')
    },
    {
      type: 'medication-schedule' as DocumentType,
      label: `💊 ${getUIText('medication_schedule')}`,
      description: getUIText('medication_schedule')
    },
    {
      type: 'referral-letter' as DocumentType,
      label: `📋 ${getUIText('referral_letter')}`,
      description: getUIText('referral_letter')
    },
    {
      type: 'warning-signs-tracker' as DocumentType,
      label: `⚠️ ${getUIText('warning_signs')}`,
      description: getUIText('warning_signs')
    },
    {
      type: 'appointment-preparation' as DocumentType,
      label: `📅 ${getUIText('appointment_guide')}`,
      description: getUIText('appointment_guide')
    }
  ], [getUIText]);

  const handleGenerateAndDownload = async (
    docType: DocumentType,
    format: 'txt' | 'pdf' | 'docx' = 'pdf'
  ) => {
    try {
      setIsGenerating(true);
      console.log('[HealthReason] Generating document:', docType, 'format:', format);

      let content = '';

      switch (docType) {
        case 'plain-language-summary':
          content = DocumentGenerator.generatePlainLanguageSummary(analysis, title);
          break;
        case 'action-items-checklist':
          content = DocumentGenerator.generateActionCheckList(analysis, title);
          break;
        case 'medication-schedule':
          content = DocumentGenerator.generateMedicationSchedule(analysis, []);
          break;
        case 'referral-letter':
          content = DocumentGenerator.generateReferralLetter(analysis, 'Specialist');
          break;
        case 'warning-signs-tracker':
          content = DocumentGenerator.generateWarningSignsTracker(analysis);
          break;
        case 'appointment-preparation':
          content = DocumentGenerator.generateAppointmentPrep(analysis);
          break;
      }

      const fileName = DocumentGenerator.generateFileName(docType, title, format);

      if (format === 'pdf') {
        const blob = await DocumentGenerator.generatePDF(content, title);
        await DownloadManager.downloadBlob(blob, fileName);
      } else if (format === 'docx') {
        const blob = await DocumentGenerator.generateDOCX(content, title);
        await DownloadManager.downloadBlob(blob, fileName);
      } else {
        DownloadManager.downloadFile(content, fileName);
      }

      if (onDownload) {
        onDownload();
      }

      console.log('[HealthReason] Document download started:', fileName);
    } catch (error) {
      console.error('[HealthReason] Download error:', error);
      alert('Failed to generate document. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePreview = async (docType: DocumentType) => {
    try {
      setIsGenerating(true);

      let content = '';

      switch (docType) {
        case 'plain-language-summary':
          content = DocumentGenerator.generatePlainLanguageSummary(analysis, title);
          break;
        case 'action-items-checklist':
          content = DocumentGenerator.generateActionCheckList(analysis, title);
          break;
        case 'medication-schedule':
          content = DocumentGenerator.generateMedicationSchedule(analysis, []);
          break;
        case 'referral-letter':
          content = DocumentGenerator.generateReferralLetter(analysis, 'Specialist');
          break;
        case 'warning-signs-tracker':
          content = DocumentGenerator.generateWarningSignsTracker(analysis);
          break;
        case 'appointment-preparation':
          content = DocumentGenerator.generateAppointmentPrep(analysis);
          break;
      }

      DownloadManager.openPreview(content, `Preview - ${title}`);
    } catch (error) {
      console.error('[HealthReason] Preview error:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div style={{
      background: 'linear-gradient(135deg, rgba(107, 115, 255, 0.1), rgba(0, 200, 255, 0.1))',
      border: '1px solid rgba(107, 115, 255, 0.3)',
      borderRadius: '12px',
      padding: '24px',
      marginTop: '24px',
      marginBottom: '24px'
    }}>
      <div style={{ marginBottom: '20px' }}>
        <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#FFFFFF', marginBottom: '8px', margin: 0 }}>
          📥 {getUIText('download_documents')}
        </h3>
        <p style={{ fontSize: '14px', color: '#94A3B8', margin: 0 }}>
          {getUIText('download_description')}
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px' }}>
        {documentOptions.map((option) => (
          <button
            key={option.type}
            onClick={() => setSelectedDoc(option.type)}
            disabled={isGenerating}
            style={{
              width: '100%',
              textAlign: 'left',
              padding: '12px 16px',
              borderRadius: '8px',
              border: selectedDoc === option.type ? '2px solid #6B73FF' : '2px solid rgba(148, 163, 184, 0.2)',
              backgroundColor: selectedDoc === option.type ? 'rgba(107, 115, 255, 0.1)' : 'transparent',
              transition: 'all 0.2s',
              cursor: isGenerating ? 'not-allowed' : 'pointer',
              opacity: isGenerating ? 0.6 : 1
            }}
            onMouseEnter={(e) => !isGenerating && (e.currentTarget.style.borderColor = 'rgba(107, 115, 255, 0.5)')}
            onMouseLeave={(e) => !isGenerating && (e.currentTarget.style.borderColor = selectedDoc === option.type ? '#6B73FF' : 'rgba(148, 163, 184, 0.2)')}
          >
            <div style={{ fontWeight: '500', color: '#FFFFFF' }}>{option.label}</div>
            <div style={{ fontSize: '13px', color: '#94A3B8' }}>{option.description}</div>
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
        <button
          onClick={() => handleGenerateAndDownload(selectedDoc, 'pdf')}
          disabled={isGenerating}
          style={{
            flex: 1,
            minWidth: '120px',
            backgroundColor: '#6B73FF',
            color: '#FFFFFF',
            padding: '12px 16px',
            borderRadius: '8px',
            border: 'none',
            cursor: isGenerating ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            fontSize: '14px',
            fontWeight: '500',
            transition: 'all 0.2s',
            opacity: isGenerating ? 0.7 : 1
          }}
          onMouseEnter={(e) => !isGenerating && (e.currentTarget.style.backgroundColor = '#5a62e6')}
          onMouseLeave={(e) => !isGenerating && (e.currentTarget.style.backgroundColor = '#6B73FF')}
        >
          {isGenerating ? (
            <>
              <Loader size={16} style={{ animation: 'spin 1s linear infinite' }} />
              <span>PDF...</span>
            </>
          ) : (
            <>
              <Download size={16} />
              <span>PDF</span>
            </>
          )}
        </button>

        <button
          onClick={() => handleGenerateAndDownload(selectedDoc, 'docx')}
          disabled={isGenerating}
          style={{
            flex: 1,
            minWidth: '120px',
            backgroundColor: '#10B981',
            color: '#FFFFFF',
            padding: '12px 16px',
            borderRadius: '8px',
            border: 'none',
            cursor: isGenerating ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            fontSize: '14px',
            fontWeight: '500',
            transition: 'all 0.2s',
            opacity: isGenerating ? 0.7 : 1
          }}
          onMouseEnter={(e) => !isGenerating && (e.currentTarget.style.backgroundColor = '#059669')}
          onMouseLeave={(e) => !isGenerating && (e.currentTarget.style.backgroundColor = '#10B981')}
        >
          {isGenerating ? (
            <>
              <Loader size={16} style={{ animation: 'spin 1s linear infinite' }} />
              <span>Word...</span>
            </>
          ) : (
            <>
              <Download size={16} />
              <span>Word</span>
            </>
          )}
        </button>

        <button
          onClick={() => handleGenerateAndDownload(selectedDoc, 'txt')}
          disabled={isGenerating}
          style={{
            flex: 1,
            minWidth: '120px',
            backgroundColor: 'rgba(148, 163, 184, 0.2)',
            color: '#94A3B8',
            padding: '12px 16px',
            borderRadius: '8px',
            border: 'none',
            cursor: isGenerating ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            fontSize: '14px',
            fontWeight: '500',
            transition: 'all 0.2s',
            opacity: isGenerating ? 0.5 : 1
          }}
          onMouseEnter={(e) => !isGenerating && (e.currentTarget.style.backgroundColor = 'rgba(148, 163, 184, 0.3)')}
          onMouseLeave={(e) => !isGenerating && (e.currentTarget.style.backgroundColor = 'rgba(148, 163, 184, 0.2)')}
        >
          <Download size={16} />
          <span>Text</span>
        </button>
      </div>

      <p style={{
        fontSize: '12px',
        color: '#94A3B8',
        marginTop: '16px',
        margin: '16px 0 0 0',
        lineHeight: '1.5'
      }}>
        🔒 {getUIText('download_footer')}
        <br />
        ✅ {getUIText('download_cta')}
      </p>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};
