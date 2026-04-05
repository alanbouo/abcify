import { IssueCollector } from '../src/ir/IssueCollector';
import { ValidationIssue } from '../src/types';

describe('IssueCollector', () => {
  let collector: IssueCollector;

  beforeEach(() => {
    collector = new IssueCollector();
  });

  it('should collect warnings', () => {
    collector.warn('Test warning', { measure: 1, voice: 0 }, 'TEST_WARN');

    const issues = collector.getIssues();
    expect(issues.length).toBe(1);
    expect(issues[0].severity).toBe('warning');
    expect(issues[0].message).toBe('Test warning');
    expect(issues[0].code).toBe('TEST_WARN');
    expect(issues[0].location?.measure).toBe(1);
  });

  it('should collect errors', () => {
    collector.error('Test error', { measure: 2 }, 'TEST_ERROR');

    const issues = collector.getIssues();
    expect(issues.length).toBe(1);
    expect(issues[0].severity).toBe('error');
    expect(issues[0].message).toBe('Test error');
  });

  it('should detect if errors exist', () => {
    collector.warn('Just a warning');
    expect(collector.hasErrors()).toBe(false);

    collector.error('An error');
    expect(collector.hasErrors()).toBe(true);
  });

  it('should clear all issues', () => {
    collector.warn('Warning 1');
    collector.error('Error 1');
    expect(collector.getIssues().length).toBe(2);

    collector.clear();
    expect(collector.getIssues().length).toBe(0);
    expect(collector.hasErrors()).toBe(false);
  });

  it('should return a copy of issues array', () => {
    collector.warn('Warning');
    const issues1 = collector.getIssues();
    const issues2 = collector.getIssues();

    expect(issues1).toEqual(issues2);
    expect(issues1).not.toBe(issues2); // Different array references
  });

  it('should handle issues without location', () => {
    collector.warn('Global warning');

    const issues = collector.getIssues();
    expect(issues[0].location).toBeUndefined();
  });

  it('should handle multiple issues', () => {
    collector.warn('Warning 1', { measure: 1 });
    collector.warn('Warning 2', { measure: 2 });
    collector.error('Error 1', { measure: 3 });

    const issues = collector.getIssues();
    expect(issues.length).toBe(3);
    expect(issues.filter(i => i.severity === 'warning').length).toBe(2);
    expect(issues.filter(i => i.severity === 'error').length).toBe(1);
  });
});
