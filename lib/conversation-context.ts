// lib/conversation-context.ts - Manages user health context across conversation

export interface HealthContext {
  // Demographics
  age?: number;
  gender?: string;

  // Medical History
  chronicDiseases: string[];
  pastSurgeries: string[];
  allergies: string[];

  // Current Health
  currentMedications: string[];
  recentIllnesses: string[];

  // Symptom History
  previousSymptoms: Map<string, string[]>;

  // Risk Factors
  riskFactors: string[];

  // Family History
  familyHistory: string[];
}

export class ConversationMemory {
  private context: HealthContext = {
    chronicDiseases: [],
    pastSurgeries: [],
    allergies: [],
    currentMedications: [],
    recentIllnesses: [],
    previousSymptoms: new Map(),
    riskFactors: [],
    familyHistory: []
  };

  private conversationHistory: Array<{
    question: string;
    answer: string;
    timestamp: string;
  }> = [];

  /**
   * Add or update health context from user answers
   */
  addContextFromAnswer(question: string, answer: string): void {
    this.conversationHistory.push({
      question,
      answer,
      timestamp: new Date().toISOString()
    });

    // Parse answer and extract health info
    this.parseHealthInfo(question, answer);

    console.log('[HealthReason] Context updated:', this.context);
  }

  /**
   * Parse answers and extract health information
   */
  private parseHealthInfo(question: string, answer: string): void {
    const answerLower = answer.toLowerCase();
    const questionLower = question.toLowerCase();

    // Check for kidney disease/issues
    if (questionLower.includes('kidney')) {
      if (answerLower.includes('yes') || answerLower.includes('have')) {
        if (!this.context.chronicDiseases.includes('Kidney disease')) {
          this.context.chronicDiseases.push('Kidney disease');
        }
      }
    }

    // Check for GI/stomach issues
    if (questionLower.includes('stomach') || questionLower.includes('gi')) {
      if (answerLower.includes('yes') || answerLower.includes('have')) {
        if (!this.context.riskFactors.includes('GI sensitivity')) {
          this.context.riskFactors.push('GI sensitivity');
        }
      }
    }

    // Check for diabetes
    if (questionLower.includes('diabetes')) {
      if (answerLower.includes('yes') || answerLower.includes('have')) {
        if (!this.context.chronicDiseases.includes('Diabetes')) {
          this.context.chronicDiseases.push('Diabetes');
        }
      }
    }

    // Check for heart disease
    if (questionLower.includes('heart') || questionLower.includes('cardiac')) {
      if (answerLower.includes('yes') || answerLower.includes('have')) {
        if (!this.context.chronicDiseases.includes('Heart disease')) {
          this.context.chronicDiseases.push('Heart disease');
        }
      }
    }

    // Check for liver disease
    if (questionLower.includes('liver')) {
      if (answerLower.includes('yes') || answerLower.includes('have')) {
        if (!this.context.chronicDiseases.includes('Liver disease')) {
          this.context.chronicDiseases.push('Liver disease');
        }
      }
    }

    // Check for allergies
    if (questionLower.includes('allerg')) {
      if (!answerLower.includes('no') && !answerLower.includes('none')) {
        if (!this.context.allergies.includes(answer)) {
          this.context.allergies.push(answer);
        }
      }
    }

    // Check for current medications
    if (questionLower.includes('taking') || questionLower.includes('medication')) {
      const meds = answer.split(',').map(m => m.trim()).filter(m => m.length > 0);
      for (const med of meds) {
        if (!this.context.currentMedications.includes(med)) {
          this.context.currentMedications.push(med);
        }
      }
    }

    // Check for surgeries
    if (questionLower.includes('surgery') || questionLower.includes('surgical')) {
      if (!answerLower.includes('no') && !answerLower.includes('none')) {
        if (!this.context.pastSurgeries.includes(answer)) {
          this.context.pastSurgeries.push(answer);
        }
      }
    }
  }

  /**
   * Get current health context
   */
  getContext(): HealthContext {
    return { ...this.context };
  }

  /**
   * Get conversation history
   */
  getHistory(): Array<{ question: string; answer: string }> {
    return this.conversationHistory.map(h => ({
      question: h.question,
      answer: h.answer
    }));
  }

  /**
   * Format context as readable summary
   */
  getContextSummary(): string {
    const parts: string[] = [];

    if (this.context.age) {
      parts.push(`Age: ${this.context.age}`);
    }

    if (this.context.gender) {
      parts.push(`Gender: ${this.context.gender}`);
    }

    if (this.context.chronicDiseases.length > 0) {
      parts.push(`Medical History: ${this.context.chronicDiseases.join(', ')}`);
    }

    if (this.context.allergies.length > 0) {
      parts.push(`Allergies: ${this.context.allergies.join(', ')}`);
    }

    if (this.context.currentMedications.length > 0) {
      parts.push(`Current Meds: ${this.context.currentMedications.join(', ')}`);
    }

    if (this.context.riskFactors.length > 0) {
      parts.push(`Risk Factors: ${this.context.riskFactors.join(', ')}`);
    }

    if (this.context.pastSurgeries.length > 0) {
      parts.push(`Past Surgeries: ${this.context.pastSurgeries.join(', ')}`);
    }

    if (this.context.familyHistory.length > 0) {
      parts.push(`Family History: ${this.context.familyHistory.join(', ')}`);
    }

    return parts.length > 0 ? parts.join(' | ') : 'No context recorded yet';
  }

  /**
   * Clear context (for new conversation)
   */
  clearContext(): void {
    this.context = {
      chronicDiseases: [],
      pastSurgeries: [],
      allergies: [],
      currentMedications: [],
      recentIllnesses: [],
      previousSymptoms: new Map(),
      riskFactors: [],
      familyHistory: []
    };
    this.conversationHistory = [];
    console.log('[HealthReason] Conversation context cleared');
  }
}

export const conversationMemory = new ConversationMemory();
