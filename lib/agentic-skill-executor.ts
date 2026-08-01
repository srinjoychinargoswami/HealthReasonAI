// lib/agentic-skill-executor.ts - Execute skills with context-aware reasoning

import { conversationMemory, HealthContext } from '@/lib/conversation-context';
import { AgentQuestions } from '@/lib/agentic-questions';
import { skillsOrchestrator } from '@/lib/skills';
import { languageManager } from '@/lib/language-manager';

export class AgentSkillExecutor {
  /**
   * Execute skill with questions and personalization
   */
  static async executeSkillWithContext(
    skillName: string,
    input: any
  ): Promise<{
    initialAnalysis: string;
    questionsToAsk: string;
    questions: any[];
  }> {
    console.log('[HealthReason] Executing skill with context:', skillName);

    let analysis = '';
    let questionsToAsk: any[] = [];

    try {
      // Step 1: Execute initial skill analysis
      console.log('[HealthReason] Step 1: Running initial analysis');
      const result = await skillsOrchestrator.executeSkill(skillName, input);
      analysis = this.formatSkillResult(result);

      // Step 2: Generate contextual questions
      console.log('[HealthReason] Step 2: Generating clarifying questions');
      switch (skillName) {
        case 'medication-safety':
          questionsToAsk = AgentQuestions.getMedicationSafetyQuestions(
            Array.isArray(input) ? input : [input]
          );
          break;

        case 'clinical-reasoning':
          questionsToAsk = AgentQuestions.getClinicalReasoningQuestions(
            typeof input === 'string' ? input : JSON.stringify(input)
          );
          break;

        case 'document-understanding':
          questionsToAsk = AgentQuestions.getDocumentUnderstandingQuestions();
          break;

        case 'healthcare-navigation':
          questionsToAsk = AgentQuestions.getHealthcareNavigationQuestions();
          break;
      }

      const questionsDisplay = AgentQuestions.formatQuestionsForDisplay(questionsToAsk);

      return {
        initialAnalysis: analysis,
        questionsToAsk: questionsDisplay,
        questions: questionsToAsk
      };
    } catch (error) {
      console.error('[HealthReason] Skill execution error:', error);
      throw error;
    }
  }

  /**
   * Refine analysis based on user answers
   */
  static async refineAnalysisWithAnswers(
    skillName: string,
    originalInput: any,
    userAnswers: Array<{ question: string; answer: string }>
  ): Promise<string> {
    console.log('========== REFINEMENT FLOW START ==========');
    console.log('[HealthReason] Refining analysis based on user context');
    console.log('[HealthReason] Skill:', skillName);
    console.log('[HealthReason] User answers count:', userAnswers.length);
    console.log('[HealthReason] User answers:', JSON.stringify(userAnswers.slice(0, 1)));

    const currentLanguage = languageManager.getLanguage();
    const systemPrompt = languageManager.getSystemPrompt();
    console.log('[HealthReason] Current language:', currentLanguage);

    // Add answers to memory
    for (const qa of userAnswers) {
      conversationMemory.addContextFromAnswer(qa.question, qa.answer);
    }

    // Get updated context
    const contextSummary = conversationMemory.getContextSummary();
    console.log('[HealthReason] Context summary length:', contextSummary.length);
    console.log('[HealthReason] Context summary preview:', contextSummary.substring(0, 100));

    // Build refined prompt WITHOUT system prompt (skills handle that)
    const answersSummary = userAnswers.map(qa => `Q: ${qa.question}\nA: ${qa.answer}`).join('\n\n');

    const languageLabel = this.getLanguageLabel(currentLanguage);

    // IMPORTANT: Don't include system prompt here - let skills orchestrator handle it
    // The system prompt was being echoed back because it was part of the input text
    const refinedPrompt = `USER'S HEALTH CONTEXT:
${contextSummary}

USER'S RECENT ANSWERS:
${answersSummary}

ORIGINAL CONCERN:
${typeof originalInput === 'string' ? originalInput : JSON.stringify(originalInput)}

Now, provide REFINED reasoning that:
1. Takes their specific health conditions into account
2. Considers their allergies and risk factors
3. References their current medications
4. Incorporates any other relevant context they shared
5. Provides specific, personalized action items

If their context significantly changes the initial analysis, highlight this.
Always maintain your disclaimer that this is reasoning only, not medical advice.
Respond in ${languageLabel}.`;

    console.log('[HealthReason] Refined prompt length:', refinedPrompt.length);
    console.log('[HealthReason] Refined prompt (first 150 chars):', refinedPrompt.substring(0, 150));

    try {
      console.log('[HealthReason] Using system prompt for language:', currentLanguage);
      console.log('[HealthReason] Calling executeSkill with refinedPrompt');
      const result = await skillsOrchestrator.executeSkill(skillName, refinedPrompt);

      console.log('[HealthReason] Skill result received');
      console.log('[HealthReason] Result type:', typeof result);
      console.log('[HealthReason] Result keys:', result ? Object.keys(result) : 'null');

      // Check personalized_response field
      if (result?.personalized_response) {
        console.log('[HealthReason] ✅ personalized_response field found');
        console.log('[HealthReason] personalized_response length:', String(result.personalized_response).length);
        console.log('[HealthReason] personalized_response preview:', String(result.personalized_response).substring(0, 150));
        console.log('[HealthReason] Response starts with "Given":', String(result.personalized_response).toLowerCase().includes('given'));
      } else {
        console.warn('[HealthReason] ⚠️ personalized_response field NOT found');
      }

      // Prepend a note that this is personalized
      const personalizedNote = `🎯 **Personalized Analysis (Based on Your Context)**\n\n`;
      const formattedResult = personalizedNote + this.formatSkillResult(result);

      console.log('========== REFINEMENT FLOW END ==========');
      console.log('[HealthReason] Final analysis length:', formattedResult.length);
      console.log('[HealthReason] Analysis preview:', formattedResult.substring(0, 150));
      console.log('[HealthReason] Is personalized:', formattedResult.includes('Given') || formattedResult.includes('concern'));
      console.log('========== END ==========');

      return formattedResult;
    } catch (error) {
      console.error('[HealthReason] Refinement error:', error);
      console.error('[HealthReason] Error stack:', error instanceof Error ? error.stack : 'unknown');
      console.log('========== REFINEMENT FLOW ERROR ==========');
      return 'Unable to refine analysis with your context. Please review the initial analysis.';
    }
  }

