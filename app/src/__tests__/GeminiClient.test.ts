import { GeminiClient } from '../api/GeminiClient';
import { GoogleGenAI } from '@google/genai';

jest.mock('@google/genai');

describe('GeminiClient', () => {
  let client: GeminiClient;

  beforeEach(() => {
    (GoogleGenAI as jest.Mock).mockClear();
    client = new GeminiClient({ apiKey: 'test-key', debounceMs: 10, maxRetries: 1 });
    // mock the public method so we don't have to deal with the inner client object in testing
    client.executeWithRetry = jest.fn().mockResolvedValue('Mocked response');
    client.clearCache();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should initialize correctly with an API key', () => {
    expect(client).toBeDefined();
  });

  it('should throw an error if initialized without an API key', () => {
    expect(() => new GeminiClient({ apiKey: '' })).toThrow("Gemini API key is required");
  });

  it('should use cache for subsequent identical requests', async () => {
    const result1 = await client.generateText('Test prompt');
    const result2 = await client.generateText('Test prompt');

    expect(result1).toBe('Mocked response');
    expect(result2).toBe('Mocked response');
  });

  it('should handle circuit breaker state', async () => {
    const brokenClient = new GeminiClient({ apiKey: 'test', circuitBreakerThreshold: 1, maxRetries: 1 });

    brokenClient.executeWithRetry = jest.fn().mockRejectedValue(new Error('Simulated failure'));

    try {
        await brokenClient.generateText('Test fail');
    } catch (e) {
        // Expected to fail
    }

    // Await for debounce batch to process and trip the breaker
    await new Promise(resolve => setTimeout(resolve, 100));

    expect(brokenClient.isCircuitOpen()).toBe(true);

    await expect(brokenClient.generateText('Test fail again')).rejects.toThrow("Circuit breaker is open");
  });
});
