import { SecurityGuard } from '../security/SecurityGuard';

describe('SecurityGuard', () => {
  let guard: SecurityGuard;

  beforeEach(() => {
    guard = new SecurityGuard();
  });

  it('should initialize with an empty requestFramePermissions array', () => {
    expect(guard.getPermissions()).toEqual([]);
  });

  it('should validate successfully when empty', () => {
    expect(guard.validatePermissions()).toBe(true);
  });

  it('should throw an error on attempting to mutate the array directly', () => {
    expect(() => {
      (guard.getPermissions() as any).push('unauthorized');
    }).toThrow(/Security Violation/);
  });

  it('should throw an error on attempting to set a property', () => {
    expect(() => {
       (guard.getPermissions() as any)[0] = 'test';
    }).toThrow(/Security Violation/);
  });
});
