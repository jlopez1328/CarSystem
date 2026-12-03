import { describe, expect, it } from 'vitest';
import { canAccessOperations, salesSummary } from '@/lib/cdc-app';
describe('CDC App permissions',()=>{
 it('customers cannot view commercial operations',()=>expect(canAccessOperations('guest')).toBe(false));
 it('advisors can view assigned operations',()=>expect(canAccessOperations('advisor')).toBe(true));
 it('administrators can view all operations',()=>expect(canAccessOperations('admin')).toBe(true));
});
describe('Test sales',()=>{
 it('excludes canceled orders from sales',()=>expect(salesSummary([{total:100,status:'Entregado'},{total:200,status:'Cancelado'}])).toEqual({count:1,total:100,delivered:1}));
 it('includes pending orders as test sales',()=>expect(salesSummary([{total:145000,status:'Recibido'},{total:32000,status:'En preparación'}])).toEqual({count:2,total:177000,delivered:0}));
});