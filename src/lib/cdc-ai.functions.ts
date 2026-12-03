import { createServerFn } from '@tanstack/react-start';
import { getCatalog } from './catalog.functions';
import { z } from 'zod';
export const askCdc=createServerFn({method:'POST'}).inputValidator(z.object({messages:z.array(z.object({role:z.enum(['user','assistant']),content:z.string().min(1).max(4000)})).min(1).max(20)})).handler(async({data})=>{
 const catalog=await getCatalog();const {answerCdc}=await import('./cdc-ai/chat.server');return answerCdc(data.messages,catalog.map(({name,brand,cars,price,stock})=>({name,brand,cars,price,stock})));
});
