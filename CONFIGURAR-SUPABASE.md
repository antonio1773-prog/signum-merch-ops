# Sincronización privada con Supabase

1. Confirmá cuál es la cuenta propietaria. En Supabase Auth, invitá a ese correo y verificá que el usuario confirme la invitación. Configurá la URL publicada de la app como Site URL y no habilites inscripciones públicas.
2. Hacé una copia privada de `public.app_state`. Editá una copia de `supabase-schema.sql` con el correo confirmado del dueño y ejecutala en el SQL Editor. No publiques el correo del dueño ni claves de servicio. Para una instalación nueva, el administrador inicializa la fila de estado; la app no crea filas públicamente.
3. Configurá en `supabase-config.js` solo la URL y la clave pública de Supabase (nunca una clave administrativa). La app solicita un enlace por correo para una cuenta existente. Los roles de la demo son vistas de la interfaz y no son permisos en la base.
4. Desde dos dispositivos, comprobá el acceso del dueño y la sincronización de una modificación. Fuera de sesión no debe haber consultas del estado. En primer plano se verifica la versión como máximo una vez por minuto y solo se descarga el estado completo si cambió. Las escrituras comprueban la versión para evitar sobrescrituras concurrentes.
