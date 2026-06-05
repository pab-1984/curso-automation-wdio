# Troubleshooting: Instalación de Node.js en Windows

Guía para estudiantes con problemas de configuración de Node.js en entornos Windows.

---

## Diagnóstico previo

Antes de elegir una opción, ejecuta estos comandos en PowerShell o CMD para entender el problema:

```powershell
node --version
npm --version
npm config get prefix
echo $env:PATH
```

**Síntomas comunes y su causa:**

| Síntoma | Causa probable |
|---|---|
| `node` no reconocido como comando | Node.js no está en el PATH |
| `npm install` falla con `EACCES` o `EPERM` | Problemas de permisos |
| `npm install -g` falla | Carpeta global sin permisos de escritura |
| Versión incorrecta de Node | Múltiples instalaciones en conflicto |

---

## Opción 1: Solucionar permisos en Windows (rápida)

### Paso 1: Verificar la instalación actual

Abre PowerShell **como Administrador** (clic derecho → "Ejecutar como administrador"):

```powershell
node --version
npm --version
npm config get prefix
```

Anota la ruta que devuelve `npm config get prefix` (por ejemplo: `C:\Users\TuUsuario\AppData\Roaming\npm`).

### Paso 2: Verificar y crear la carpeta de paquetes globales

```powershell
# Verificar si la carpeta existe
Test-Path "$env:APPDATA\npm"

# Si no existe, créala
New-Item -ItemType Directory -Force "$env:APPDATA\npm"
```

### Paso 3: Configurar npm para usar una carpeta con permisos

```powershell
# Crear una carpeta dedicada para paquetes globales de npm
New-Item -ItemType Directory -Force "C:\npm-global"

# Configurar npm para usar esa carpeta
npm config set prefix "C:\npm-global"

# Verificar el cambio
npm config get prefix
```

### Paso 4: Agregar la nueva carpeta al PATH

```powershell
# Agregar al PATH del usuario (persiste después de reiniciar)
$currentPath = [Environment]::GetEnvironmentVariable("PATH", "User")
$newPath = $currentPath + ";C:\npm-global"
[Environment]::SetEnvironmentVariable("PATH", $newPath, "User")
```

Cierra y vuelve a abrir PowerShell, luego verifica:

```powershell
echo $env:PATH
npm install -g <paquete>   # Prueba instalar algo
```

### Paso 5: Si sigue fallando — Reinstalar Node.js como Administrador