  private static getLanguageLabel(lang: string): string {
    const languageMap: Record<string, string> = {
      en: 'English',
      es: 'Spanish',
      fr: 'French',
      de: 'German',
      zh: 'Mandarin Chinese',
      hi: 'Hindi',
      ar: 'Arabic',
      pt: 'Portuguese',
      bn: 'Bengali',
      ur: 'Urdu'
    };
    return languageMap[lang] || 'English';
  }

  /**
   * Get current user context summary
   */
  static getContextSummary(): string {
    return conversationMemory.getContextSummary();
  }

  /**
   * Clear conversation memory
   */
  static clearMemory(): void {
    conversationMemory.clearContext();
  }

  /**
   * Format skill result for display - TYPE SAFE VERSION
   */
  private static formatSkillResult(result: any): string {
    let output = '';

    // Safely access personalized_response (new field name from Gemma)
    const personalized = result?.personalized_response;
    if (personalized) {
      const personalized_str = String(personalized).trim();
      if (personalized_str && personalized_str.length > 0) {
        output += personalized_str + '\n\n';
      }
    }

    // Fallback to reasoning if personalized_response missing
    const reasoning = result?.reasoning;
    if (reasoning && !personalized) {
      const reasoning_str = String(reasoning).trim();
      if (reasoning_str && reasoning_str.length > 0) {
        output += reasoning_str + '\n\n';
      }
    }

    // Action items - handle both string and array formats
    const actionItems = result?.action_items;
    if (actionItems) {
      if (typeof actionItems === 'string') {
        const actionItems_str = String(actionItems).trim();
        if (actionItems_str && actionItems_str.length > 0) {
          output += '✅ ' + actionItems_str + '\n\n';
        }
      } else if (Array.isArray(actionItems) && actionItems.length > 0) {
        output += '✅ **Personalized Action Items**\n';
        for (const item of actionItems) {
          output += `   ${String(item)}\n`;
        }
        output += '\n';
      }
    }

    // Disclaimer
    const disclaimer = result?.disclaimer;
    if (disclaimer) {
      const disclaimer_str = String(disclaimer).trim();
      if (disclaimer_str && disclaimer_str.length > 0) {
        output += '⚖️ ' + disclaimer_str;
      }
    }

    return output.trim() || 'Unable to generate analysis. Please try again.';
  }
}
