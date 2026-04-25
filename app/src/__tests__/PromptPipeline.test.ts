import { PromptPipeline } from '../core/PromptPipeline';

describe('PromptPipeline', () => {
  let pipeline: PromptPipeline;

  beforeEach(() => {
    pipeline = new PromptPipeline();
  });

  it('should compile a prompt with valid variables', () => {
    pipeline.registerTemplate('greeting', 'Hello {{ name }}, you are {{ age }} years old.');
    const result = pipeline.compilePrompt('greeting', { name: 'Alice', age: 30 });
    expect(result).toBe('Hello Alice, you are 30 years old.');
  });

  it('should ignore missing variables gracefully', () => {
    pipeline.registerTemplate('greeting', 'Hello {{ name }}!');
    const result = pipeline.compilePrompt('greeting', {});
    expect(result).toBe('Hello {{ name }}!');
  });

  it('should throw an error for unregistered templates', () => {
    expect(() => {
      pipeline.compilePrompt('unknown', {});
    }).toThrow('Template with id unknown not found.');
  });

  it('should execute sandboxed effectively', async () => {
    const result = await pipeline.executeSandboxed('run code', { var: 1 });
    expect(result).toBe('Sandboxed result of: run code with context: {"var":1}');
  });
});