1. Desinstala Node.js desde "Agregar o quitar programas"
2. Descarga el instalador desde [https://nodejs.org](https://nodejs.org) (versión LTS)
3. Clic derecho en el `.msi` → **"Ejecutar como administrador"**
4. Durante la instalación, asegúrate de marcar **"Add to PATH"**
5. Elige una ruta de instalación fuera de `Program Files` si es posible, por ejemplo: `C:\nodejs`

### Paso 6: Verificar instalación limpia

Abre una nueva PowerShell (no como admin):

```powershell
node --version
npm --version
npm install -g nodemon   # Prueba de instalación global
nodemon --version
```

### Solución de problemas específicos

**Error: `EPERM: operation not permitted`**
```powershell
# Tomar posesión de la carpeta npm
takeown /F "$env:APPDATA\npm" /R /D Y
icacls "$env:APPDATA\npm" /grant "$env:USERNAME:(OI)(CI)F" /T
```

**Error: `ENOENT: no such file or directory`**
```powershell
# Recrear estructura de carpetas
New-Item -ItemType Directory -Force "$env:APPDATA\npm"
New-Item -ItemType Directory -Force "$env:APPDATA\npm-cache"
npm config set cache "$env:APPDATA\npm-cache"
```

---

## Opción 2: NVM-Windows (recomendada para desarrollo)

NVM (Node Version Manager) permite instalar y cambiar entre múltiples versiones de Node.js sin conflictos.

### Paso 1: Desinstalar Node.js existente (IMPORTANTE)

Antes de instalar nvm-windows, **debes desinstalar Node.js**:

1. Ve a "Configuración" → "Aplicaciones" → busca "Node.js"
2. Desinstálalo
3. Elimina manualmente las carpetas residuales:

```powershell
# Eliminar carpetas residuales (si existen)
Remove-Item -Recurse -Force "C:\Program Files\nodejs" -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force "$env:APPDATA\npm" -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force "$env:APPDATA\nvm" -ErrorAction SilentlyContinue
```

4. Limpia el PATH: Ve a "Editar las variables de entorno del sistema" y elimina cualquier entrada relacionada con Node.js.

### Paso 2: Descargar e instalar nvm-windows

1. Ve a: [https://github.com/coreybutler/nvm-windows/releases](https://github.com/coreybutler/nvm-windows/releases)
2. Descarga el archivo `nvm-setup.exe` de la última versión
3. Ejecuta el instalador **como Administrador**
4. Acepta las rutas por defecto:
   - NVM home: `C:\Users\TuUsuario\AppData\Roaming\nvm`
   - Symlink de Node: `C:\Program Files\nodejs`

### Paso 3: Verificar la instalación de nvm

Abre una **nueva** PowerShell:

```powershell
nvm version
```

Debería mostrar la versión de nvm (ejemplo: `1.1.12`).

### Paso 4: Instalar Node.js con nvm

```powershell
# Ver versiones disponibles
nvm list available

# Instalar la versión LTS más reciente (recomendada)
nvm install lts

# O instalar una versión específica
nvm install 20.11.0

# Ver versiones instaladas
nvm list

# Activar una versión
nvm use 20.11.0
```

**Nota:** `nvm use` requiere PowerShell como Administrador la primera vez.

### Paso 5: Verificar y establecer versión por defecto

```powershell
# Verificar versión activa
node --version
npm --version

# Instalar paquetes globales en la versión activa
npm install -g nodemon
npm install -g @wdio/cli   # Para el curso
```

### Paso 6: Flujo de trabajo diario con nvm

```powershell
# Ver qué versión está activa
nvm current

# Cambiar a otra versión
nvm use 18.19.0

# Instalar versión adicional
nvm install 22

# Desinstalar una versión
nvm uninstall 16.20.0
```

### Solución de problemas con nvm-windows

**Error: `nvm` no reconocido como comando**
```powershell
# Verificar que nvm está en el PATH
$env:PATH -split ";" | Where-Object { $_ -like "*nvm*" }

# Si no aparece, agregar manualmente
$nvmPath = "$env:APPDATA\nvm"
[Environment]::SetEnvironmentVariable("PATH", "$env:PATH;$nvmPath", "User")
```

**Error al ejecutar `nvm use` — acceso denegado**
- Ejecuta PowerShell como Administrador
- O configura la Política de Ejecución:
```powershell
Set-ExecutionPolicy RemoteSigned -Scope CurrentUser
```

**Los paquetes globales desaparecen al cambiar versión**
- Esto es normal. Cada versión de Node tiene su propia carpeta global
- Reinstala los paquetes globales después de cambiar de versión:
```powershell
nvm use 20.11.0
npm install -g nodemon @wdio/cli
```

---

## Opción 3: Docker (recomendada para entornos educativos)

Docker garantiza que todos los estudiantes trabajen en el mismo entorno, eliminando problemas de permisos y configuración local.

### Paso 1: Instalar Docker Desktop

1. Ve a [https://docs.docker.com/desktop/install/windows-install/](https://docs.docker.com/desktop/install/windows-install/)
2. Descarga **Docker Desktop for Windows**
3. Requisitos del sistema:
   - Windows 10/11 de 64 bits
   - Virtualización habilitada en BIOS
   - WSL 2 (Docker lo instala automáticamente)

4. Ejecuta el instalador y reinicia cuando se solicite

### Paso 2: Verificar Docker

```powershell
docker --version
docker compose version
docker run hello-world
```

### Paso 3: Crear el entorno del proyecto

Crea un archivo `Dockerfile` en la raíz del proyecto:

```dockerfile
FROM node:20-alpine

WORKDIR /app

# Instalar dependencias del sistema necesarias para WDIO/Chromium
RUN apk add --no-cache \
    chromium \
    nss \
    freetype \
    harfbuzz \
    ca-certificates \
    ttf-freefont

# Variables de entorno para Chromium en Docker
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true
ENV CHROMIUM_PATH=/usr/bin/chromium-browser

COPY package*.json ./
RUN npm install

COPY . .

CMD ["npm", "test"]
```

### Paso 4: Crear `docker-compose.yml`

```yaml
version: '3.8'

services:
  wdio:
    build: .
    volumes:
      - .:/app
      - /app/node_modules   # Evita sobreescribir node_modules del container
    environment:
      - NODE_ENV=test
    working_dir: /app

  # Opcional: Selenium Grid para pruebas con browser real
  selenium:
    image: selenium/standalone-chrome:latest
    ports:
      - "4444:4444"
      - "7900:7900"   # VNC para ver el browser
    shm_size: 2gb
```

### Paso 5: Inicializar el proyecto con Docker

```powershell
# Construir la imagen
docker compose build

# Instalar dependencias (dentro del container)
docker compose run --rm wdio npm install

# Ejecutar tests
docker compose run --rm wdio npm test
```

### Paso 6: Flujo de trabajo con Docker (uso diario)

```powershell
# Ejecutar un comando npm dentro del container
docker compose run --rm wdio npm run test

# Abrir una terminal interactiva en el container
docker compose run --rm wdio sh

# Ver logs
docker compose logs -f

# Detener todos los containers
docker compose down

# Reconstruir imagen después de cambiar Dockerfile
docker compose build --no-cache
```

### Paso 7: Configurar WDIO para Docker + Selenium Grid

En `wdio.conf.js`, configura la conexión a Selenium Grid:

```javascript
export const config = {
  runner: 'local',
  
  // Conectar al Selenium Grid del docker-compose
  hostname: 'selenium',
  port: 4444,
  path: '/wd/hub',
  
  capabilities: [{
    browserName: 'chrome',
    'goog:chromeOptions': {
      args: [
        '--no-sandbox',
        '--disable-dev-shm-usage',
        '--headless',        // Remover para ver el browser en VNC
        '--disable-gpu',
      ]
    }
  }],
  
  // resto de tu configuración...
};
```

### Ver el browser en tiempo real (VNC)

Con el `docker-compose.yml` configurado, accede al VNC en:
- URL: `http://localhost:7900`
- Password: `secret`

### Solución de problemas con Docker

**Error: `Cannot connect to the Docker daemon`**
```powershell
# Verificar que Docker Desktop esté corriendo
docker info

# Reiniciar Docker Desktop desde la barra de tareas
```

**Error: `port is already allocated`**
```powershell
# Ver qué proceso usa el puerto
netstat -ano | findstr :4444

# O cambiar el puerto en docker-compose.yml
ports:
  - "4445:4444"
```

**Los cambios en archivos no se reflejan en el container**
```powershell
# Verificar que el volumen está montado correctamente
docker compose run --rm wdio ls -la

# Reconstruir sin caché
docker compose down
docker compose build --no-cache
docker compose up
```

**Error de memoria insuficiente en Chrome**
```yaml
# Agregar en docker-compose.yml bajo el servicio selenium:
shm_size: '2gb'
```

---

## Tabla comparativa

| Criterio | Opción 1: Permisos | Opción 2: NVM | Opción 3: Docker |
|---|---|---|---|
| Tiempo de setup | 10-15 min | 20-30 min | 30-45 min |
| Dificultad | Baja | Media | Media-Alta |
| Consistencia entre equipos | Baja | Media | Alta |
| Problemas futuros | Posibles | Pocos | Mínimos |
| Skill adicional aprendida | Ninguna | Gestión de versiones | Containers |
| Recomendado para | Solución rápida | Desarrolladores | Educación/Equipos |

---

## Comandos de verificación final

Después de aplicar cualquier opción, verifica que todo funciona:

```powershell
# Verificación básica
node --version        # Debe mostrar v18.x o v20.x
npm --version         # Debe mostrar 9.x o 10.x

# Verificación de permisos
npm install -g nodemon
nodemon --version

# Verificación del proyecto WDIO
cd C:\ruta\del\proyecto
npm install
npx wdio --version
```

---

## Recursos adicionales

- Node.js oficial: https://nodejs.org
- nvm-windows: https://github.com/coreybutler/nvm-windows
- Docker Desktop: https://docs.docker.com/desktop/
- WebdriverIO docs: https://webdriver.io/docs/gettingstarted
