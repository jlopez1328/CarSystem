import { describe, expect, it } from 'vitest';
import { caseBaseline, caseDerived } from '@/lib/case-baseline';

describe('Verified Carsystem case baseline', () => {
  it('uses a four-hour median, in minutes', () => {
    expect(caseBaseline.responseMedianMinutes).toBe(240);
  });
  it('keeps 52 lost quotations out of 96 and derives 44 closed', () => {
    expect(caseBaseline.quotations).toBe(96);
    expect(caseBaseline.lostQuotations).toBe(52);
    expect(caseDerived.closedQuotations).toBe(44);
    expect(Number((caseDerived.closedQuotations / caseBaseline.quotations * 100).toFixed(1))).toBe(caseBaseline.closingRateReported);
  });
  it('distinguishes recorded from physical inventory', () => {
    expect(caseBaseline.recordedUnits).toBe(284);
    expect(caseBaseline.physicalUnits).toBe(127);
    expect(caseDerived.inventoryGap).toBe(157);
  });
  it('starts automatic responses at zero percent', () => {
    expect(caseBaseline.automaticResponsePercent).toBe(0);
  });
});