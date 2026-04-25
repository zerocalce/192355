import { CapabilityManager, Capability } from '../core/CapabilityManager';

describe('CapabilityManager', () => {
  let manager: CapabilityManager;

  beforeEach(() => {
    manager = new CapabilityManager();
    jest.clearAllMocks();
  });

  it('should register and retrieve a capability', () => {
    const mockCapability: Capability = {
      id: 'test-cap',
      name: 'Test Capability',
      execute: jest.fn().mockReturnValue(Promise.resolve('success')),
    };
    manager.registerCapability(mockCapability);
    const caps = manager.getCapabilities();
    expect(caps).toHaveLength(1);
    expect(caps[0].id).toBe('test-cap');
  });

  it('should prevent registering duplicate capabilities', () => {
    const mockCapability: Capability = {
      id: 'test-cap',
      name: 'Test Capability',
      execute: jest.fn().mockReturnValue(Promise.resolve('success')),
    };
    manager.registerCapability(mockCapability);
    expect(() => {
      manager.registerCapability(mockCapability);
    }).toThrow('Capability with id test-cap is already registered.');
  });

  it('should execute a registered capability', async () => {
    const executeMock = jest.fn().mockResolvedValue('success');
    const mockCapability: Capability = {
      id: 'test-cap',
      name: 'Test Capability',
      execute: executeMock,
    };
    manager.registerCapability(mockCapability);
    const result = await manager.executeCapability('test-cap', { data: 123 });
    expect(result).toBe('success');
    expect(executeMock).toHaveBeenCalledWith({ data: 123 });
  });

  it('should throw an error when executing an unknown capability', async () => {
    await expect(manager.executeCapability('unknown', {})).rejects.toThrow('Capability with id unknown not found.');
  });

  it('should unregister a capability', () => {
      const mockCapability: Capability = {
        id: 'test-cap',
        name: 'Test Capability',
        execute: jest.fn().mockReturnValue(Promise.resolve('success')),
      };
      manager.registerCapability(mockCapability);
      manager.unregisterCapability('test-cap');
      expect(manager.getCapabilities()).toHaveLength(0);
  });
});
