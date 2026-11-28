# Estado de la migración a Neon

La lectura de la base anterior fue rechazada por Neon con HTTP 402: el proyecto o la cuenta ha excedido su cuota. No fue posible consultar sus tablas ni extraer registros. Este documento no es una exportación de los datos.

Por autorización posterior del usuario, la nueva conexión ya está activa en `.env`. La conexión anterior se conserva en `.env.previous` para intentar recuperarla después. Ambos archivos están excluidos de Git y destinados únicamente al servidor.

Se crearon y verificaron en la nueva base las tablas de la aplicación: `wedding_settings`, `wedding_photos`, `wedding_guests` (incluye `guest_names`), `wedding_sessions` y `wedding_rate_limits`. Se guardó la configuración inicial disponible en el proyecto sin sobrescribir una configuración existente. No se insertaron invitados de ejemplo ni se transfirieron datos de la base anterior.

## Continuar cuando se restablezca el acceso a la base anterior

1. Ejecutar `node scripts/export-database.mjs .env.previous`. Genera el archivo solicitado `backups/<fecha>/base-de-datos-anterior.md` y una copia `database.json`. Incluye todas las tablas públicas y fotografías completas en hexadecimal; no incluye la contraseña de conexión.
2. Antes de importar, conciliar los datos anteriores con los nuevos registros. El importador preparado rechaza claves duplicadas y no combina bases activas automáticamente. La configuración inicial ya ocupa el registro 1 de `wedding_settings`.
3. Si existe una publicación, actualizar también `DATABASE_URL` en el gestor de secretos del alojamiento y reiniciar la aplicación. El cambio local no actualiza el alojamiento remoto.

Los respaldos quedan excluidos de Git porque contienen información privada de invitados, fotos y datos internos de sesiones. La base anterior no se modificó.
