// lib/file-processor.ts - Process uploaded files with skills

import { skillsOrchestrator } from '@/lib/skills';
import { languageManager } from '@/lib/language-manager';
import { UI_TRANSLATIONS } from '@/lib/languages';
import { TRANSLATED_MESSAGES } from '@/lib/translated-messages';

export interface FileProcessResult {
  fileName: string;
  fileSize: number;
  processedAt: string;
  detectedSkill: string;
  analysis: any;
  userMessage?: string;
}

export class FileProcessor {
  /**
   * Process uploaded file and detect appropriate skill
   */
  static async processFile(
    content: string,
    fileName: string
  ): Promise<FileProcessResult> {
    console.log('[HealthReason] Processing file:', fileName);

    const contentLower = content.toLowerCase();
    const fileSize = new TextEncoder().encode(content).length;

    // Detect document type and appropriate skill
    let detectedSkill = '';
    let result: any = null;

    try {
      // Check for discharge/medical summary
      if (
        contentLower.includes('discharge') ||
        contentLower.includes('diagnosis') ||
        contentLower.includes('medications') ||
        contentLower.includes('prescription') ||
        contentLower.includes('hospital') ||
        contentLower.includes('clinical')
      ) {
        console.log('[HealthReason] Detected: Document Understanding skill');
        detectedSkill = 'document-understanding';
        result = await skillsOrchestrator.executeSkill(detectedSkill, content);
      }
      // Check for lab results
      else if (
        contentLower.includes('lab') ||
        contentLower.includes('result') ||
        contentLower.includes('value') ||
        contentLower.includes('normal') ||
        contentLower.includes('abnormal') ||
        contentLower.includes('glucose') ||
        contentLower.includes('creatinine') ||
        contentLower.includes('wbc')
      ) {
        console.log('[HealthReason] Detected: Document Understanding skill');
        detectedSkill = 'document-understanding';
        result = await skillsOrchestrator.executeSkill(detectedSkill, content);
      }
      // Check for medication list
      else if (
        contentLower.includes('medication') ||
        contentLower.includes('drug') ||
        contentLower.includes('take') ||
        contentLower.includes('dose') ||
        contentLower.includes('mg') ||
        contentLower.includes('daily')
      ) {
        console.log('[HealthReason] Detected: Medication Safety skill');
        detectedSkill = 'medication-safety';
        // Extract medication names from content
        const medications = this.extractMedications(content);
        if (medications.length > 0) {
          result = await skillsOrchestrator.executeSkill(detectedSkill, medications);
        } else {
          // Fall back to document understanding if no meds extracted
          detectedSkill = 'document-understanding';
          result = await skillsOrchestrator.executeSkill(detectedSkill, content);
        }
      }
      // Fallback to document understanding
      else {
        console.log('[HealthReason] Detected: Document Understanding skill (default)');
        detectedSkill = 'document-understanding';
        result = await skillsOrchestrator.executeSkill(detectedSkill, content);
      }
    } catch (err) {
      console.error('[HealthReason] Skill execution error:', err);
      result = { error: 'Skill execution failed', details: String(err) };
    }

    return {
      fileName,
      fileSize,
      processedAt: new Date().toISOString(),
      detectedSkill,
      analysis: result || { error: 'Processing failed' },
      userMessage: `📎 Uploaded: ${fileName}`
    };
  }

  /**
   * Extract medication names from text
   */
  private static extractMedications(text: string): string[] {
    const commonMeds = [
      'metformin',
      'ibuprofen',
      'aspirin',
      'lisinopril',
      'warfarin',
      'azithromycin',
      'omeprazole',
      'atorvastatin',
      'vitamin d',
      'acetaminophen',
      'amoxicillin',
      'levothyroxine',
      'amlodipine',
      'albuterol',
      'tylenol',
      'advil',
      'insulin',
      'metoprolol',
      'simvastatin',
      'lisinopril'
    ];

    const found: string[] = [];
    const textLower = text.toLowerCase();

    for (const med of commonMeds) {
      if (textLower.includes(med) && !found.includes(med)) {
        found.push(med);
      }
    }

    return found;
  }

  /**
   * Format file processing result for display
   */
  static formatResult(result: FileProcessResult): string {
    const lang = languageManager.getLanguage();
    const t = TRANSLATED_MESSAGES[lang] || TRANSLATED_MESSAGES['en'];
    const ui = UI_TRANSLATIONS[lang] || UI_TRANSLATIONS['en'];

    let output = '';

    const detectedTypeLabel = result.detectedSkill === 'document-understanding'
      ? t.medicalDocument
      : result.detectedSkill === 'medication-safety'
      ? t.medicationList
      : result.detectedSkill;

    output += `📄 ${t.fileAnalyzed}: ${result.fileName}\n`;
    output += `🔍 ${t.detectedType}: ${detectedTypeLabel}\n`;
    output += `📊 ${t.fileSize}: ${(result.fileSize / 1024).toFixed(2)} KB\n`;
    output += `⏱️ ${t.processed}: ${new Date(result.processedAt).toLocaleTimeString()}\n\n`;

    if (result.analysis) {
      // Handle errors
      if (result.analysis.error) {
        output += `❌ **Error**: ${result.analysis.error}\n`;
        if (result.analysis.details) {
          output += `Details: ${result.analysis.details}\n`;
        }
      } else {
        // Display reasoning
        if (result.analysis.reasoning) {
          const reasoning = result.analysis.reasoning;

          // Medication interactions
          if (reasoning.interactions && reasoning.interactions.length > 0) {
            output += `**💊 Medication Interactions Found:**\n`;
            for (const interaction of reasoning.interactions) {
              output += `- **${interaction.severity.toUpperCase()}**: ${interaction.drug1} + ${interaction.drug2}\n`;
              output += `  ${interaction.recommendation}\n`;
            }
            output += `\n`;
          }

          // Document analysis
          if (reasoning.diagnoses) {
            output += `**📋 ${t.diagnosisSection}:**\n`;
            for (const diagnosis of reasoning.diagnoses) {
              output += `- ${diagnosis}\n`;
            }
            output += `\n`;
          }

          if (reasoning.medications) {
            output += `**💊 ${t.medicationSection}:**\n`;
            for (const med of reasoning.medications) {
              output += `- ${med}\n`;
            }
            output += `\n`;
          }

          if (reasoning.follow_ups && reasoning.follow_ups.length > 0) {
            output += `**📅 ${t.followUpSection}:**\n`;
            for (const followUp of reasoning.follow_ups) {
              output += `- ${followUp}\n`;
            }
            output += `\n`;
          }
        }

        // Action items
        if (result.analysis.action_items && result.analysis.action_items.length > 0) {
          output += `**✅ ${t.actionItems}:**\n`;
          for (const item of result.analysis.action_items) {
            output += `${item}\n`;
          }
          output += `\n`;
        }
      }
    }

    output += `🔒 **${t.privacyNotice}**`;

    return output;
  }
}
