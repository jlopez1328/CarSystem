import { createFileRoute } from '@tanstack/react-router';
import { AppLogin } from '@/components/cdc-app/AppLogin';
import { cdcHead } from '@/lib/cdc-head';
export const Route=createFileRoute('/app/acceso')({validateSearch:(s:Record<string,unknown>):{perfil?:string}=>s['perfil']==='asesor'?{perfil:'asesor'}:{},head:()=>cdcHead('Acceso a la App','Acceso seguro para clientes, asesores comerciales y administradores CDC.'),component:Access});
function Access(){const {perfil}=Route.useSearch();return <AppLogin perfil={perfil??'cliente'}/>;}
