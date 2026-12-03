> Estado actualizado: flujo e inventario ya activados en el Supabase propio CarSystemDigital. Consulta conexion-supabase.txt. No volver a aplicar la migracion sobre estas tablas existentes.

# Solicitud, cotización y cierre del prototipo

## Alcance

Ruta de cliente: `/app/cotizar`. Bandeja: pestaña **Cotizaciones** en `/app/admin` y `/app/asesor`.
La web académica, pedidos antiguos y cotizaciones antiguas se conservan. Este flujo usa tablas nuevas y existencias de prueba independientes; no cobra, no reserva productos ni modifica `products.stock`.
El catálogo inicial tiene 14 referencias ilustrativas. Los CSV COT-01 e INV-01 y sus 12 referencias no se han recibido. No presentar estos datos como el expediente validado.

## Conexión Supabase y activación

La aplicación ya está configurada para Supabase. Mantener en `.env` local (excluido de Git): `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` y los identificadores del proyecto existentes. La clave pública no otorga permisos administrativos; los usuarios se autentican y las funciones aplican roles y propiedad en PostgreSQL. Este flujo no requiere clave service role.

Aplicar **una sola vez** `supabase/migrations/202612030001_quote_workflow.sql` en el proyecto existente, con un administrador de su base, mediante una migración de Supabase o el editor SQL de su panel. La transacción revierte por completo si algo falla. No reiniciar la base, no volver a ejecutar migraciones históricas y no usar `supabase db reset` sobre el proyecto remoto. Antes de aplicar, guardar respaldo y verificar el proyecto seleccionado.

Para Lovable Cloud: **More → Database → Manage → SQL editor**. El editor ejecuta el SQL directamente sin consumir una conversación con el agente. El consumo de la infraestructura se factura según el plan. Conservar este archivo como registro de lo aplicado: el editor no registra por sí solo una migración en Drizzle. Tras ejecutarlo, comprobar que existen las tres tablas nuevas y notificar el resultado antes de reintentar. Si otro operador ya lo aplicó, no repetirlo. Referencia: https://docs.lovable.dev/features/database#run-sql-queries

Esta migración necesita las tablas existentes `products`, `profiles`, `user_roles`, `auth.users` y `public.has_role`. No es una instalación desde cero. La ruta Supabase registra los cambios hechos localmente con autorización del usuario; `drizzle/` administrado históricamente por Lovable se conserva. No ejecutar `drizzle push` para reemplazar este esquema. Al volver a usar Lovable para esquema, reconciliar el historial de migraciones primero.

Sin la migración la interfaz muestra un aviso de activación pendiente. Subir código a GitHub no aplica SQL ni publica la aplicación. Un proyecto alojado exclusivamente en Lovable Cloud puede no aparecer en la cuenta personal de supabase.com; en ese caso se necesita el acceso de administración del proveedor actual, o planificar una migración con respaldo a otro Supabase. No cambiar URL o claves a otro proyecto sin trasladar datos, autenticación y políticas.

## Recorridos de prueba

Usar cuentas del equipo o jurado y datos ficticios. El alta y asignación de roles se gestionan con las herramientas existentes; la interfaz no permite autoasignarse privilegios.

1. Iniciar sesión como cliente de prueba y abrir `/app/cotizar`.
2. Completar nombre/contacto del equipo, tipo de cliente, canal, marca/línea/año, necesidad, referencias y cantidades. Tratamiento de datos obligatorio; seguimiento independiente y desmarcado. Dejar la lista vacía si no se conoce una referencia.
3. Con referencia y cantidad disponible, recibir precio automático y vigencia de siete días, sin consumir IA. Ver número, fecha, respuesta y total. **Actualizar** recupera el estado guardado incluso después de recargar la página. Las existencias no quedan reservadas.
4. Sin existencias suficientes o sin referencia, se guarda `Pendiente`. Administración abre **Cotizaciones**, asigna un asesor; solo ese asesor y administración pueden leer o modificar la solicitud.
5. El asesor solicita el borrador IA y revisa clasificación/urgencia y texto. No se envían contacto ni nombre al modelo. La IA no fija precio, disponibilidad ni cierre. Sin clave/créditos, queda constancia de indisponibilidad y el asesor continúa manualmente. La solicitud nunca depende de esa llamada para guardarse.
6. El asesor confirma compatibilidad, selecciona referencias disponibles y registra una respuesta. La base calcula el precio desde `products`, registra la primera respuesta y renueva la vigencia. El borrador por sí solo no es una respuesta confirmada.
7. Cerrar **Ganada** solamente desde `Respondida`, vigente y con existencias de prueba suficientes; se descuentan en una transacción. Un segundo cierre idéntico no descuenta de nuevo. Otras transiciones sobre cerradas se rechazan. No se emite factura.
8. Cerrar **Perdida** exige motivo; `Otro` exige explicación. La pérdida no descuenta stock. No se puede ganar después una solicitud cerrada como perdida.
9. Verificar resultado desde **Mis cotizaciones**, volver a consultar existencias y revisar historial de actor/fecha en la bandeja.

## Casos negativos

- Enviar sin autorización o canal, con cantidades cero/negativas/fraccionarias, referencias duplicadas o desconocidas: rechazar.
- Iniciar sesión como otro cliente: no leer datos ajenos ni acceder a la bandeja. Asesor no asignado: no leer ni cerrar esa cotización; asesor no puede asignarse una solicitud.
- Cerrar ganada pendiente o vencida: rechazar. El asesor puede confirmar nuevamente precio y vigencia antes del cierre.
- Dos cotizaciones compiten por las últimas existencias: solo se permite el cierre que tenga stock. Los bloqueos de filas se adquieren en orden de referencia.
- Cambiar el precio del catálogo tras confirmar: el cierre conserva el precio acordado; una nueva confirmación explícita crea un nuevo snapshot auditado.
- Fallo de red tras enviar: reintentar con la misma clave; recuperar la solicitud, no crear otra. No repetir con una clave nueva por error.

## Límites de esta etapa

La respuesta se registra y se consulta en la aplicación; no envía correo/WhatsApp. Consentimiento de seguimiento no activa mensajería. Campañas, baja, máximo dos mensajes, ocho KPI, base de conocimiento completa, datos del expediente y entrega Drive quedan para etapas posteriores. El borrador usa el gateway existente de Lovable y puede consumir sus créditos de IA en ejecución si está configurado, aunque editar el código localmente no consuma créditos del agente. El camino automático con existencias y el manual funcionan sin IA.
