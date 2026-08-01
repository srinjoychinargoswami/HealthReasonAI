// lib/skills.ts - HealthReason Agent Skills Orchestrator
// Manages 4 healthcare reasoning skills with local data processing

import drugInteractions from '@/skills/medication-safety/data/drug-interactions.json';
import urgencyIndicators from '@/skills/clinical-reasoning/data/urgency-indicators.json';
import medicalTemplates from '@/skills/document-understanding/data/medical-field-templates.json';
import healthcareResources from '@/skills/healthcare-navigation/data/healthcare-resources.json';
import { languageManager } from '@/lib/language-manager';
import { UI_TRANSLATIONS } from '@/lib/languages';

export interface Skill {
  name: string;
  description: string;
  version: string;
  tags: string[];
  execute: (input: any) => Promise<any>;
}

export interface SkillResult {
  skill_name: string;
  reasoning?: any;
  personalized_response?: string;
  confidence: number;
  action_items: string[];
  disclaimer?: string;
  document_type?: string;
}

class HealthReasonSkillsOrchestrator {
  private skills: Map<string, Skill> = new Map();

  constructor() {
    this.registerSkills();
  }

  private registerSkills() {
    // SKILL 1: Medication Safety
    this.skills.set('medication-safety', {
      name: 'Medication Safety Reasoning',
      description: 'Assess drug interactions and medication safety',
      version: '1.0.0',
      tags: ['medication', 'safety', 'drug-interactions'],
      execute: async (medications: string[]) => {
        console.log('[HealthReason] Executing: Medication Safety Reasoning');

        const interactions: any[] = [];
        const actionItems: string[] = [];

        // Check each pair of medications
        for (let i = 0; i < medications.length; i++) {
          for (let j = i + 1; j < medications.length; j++) {
            const interaction = this.findInteraction(
              medications[i],
              medications[j],
              drugInteractions.interactions
            );
            if (interaction) {
              interactions.push(interaction);
              if (interaction.severity === 'major' || interaction.severity === 'moderate') {
                actionItems.push(
                  `⚠️ ${interaction.severity.toUpperCase()}: ${interaction.drug1} + ${interaction.drug2} - ${interaction.recommendation}`
                );
              }
            }
          }
        }

        if (actionItems.length === 0) {
          actionItems.push('✓ No significant interactions detected. Continue current regimen.');
        }

        actionItems.push('Always discuss any medication changes with your healthcare provider.');

        return {
          medications,
          interactions,
          action_items: actionItems,
          confidence: 0.92,
          disclaimer: 'This is reasoning only. Confirm with your healthcare provider before making any changes.'
        };
      }
    });

    // SKILL 2: Clinical Reasoning Coach
    this.skills.set('clinical-reasoning', {
      name: 'Clinical Reasoning Coach',
      description: 'Multi-turn healthcare decision support',
      version: '1.0.0',
      tags: ['triage', 'clinical-reasoning', 'symptom-assessment'],
      execute: async (symptoms: any) => {
        console.log('[HealthReason] Executing: Clinical Reasoning Coach');

        const redFlags = this.checkRedFlags(symptoms, urgencyIndicators.red_flags);
        const orangeFlags = this.checkFlags(symptoms, urgencyIndicators.orange_flags);
        const yellowFlags = this.checkFlags(symptoms, urgencyIndicators.yellow_flags);

        let urgencyLevel = 'routine';
        let urgencyScore = 2;

        if (redFlags.length > 0) {
          urgencyLevel = 'EMERGENCY';
          urgencyScore = 10;
        } else if (orangeFlags.length > 0) {
          urgencyLevel = 'URGENT';
          urgencyScore = 7;
        } else if (yellowFlags.length > 0) {
          urgencyLevel = 'routine';
          urgencyScore = 3;
        }

        const actionItems = this.generateActionItems(urgencyLevel, symptoms);

        return {
          symptoms,
          urgency_level: urgencyLevel,
          urgency_score: urgencyScore,
          red_flags: redFlags,
          orange_flags: orangeFlags,
          reasoning: `Based on your symptoms, urgent evaluation is ${urgencyLevel === 'EMERGENCY' ? 'REQUIRED' : urgencyLevel === 'URGENT' ? 'RECOMMENDED' : 'SUGGESTED'}.`,
          action_items: actionItems,
          confidence: 0.88,
          disclaimer: 'This is clinical reasoning only - not a diagnosis. Professional evaluation is essential.'
        };
      }
    });

    // SKILL 3: Document Understanding
    this.skills.set('document-understanding', {
      name: 'Medical Document Understanding',
      description: 'Parse and explain medical documents',
      version: '1.0.0',
      tags: ['document-parsing', 'medical-records'],
      execute: async (documentText: string) => {
        console.log('[HealthReason] Executing: Document Understanding');

        // CRITICAL FIX: If input contains user context (personalized refinement),
        // use Gemma for personalized response instead of simple parser
        if (documentText.includes("USER'S HEALTH CONTEXT")) {
          console.log('[HealthReason] Detected personalized refinement prompt - routing to Gemma');
          return await this.executeWithGemma('document-understanding', documentText);
        }

        const lang = languageManager.getLanguage();
        const t = UI_TRANSLATIONS[lang] || UI_TRANSLATIONS['en'];

        const lines = documentText.split('\n');
        const actionItems: string[] = [];

        // Extract key information
        let diagnoses: string[] = [];
        let medications: string[] = [];
        let followUps: string[] = [];

        for (const line of lines) {
          if (line.toLowerCase().includes('diagnosis') || line.toLowerCase().includes('diagnose')) {
            diagnoses.push(line.trim());
          }
          if (line.toLowerCase().includes('medication') || line.toLowerCase().includes('prescribed') || line.toLowerCase().includes('prescribe')) {
            medications.push(line.trim());
          }
          if (line.toLowerCase().includes('follow-up') || line.toLowerCase().includes('followup') || line.toLowerCase().includes('follow up')) {
            followUps.push(line.trim());
          }
        }

        // Generate action items in user's language
        if (medications.length > 0) {
          actionItems.push(`📋 ${t.take_medications || 'Take prescribed medications as directed'}`);
        }
        if (followUps.length > 0) {
          actionItems.push(`📅 ${t.schedule_appointments || 'Schedule recommended follow-up appointments'}`);
        }
        actionItems.push(`📝 ${t.bring_understanding || 'Bring this understanding to your next healthcare visit'}`);
        actionItems.push(`🔍 ${t.ask_doctor || 'Ask your doctor about anything you don\'t understand'}`);

        const diagCount = diagnoses.length;
        const medCount = medications.length;
        const followCount = followUps.length;

        return {
          document_type: 'Medical Document',
          diagnoses,
          medications,
          follow_ups: followUps,
          action_items: actionItems,
          plain_language_summary: `Your medical document contains ${diagCount} diagnoses, ${medCount} medications, and ${followCount} recommended follow-ups. See action items above.`,
          confidence: 0.85,
          disclaimer: 'Medical document parsing is for reference only. Always defer to your healthcare provider for clinical interpretation.'
        };
      }
    });

    // SKILL 4: Healthcare Navigation
    this.skills.set('healthcare-navigation', {
      name: 'Healthcare System Navigation',
      description: 'Guide users through healthcare decision trees',
      version: '1.0.0',
      tags: ['navigation', 'healthcare-access', 'decision-support'],
      execute: async (query: any) => {
        console.log('[HealthReason] Executing: Healthcare Navigation');

        const careLevels = healthcareResources.care_levels;
        const actionItems = [
          '🏥 Identify appropriate level of care for your situation',
          '📍 Find resources in your area',
          '💰 Understand cost expectations',
          '🗣️ Know what to communicate to providers'
        ];

        return {
          query,
          care_levels: careLevels,
          action_items: actionItems,
          reasoning: 'Healthcare systems vary by location and urgency. Use the care levels above to guide your decision.',
          confidence: 0.90,
          disclaimer: 'Care guidance is based on general healthcare system knowledge. Consult your healthcare provider for personalized recommendations.'
        };
      }
    });
  }

