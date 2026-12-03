import { describe, expect, it } from 'vitest';
import { canManageProducts, canViewAdvisor, canViewDashboard } from '@/lib/access';
import { csat, nps } from '@/lib/metrics';
import { rubric, weightedGrade } from '@/lib/rubric';
import { getModulesForRole } from '@/components/carsystem/modules';
describe('Access rules', () => {
  it('guests cannot see Resumen', () => expect(getModulesForRole('guest').map(m => m.to)).not.toContain('/resumen'));
  it('guests cannot see Plan', () => expect(getModulesForRole('guest').map(m => m.to)).not.toContain('/plan'));
  it('advisors can see Resumen and Plan', () => expect(getModulesForRole('advisor').map(m => m.to)).toEqual(expect.arrayContaining(['/resumen', '/plan'])));
  it('administrators can see Resumen and Plan', () => expect(getModulesForRole('admin').map(m => m.to)).toEqual(expect.arrayContaining(['/resumen', '/plan'])));
  it('guests cannot access advisor tools', () => expect(canViewAdvisor('guest')).toBe(false));
  it('advisors can access their panel', () => expect(canViewAdvisor('advisor')).toBe(true));
  it('advisors cannot manage products', () => expect(canManageProducts('advisor')).toBe(false));
  it('advisors cannot access the dashboard', () => expect(canViewDashboard('advisor')).toBe(false));
  it('administrators can manage products', () => expect(canManageProducts('admin')).toBe(true));
  it('administrators can access the dashboard', () => expect(canViewDashboard('admin')).toBe(true));
});
describe('Measurement', () => {
  it('CSAT counts satisfied scores 4 and 5', () => expect(csat([1,3,4,5])).toBe(50));
  it('NPS subtracts detractors from promoters', () => expect(nps([10,9,8,5])).toBe(25));
  it('NPS can be negative', () => expect(nps([0,6,7,10])).toBe(-25));
  it('uses the seven weights in the attachment', () => expect(rubric.map(r => r.weight)).toEqual([15,10,15,15,10,15,20]));
  it('applies a 0 to 5 weighted score', () => expect(weightedGrade([5,0,0,0,0,0,0])).toBe(.75));
});