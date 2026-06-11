import { intentDetector } from '../intents/detector';

describe('Chatbot Intent Detection Engine', () => {
  
  test('should detect HELP intent for greetings and menu commands', () => {
    const result = intentDetector.detect('Help me with options');
    expect(result.intent).toBe('HELP');
    expect(result.confidence).toBeGreaterThan(0.35);
  });

  test('should detect FD_COMPARE and extract bank entities', () => {
    const result = intentDetector.detect('Compare Unity and Suryoday side by side');
    expect(result.intent).toBe('FD_COMPARE');
    expect(result.entities.banks).toContain('unity_sfb');
    expect(result.entities.banks).toContain('suryoday_sfb');
  });

  test('should detect FD_CALCULATOR and extract numerical parameters', () => {
    const result = intentDetector.detect('Calculate return for 200000 at 8% for 18 months');
    expect(result.intent).toBe('FD_CALCULATOR');
    expect(result.entities.amount).toBe(200000);
    expect(result.entities.rate).toBe(8);
    expect(result.entities.tenureMonths).toBe(18);
  });

  test('should detect TOTAL_INVESTMENT intent', () => {
    const result = intentDetector.detect('What is my total invested principal?');
    expect(result.intent).toBe('TOTAL_INVESTMENT');
  });

  test('should detect PORTFOLIO_DETAILS intent', () => {
    const result = intentDetector.detect('Show my active portfolio details');
    expect(result.intent).toBe('PORTFOLIO_DETAILS');
  });

  test('should trigger FALLBACK for unrecognizable queries', () => {
    const result = intentDetector.detect('What is the weather in Delhi today?');
    expect(result.intent).toBe('FALLBACK');
    expect(result.confidence).toBe(0);
  });
});
