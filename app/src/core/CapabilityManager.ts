export interface Capability {
  id: string;
  name: string;
  execute: (context: any) => Promise<any>;
}

export class CapabilityManager {
  private majorCapabilities: Map<string, Capability> = new Map();

  public registerCapability(capability: Capability): void {
    if (this.majorCapabilities.has(capability.id)) {
      throw new Error(`Capability with id ${capability.id} is already registered.`);
    }
    this.majorCapabilities.set(capability.id, capability);
  }

  public unregisterCapability(id: string): void {
    this.majorCapabilities.delete(id);
  }

  public executeCapability(id: string, context: any): Promise<any> {
    const capability = this.majorCapabilities.get(id);
    if (!capability) {
      return Promise.reject(new Error(`Capability with id ${id} not found.`));
    }
    return capability.execute(context);
  }

  public getCapabilities(): Capability[] {
    return Array.from(this.majorCapabilities.values());
  }
}
