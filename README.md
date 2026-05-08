# Lista de Tareas (Diario)

Pequeña aplicación web con HTML, Bootstrap y JavaScript que guarda tareas por fecha en `localStorage`.

Instrucciones:

1. Abrir `index.html` en el navegador.
2. Usar el selector de fecha para navegar día a día.
3. Añadir tareas con categoría: Urgente / Importante / No importante.
4. Marcar tareas como completadas con la casilla, o eliminarlas.
5. Presionar "Ver" en Resumen mensual para ver conteo diario del mes.

Nuevas funciones añadidas:

- Filtro por categoría en la lista de tareas (Todas/Urgente/Importante/No importante).
- Botón "Exportar mes CSV" para descargar un CSV con todas las tareas del mes seleccionado.

Funciones añadidas recientemente:

- Filtro por estado (`Estado: Todas / Incompletas / Completadas`) en la lista de tareas.
- Botón `Exportar día CSV` para descargar un CSV con las tareas del día seleccionado.

Vista calendario:

- Se añadió una vista calendario mensual en la barra lateral.
- Haz clic en un día del calendario para ver y editar las tareas de ese día.
- Usa las flechas del calendario para navegar entre meses.

Panel de administrador:

- Botón `Admin` en la cabecera abre el login de administrador.
- Usuario y contraseña iniciales por defecto:
- Usuario: `maximo2023`
- Contraseña: `losmercenarios2023`
- Cámbialas desde el panel de administrador después de entrar.
- Acciones del panel: `Exportar todo (CSV)`, `Eliminar todos los datos`, y `Cambiar contraseña`.

Nota: Este panel y la contraseña se almacenan localmente en el navegador (localStorage). No es seguro para uso público sin un backend.

Integración con jsonbin.io (opción mínima):

- En el panel de administrador puedes pegar tu `X-Master-Key` de jsonbin.io y opcionalmente un `Bin ID`.
- Acciones disponibles: `Crear bin`, `Guardar remoto`, `Cargar remoto`, `Migrar local→remoto`.
- Al crear un bin se mostrará el `Bin ID` que luego puedes usar para futuras operaciones.
- Los datos se guardan/leen desde jsonbin.io y también se mantienen localmente en `localStorage`.

Pasos rápidos:
1. Crea una cuenta gratuita en https://jsonbin.io/ y copia tu `X-Master-Key`.
2. Abre el `Admin` en la app y pega la clave.
3. Usa `Crear bin` para crear un bin nuevo, o pega un `Bin ID` existente.
4. Usa `Migrar local→remoto` para copiar tus datos actuales al bin.

Subir a GitHub y desplegar en Netlify
----------------------------------

1) Preparar y subir a GitHub

- En la carpeta del proyecto hay un script `deploy_to_github.ps1` que inicializa git, hace commit y empuja a un `remote` que tú le indiques.
- Pasos manuales rápidos:
	- Crea un repositorio en GitHub (sin README ni .git) y copia la URL (https://github.com/tu_usuario/tu_repo.git).
	- En PowerShell en la carpeta del proyecto ejecuta:

```powershell
./deploy_to_github.ps1 -RemoteUrl 'https://github.com/tu_usuario/tu_repo.git'
```

2) Desplegar en Netlify

- Opción A (desde Netlify web):
	- Ve a https://app.netlify.com, crea un nuevo sitio y conéctalo al repositorio de GitHub que acabas de subir. Netlify desplegará automáticamente.

- Opción B (desde CLI):
	- Instala Netlify CLI si quieres desplegar desde tu máquina: `npm install -g netlify-cli`.
	- Hay un script `deploy_netlify.ps1` que usa `netlify` si está instalado. Ejemplo:

```powershell
# Despliegue interactivo (elige o crea un site)
.
\deploy_netlify.ps1

# Despliegue directo a un site existente (requiere site id y token opcional)
.\deploy_netlify.ps1 -SiteId '<NETLIFY_SITE_ID>' -AuthToken '<NETLIFY_AUTH_TOKEN>'
```

Notas:
- He añadido `.gitignore`, `netlify.toml` y scripts `deploy_to_github.ps1` y `deploy_netlify.ps1` en el repositorio.
- Netlify funcionará directamente con el repositorio GitHub (recomendado) o con Netlify CLI.

Archivos creados:

- [index.html](index.html)
- [script.js](script.js)
- [styles.css](styles.css)