  private findInteraction(drug1: string, drug2: string, interactions: any[]): any {
    const d1Lower = drug1.toLowerCase();
    const d2Lower = drug2.toLowerCase();

    for (const interaction of interactions) {
      const int1Lower = interaction.drug1.toLowerCase();
      const int2Lower = interaction.drug2.toLowerCase();

      if (
        (int1Lower.includes(d1Lower) && int2Lower.includes(d2Lower)) ||
        (int1Lower.includes(d2Lower) && int2Lower.includes(d1Lower)) ||
        (d1Lower.includes(int1Lower) && d2Lower.includes(int2Lower)) ||
        (d1Lower.includes(int2Lower) && d2Lower.includes(int1Lower))
      ) {
        return interaction;
      }
    }
    return null;
  }

  private checkRedFlags(symptoms: any, redFlags: any[]): any[] {
    const found: any[] = [];
    const symptomText = JSON.stringify(symptoms).toLowerCase();
    for (const flag of redFlags) {
      if (symptomText.includes(flag.symptom.toLowerCase())) {
        found.push(flag);
      }
    }
    return found;
  }

  private checkFlags(symptoms: any, flags: any[]): any[] {
    const found: any[] = [];
    const symptomText = JSON.stringify(symptoms).toLowerCase();
    for (const flag of flags) {
      if (symptomText.includes(flag.symptom.toLowerCase())) {
        found.push(flag);
      }
    }
    return found;
  }

