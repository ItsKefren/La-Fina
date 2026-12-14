# La Fina

## Publicar con GitHub Pages

El workflow de `.github/workflows/pages.yml` publica el sitio cada vez que hay cambios en `main`.

1. En GitHub, abre **Settings → Pages** del repositorio y selecciona **GitHub Actions** como origen de publicación.
2. Después de integrar los cambios en `main`, abre **Actions** y espera a que el workflow de Pages termine correctamente.
3. La tienda estará en `https://itskefren.github.io/La-Fina/` y el panel en `https://itskefren.github.io/La-Fina/admin.html`.

## Configuración de Supabase

La estructura de base de datos está en `supabase/schema.sql`. La tabla del catálogo administrable se llama `store_products`, para no alterar una tabla `products` que ya existía en el proyecto.

Si ya configuraste las tablas iniciales, ejecuta el script actualizado `supabase/store_products.sql` desde **SQL Editor → New query** para preparar el catálogo, categorías, disponibilidad, recomendados, promociones de temporada y reseñas moderadas. Es seguro volver a ejecutarlo, conserva los productos y su orden actual y no modifica la tabla antigua `products`.

1. Crea la cuenta del administrador en **Authentication → Users**.
2. Autoriza su UUID insertándolo en `public.admin_users` desde SQL Editor:

   ```sql
   insert into public.admin_users (user_id)
   values ('UUID-DE-LA-CUENTA-ADMIN');
   ```

3. La URL del proyecto y la clave pública `anon`/`publishable` se configuran en `js/supabase-config.js`. Nunca uses la clave `service_role` en el sitio.
4. En Supabase, abre **Authentication → URL Configuration**. Configura **Site URL** como `https://itskefren.github.io/La-Fina/admin.html` y agrega esa misma dirección a **Redirect URLs** para que los enlaces de recuperación regresen al formulario correcto.
5. Inicia sesión en `/admin.html` y pulsa **Importar catálogo actual** para cargar los productos existentes. La importación se puede hacer una sola vez; la tienda sigue mostrando su catálogo estático hasta que existan productos en la base de datos.

El panel permite crear, editar, ordenar y eliminar productos, marcar productos como agotados o recomendados, administrar categorías y promociones temporales, aprobar reseñas y cambiar títulos, textos, dirección, horario y celular de la página principal. Las reseñas de clientes bloquean insultos comunes en el formulario y en la base de datos, sin filtrar calificaciones bajas. Las imágenes se gestionan pegando una URL pública. Después de integrar nuevas funciones, vuelve a ejecutar `supabase/store_products.sql`; no vuelvas a importar el catálogo.
