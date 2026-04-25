import { GoogleGenAI } from '@google/genai';
import { LRUCache } from 'lru-cache';

export interface GeminiClientConfig {
  apiKey: string;
  cacheMaxItems?: number;
  debounceMs?: number;
  maxRetries?: number;
  circuitBreakerThreshold?: number;
  circuitBreakerResetTimeoutMs?: number;
}

export class GeminiClient {
  public client: GoogleGenAI;
  private cache: LRUCache<string, string>;
  private debounceMs: number;
  private maxRetries: number;

  // Batching
  private batchTimeout: NodeJS.Timeout | null = null;
  private currentBatch: Array<{ prompt: string; resolve: (val: string) => void; reject: (err: any) => void }> = [];

  // Circuit Breaker
  private circuitBreakerThreshold: number;
  private circuitBreakerResetTimeoutMs: number;
  private failureCount: number = 0;
  private circuitOpen: boolean = false;
  private circuitOpenTime: number = 0;

  constructor(config: GeminiClientConfig) {
    if (!config.apiKey) {
        throw new Error("Gemini API key is required");
    }
    this.client = new GoogleGenAI({ apiKey: config.apiKey });
    this.cache = new LRUCache({
      max: config.cacheMaxItems || 100,
    });
    this.debounceMs = config.debounceMs || 50;
    this.maxRetries = config.maxRetries || 3;
    this.circuitBreakerThreshold = config.circuitBreakerThreshold || 5;
    this.circuitBreakerResetTimeoutMs = config.circuitBreakerResetTimeoutMs || 30000;
  }

  public async generateText(prompt: string): Promise<string> {
    // 1. Check Circuit Breaker
    if (this.circuitOpen) {
      if (Date.now() - this.circuitOpenTime > this.circuitBreakerResetTimeoutMs) {
        this.circuitOpen = false;
        this.failureCount = 0;
      } else {
        throw new Error("Circuit breaker is open. Request denied.");
      }
    }

    // 2. Check Cache
    const cachedResponse = this.cache.get(prompt);
    if (cachedResponse) {
      return cachedResponse;
    }

    // 3. Batch Request
    return new Promise((resolve, reject) => {
      this.currentBatch.push({ prompt, resolve, reject });

      if (!this.batchTimeout) {
        this.batchTimeout = setTimeout(() => this.processBatch(), this.debounceMs);
      }
    });
  }

  private async processBatch() {
    const batch = [...this.currentBatch];
    this.currentBatch = [];
    this.batchTimeout = null;

    if (batch.length === 0) return;

    await Promise.all(batch.map(async (item) => {
      try {
        const result = await this.executeWithRetry(item.prompt);
        this.cache.set(item.prompt, result);
        item.resolve(result);

        // Reset failure count on success
        this.failureCount = 0;
      } catch (error) {
        this.recordFailure();
        item.reject(error);
      }
    }));
  }

  public async executeWithRetry(prompt: string, attempt: number = 1): Promise<string> {
    try {
      const response = await this.client.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });
      return response.text || "";
    } catch (error) {
      if (attempt >= this.maxRetries) {
        throw error;
      }

      // Exponential backoff
      const backoffDelay = Math.pow(2, attempt) * 1000 + Math.random() * 1000;
      await new Promise(resolve => setTimeout(resolve, backoffDelay));

      return this.executeWithRetry(prompt, attempt + 1);
    }
  }

  private recordFailure() {
    this.failureCount++;
    if (this.failureCount >= this.circuitBreakerThreshold) {
      this.circuitOpen = true;
      this.circuitOpenTime = Date.now();
    }
  }

  // Exposed for testing
  public isCircuitOpen(): boolean {
    return this.circuitOpen;
  }

  public clearCache(): void {
    this.cache.clear();
  }
}