  private generateActionItems(urgencyLevel: string, symptoms: any): string[] {
    const items = [];

    if (urgencyLevel === 'EMERGENCY') {
      items.push('🚨 CALL 911 OR GO TO NEAREST ER IMMEDIATELY');
    } else if (urgencyLevel === 'URGENT') {
      items.push('🔴 Seek urgent care today (urgent care or ER)');
      items.push('📞 Call your doctor immediately');
    } else {
      items.push('📅 Schedule appointment with healthcare provider');
      items.push('💊 Monitor symptoms closely');
    }

    items.push('📝 Bring this assessment to your visit');
    items.push('🗣️ Share your symptom timeline with your provider');
    return items;
  }

  async executeSkill(skillName: string, userInput: any): Promise<any> {
    const systemPrompt = languageManager.getSystemPrompt();

    console.log('[HealthReason] executeSkill called with:', skillName);
    console.log('[HealthReason] Input type:', typeof userInput);
    console.log('[HealthReason] Input length:', typeof userInput === 'string' ? userInput.length : 'N/A');

    // ✅ CHECK FOR PERSONALIZED REFINEMENT FIRST (BEFORE SKILL DETECTION)
    // This ensures user context is prioritized
    if (typeof userInput === 'string' && userInput.includes('USER\'S HEALTH CONTEXT')) {
      console.log('[HealthReason] 🎯 Detected personalized refinement prompt - routing to Gemma');
      try {
        const result = await this.executeWithGemma(skillName, userInput);
        console.log('[HealthReason] ✅ Gemma personalized result returned');
        console.log('[HealthReason] Result has personalized_response:', !!result.personalized_response);
        return result;
      } catch (error) {
        console.error('[HealthReason] Personalized refinement failed:', error);
        throw error;
      }
    }

    console.log('[HealthReason] No personalization detected - using standard skill execution');

    // THEN do normal skill execution based on skill name
    const skill = this.skills.get(skillName);
    if (!skill) {
      console.warn('[HealthReason] Unknown skill:', skillName);
      throw new Error(`Skill not found: ${skillName}`);
    }

    try {
      console.log('[HealthReason] Executing standard skill:', skill.name);
      const result = await skill.execute(userInput);

      console.log('[HealthReason] Skill result received');
      console.log('[HealthReason] Result type:', typeof result);
      console.log('[HealthReason] Result keys:', Object.keys(result));

      const skillResult = {
        skill_name: skill.name,
        reasoning: result,
        confidence: result.confidence || 0.85,
        action_items: result.action_items || [],
        disclaimer: result.disclaimer
      };

      console.log('[HealthReason] Returning standard SkillResult with action_items:', skillResult.action_items.length);
      return skillResult;
    } catch (error) {
      console.error(`[HealthReason] Skill execution failed: ${skillName}`, error);
      throw error;
    }
  }

