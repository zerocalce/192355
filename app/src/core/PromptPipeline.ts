export class PromptPipeline {
  private templates: Map<string, string> = new Map();

  public registerTemplate(id: string, template: string): void {
    this.templates.set(id, template);
  }

  public compilePrompt(templateId: string, variables: Record<string, string | number>): string {
    const template = this.templates.get(templateId);
    if (!template) {
      throw new Error(`Template with id ${templateId} not found.`);
    }

    return template.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (match, key) => {
      if (key in variables) {
        return String(variables[key]);
      }
      return match; // Leave unreplaced if not found, or throw an error depending on requirements.
    });
  }

  public async executeSandboxed(prompt: string, context: any): Promise<string> {
    // In a real environment, you'd use something like isolated-vm or Web Workers
    // for true sandboxing. This is a simplified simulation for the requirement.
    return new Promise((resolve) => {
        setTimeout(() => {
             resolve(`Sandboxed result of: ${prompt} with context: ${JSON.stringify(context)}`);
        }, 10);
    });
  }
}
