import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { z } from 'zod';
export const getOperations=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 const [customers,orders,requests,roles,profiles]=await Promise.all([context.supabase.from('cdc_customers').select('*').order('created_at',{ascending:false}),context.supabase.from('cdc_orders').select('*').order('created_at',{ascending:false}),context.supabase.from('cdc_requests').select('*').order('created_at',{ascending:false}),context.supabase.from('user_roles').select('user_id,role'),context.supabase.from('profiles').select('id,display_name')]);
 for(const r of [customers,orders,requests,roles,profiles])if(r.error)throw new Error('No se pudieron consultar tus registros');
 return {customers:customers.data??[],orders:orders.data??[],requests:requests.data??[],roles:roles.data??[],profiles:profiles.data??[],userId:context.userId};
});
const customerSchema=z.object({name:z.string().trim().min(2).max(120),phone:z.string().max(30)});
export const registerCustomer=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(customerSchema).handler(async({data,context})=>{
 const {data:user,error}=await context.supabase.auth.getUser();if(error||!user.user)throw new Error('Sesión inválida');
 const existing=await context.supabase.from('cdc_customers').select('id').eq('user_id',context.userId).maybeSingle();if(existing.data)return existing.data.id;
 const r=await context.supabase.from('cdc_customers').insert({user_id:context.userId,name:data.name,phone:data.phone,email:user.user.email??''}).select('id').single();if(r.error)throw new Error('No se pudo guardar tu perfil');return r.data.id;
});
export const placeOrder=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({items:z.array(z.object({id:z.string(),quantity:z.number().int().min(1).max(99)})).min(1).max(50),delivery:z.enum(['Recoger en tienda','Domicilio']),address:z.string().max(500),payment:z.enum(['Tarjeta / PSE de prueba','Contra entrega de prueba','Crédito B2C de prueba','Crédito B2B de prueba']),key:z.string().uuid()})).handler(async({data,context})=>{
 const r=await context.supabase.rpc('cdc_place_test_order',{_items:data.items,_delivery:data.delivery,_address:data.address,_payment:data.payment,_key:data.key});if(r.error)throw new Error(r.error.message);return r.data;
});
export const createRequest=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({kind:z.enum(['Crédito B2C','Crédito B2B','Asesoría']),provider:z.enum(['Carsystem','Addi','Sistecrédito']),amount:z.number().min(0).max(100000000),detail:z.string().trim().min(5).max(2000)})).handler(async({data,context})=>{
 const c=await context.supabase.from('cdc_customers').select('id').eq('user_id',context.userId).single();if(!c.data)throw new Error('Completa tus datos en Mi portal');
 const r=await context.supabase.from('cdc_requests').insert({...data,customer_id:c.data.id}).select('id').single();if(r.error)throw new Error('No se pudo registrar tu solicitud');return r.data;
});
export const updateOperation=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({type:z.enum(['order','request']),id:z.string().uuid(),status:z.string()})).handler(async({data,context})=>{
 const role=await context.supabase.from('user_roles').select('role').eq('user_id',context.userId);if(!role.data?.some(r=>r.role==='admin'||r.role==='advisor'))throw new Error('Acceso denegado');
 const r=data.type==='order'?await context.supabase.from('cdc_orders').update({status:data.status}).eq('id',data.id).select('id'):await context.supabase.from('cdc_requests').update({status:data.status}).eq('id',data.id).select('id');if(r.error||!r.data?.length)throw new Error('No se pudo actualizar el estado');return true;
});
export const assignAdvisor=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({customerId:z.string().uuid(),advisorId:z.string().uuid().nullable()})).handler(async({data,context})=>{
 const role=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});if(!role.data)throw new Error('Acceso denegado');
 if(data.advisorId){const r=await context.supabase.rpc('has_role',{_user_id:data.advisorId,_role:'advisor'});if(!r.data)throw new Error('Asesor inválido');}
 const r=await context.supabase.from('cdc_customers').update({advisor_id:data.advisorId}).eq('id',data.customerId).select('id');if(r.error||!r.data?.length)throw new Error('No se pudo asignar el asesor');return true;
});