  getAvailableSkills(): Skill[] {
    return Array.from(this.skills.values());
  }

  getSkillDescription(skillName: string): string {
    const skill = this.skills.get(skillName);
    return skill ? skill.description : 'Skill not found';
  }

  /**
   * Execute personalized analysis using Gemma when user context is provided
   */
  private async executeWithGemma(skillName: string, personalizedPrompt: string): Promise<any> {
    console.log('[HealthReason] executeWithGemma: Starting personalized analysis for skill:', skillName);
    console.log('[HealthReason] Prompt length:', personalizedPrompt.length);

    try {
      const { LLMService } = await import('@/lib/gemma');
      const modelUrl = process.env.NEXT_PUBLIC_GEMMA_MODEL_URL || '/models/gemma-2-9b-it-Q4.gguf';
      const systemPrompt = languageManager.getSystemPrompt();

      const messages = [
        { role: 'user', content: personalizedPrompt }
      ];

      console.log('[HealthReason] Calling Gemma with personalized prompt');
      const response = await LLMService.generateResponse(modelUrl, messages as any);

      console.log('[HealthReason] ✅ Gemma response received');
      console.log('[HealthReason] Response length:', response?.length);
      console.log('[HealthReason] Response preview:', String(response).substring(0, 200));

      const actionItems = this.extractActionItems(response);
      console.log('[HealthReason] Extracted action items count:', actionItems.length);

      const result = {
        document_type: 'Personalized Analysis',
        personalized_response: response,
        action_items: actionItems,
        confidence: 0.90,
        disclaimer: 'This personalized analysis takes your context into account. Always consult with your healthcare provider before making decisions.'
      };

      console.log('[HealthReason] Returning result with fields:', Object.keys(result));
      console.log('[HealthReason] personalized_response field set:', !!result.personalized_response);

      return result;
    } catch (error) {
      console.error('[HealthReason] ❌ Gemma execution failed:', error);
      console.error('[HealthReason] Error type:', error instanceof Error ? error.constructor.name : typeof error);

      // Fall back to generic response if Gemma fails
      const fallbackResult = {
        document_type: 'Personalized Analysis',
        personalized_response: 'Unable to generate personalized analysis at this time. Please review the initial analysis.',
        action_items: ['Consult with your healthcare provider'],
        confidence: 0.5,
        disclaimer: 'Unable to execute personalized analysis.'
      };

      console.log('[HealthReason] Returning fallback result');
      return fallbackResult;
    }
  }

  /**
   * Extract action items from Gemma response
   */
  private extractActionItems(response: string): string[] {
    const items: string[] = [];

    // Look for numbered items, bullet points, or "Action" keywords
    const lines = response.split('\n');
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.match(/^[\d•-]\s+/) || trimmed.toLowerCase().startsWith('action')) {
        items.push(trimmed.replace(/^[\d•-]\s+/, ''));
      }
    }

    // If no items found, extract sentences with action verbs
    if (items.length === 0) {
      for (const line of lines) {
        if (line.toLowerCase().includes('should') ||
            line.toLowerCase().includes('must') ||
            line.toLowerCase().includes('schedule') ||
            line.toLowerCase().includes('contact') ||
            line.toLowerCase().includes('take')) {
          items.push(line.trim());
          if (items.length >= 4) break;
        }
      }
    }

    // Fallback
    if (items.length === 0) {
      items.push('Review this personalized analysis with your healthcare provider');
    }

    return items;
  }
}

export const skillsOrchestrator = new HealthReasonSkillsOrchestrator();
