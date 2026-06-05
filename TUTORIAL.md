# Tutorial: Configuración del proyecto de testing automatizado

## Requisitos previos

Antes de empezar, verificar que tengas instalado:

| Herramienta | Versión mínima | Cómo verificar |
|-------------|----------------|----------------|
| Node.js     | 18 o superior  | `node --version` |
| npm         | 8 o superior   | `npm --version` |
| Google Chrome | última versión | abrir Chrome → Ayuda → Acerca de |

> **Importante**: la versión del paquete `chromedriver` debe coincidir con la versión mayor de tu Chrome instalado.
> Si tenés Chrome 148, instalá `chromedriver@^148`. Si tenés Chrome 149, instalá `chromedriver@^149`.

---

## Paso 1: Crear la carpeta del proyecto

Abrí una terminal y ejecutá:

```bash
mkdir wdio-curso
cd wdio-curso
```

---

## Paso 2: Inicializar el proyecto Node.js

```bash
npm init -y
```

Esto crea el archivo `package.json` con la configuración base del proyecto.

---

## Paso 3: Crear la estructura de carpetas

```bash
mkdir -p test/specs
mkdir -p test/pageobjects
mkdir -p test/data
```

La estructura final del proyecto debe quedar así:

```
wdio-curso/
├── package.json
├── wdio.conf.js          (lo creamos en el paso 5)
└── test/
    ├── data/
    │   ├── users.js      (credenciales de prueba)
    │   └── products.js   (datos de productos)
    ├── pageobjects/
    │   ├── base.page.js
    │   ├── login.page.js
    │   ├── search.page.js
    │   ├── product.page.js
    │   └── cart.page.js
    └── specs/
        ├── login.spec.js
        ├── search.spec.js
        ├── product.spec.js
        └── cart.spec.js
```

---

## Paso 4: Instalar las dependencias

```bash
npm install --save-dev \
  @wdio/cli \
  @wdio/local-runner \
  @wdio/mocha-framework \
  @wdio/spec-reporter \
  wdio-chromedriver-service \
  chromedriver@^148
```

> Reemplazá `chromedriver@^148` con la versión mayor de tu Chrome.
> Por ejemplo, si tenés Chrome 149: `chromedriver@^149`

### ¿Para qué sirve cada paquete?

| Paquete | Función |
|--------|---------|
| `@wdio/cli` | Línea de comandos de WebdriverIO (`wdio`) |
| `@wdio/local-runner` | Corre los tests en la máquina local |
| `@wdio/mocha-framework` | Integración con el framework Mocha (`describe`, `it`) |
| `@wdio/spec-reporter` | Muestra los resultados en la terminal |
| `wdio-chromedriver-service` | Inicia y detiene ChromeDriver automáticamente |
| `chromedriver` | El driver que conecta WebdriverIO con Chrome |

---

## Paso 5: Crear el archivo de configuración

Crear el archivo `wdio.conf.js` en la raíz del proyecto con este contenido:

```javascript
exports.config = {
    runner: 'local',

    specs: ['./test/specs/**/*.spec.js'],
    exclude: [],

    maxInstances: 1,

    capabilities: [{
        browserName: 'chrome',
        'goog:chromeOptions': {
            args: [
                // '--headless',      // descomentar para correr sin abrir el browser
                // '--disable-gpu',
                '--window-size=1280,800'
            ]
        }
    }],

    logLevel: 'warn',
    bail: 0,

    baseUrl: 'https://opencart.abstracta.us',

    waitforTimeout: 10000,
    connectionRetryTimeout: 120000,
    connectionRetryCount: 3,

    services: ['chromedriver'],

    framework: 'mocha',
    reporters: ['spec'],

    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
}
```

---

## Paso 6: Agregar scripts al package.json

Abrir `package.json` y reemplazar la sección `"scripts"` con:

```json
"scripts": {
  "test": "wdio run wdio.conf.js",
  "test:login": "wdio run wdio.conf.js --spec test/specs/login.spec.js",
  "test:search": "wdio run wdio.conf.js --spec test/specs/search.spec.js",
  "test:product": "wdio run wdio.conf.js --spec test/specs/product.spec.js",
  "test:cart": "wdio run wdio.conf.js --spec test/specs/cart.spec.js"
}
```

---

## Paso 7: Crear los archivos de datos de prueba

**`test/data/users.js`**

```javascript
const users = {
    valid: {
        email: 'tu-email@ejemplo.com',   // reemplazar con el email registrado
        password: 'TuPassword123!'       // reemplazar con tu password
    },
    invalid: {
        email: 'usuario.inexistente@ejemplo.com',
        password: 'passwordIncorrecta'
    }
}

module.exports = users
```

> Para que los tests de login funcionen, primero hay que registrar un usuario en:
> https://opencart.abstracta.us/index.php?route=account/register

**`test/data/products.js`**

```javascript
const products = {
    macbook: {
        name: 'MacBook',
        searchTerm: 'macbook',
        id: '43'
    },
    iphone: {
        name: 'iPhone',
        searchTerm: 'iphone',
        id: '40'
    }
}

module.exports = products
```

---

## Paso 8: Verificar que todo funciona

Correr el primer test de búsqueda (no requiere login):

```bash
npm run test:search
```

Si la configuración es correcta, deberías ver algo así en la terminal:

```
Execution of 1 workers started at ...

[chrome 148.x.x windows #0-0] Busqueda de productos
[chrome 148.x.x windows #0-0]    ✓ deberia mostrar resultados al buscar desde el header
[chrome 148.x.x windows #0-0]    ✓ deberia mostrar productos que coincidan con el termino buscado
[chrome 148.x.x windows #0-0]    ✓ deberia mostrar mensaje cuando no hay resultados
[chrome 148.x.x windows #0-0]    ✓ deberia navegar al detalle del producto al hacer click en el nombre

[chrome 148.x.x windows #0-0] 4 passing (5.5s)

Spec Files:   1 passed, 1 total (100% completed)
```

---

## Errores comunes y soluciones

### "This version of ChromeDriver only supports Chrome version X"

La versión del paquete `chromedriver` no coincide con Chrome instalado.

```bash
# 1. Ver la versión de Chrome instalado en Windows
reg query "HKEY_CURRENT_USER\Software\Google\Chrome\BLBeacon" /v version

# 2. Instalar el chromedriver que corresponde (ejemplo para Chrome 148)
npm install --save-dev chromedriver@^148
```

### "element wasn't found" en algún selector

El selector CSS del Page Object no coincide con el HTML del sitio.
Pasos para diagnosticar:
1. Abrir Chrome en la URL del test
2. Presionar `F12` para abrir DevTools
3. En la pestaña **Console**, tipear: `$$('.selector-a-verificar')`
4. Si devuelve `[]`, el selector es incorrecto

### Los tests de login fallan con credenciales válidas

Asegurarse de que el usuario está registrado en el sitio y que las credenciales en `test/data/users.js` son correctas.

---

## Conceptos clave del proyecto

### Page Object Model (POM)

Cada página del sitio tiene su propio archivo en `test/pageobjects/`. Esto separa los **selectores y acciones** de los **casos de prueba**.

```
test/specs/login.spec.js   →  CASOS DE PRUEBA  (el qué)
test/pageobjects/login.page.js  →  PAGE OBJECT  (el cómo)
```

### Convención de nombres

| Archivo | Ejemplo |
|---------|---------|
| Page Objects | `login.page.js` |
| Specs | `login.spec.js` |
| Datos de prueba | `users.js`, `products.js` |

### Selector recomendado en WebdriverIO

```javascript
// por ID (más estable)
$('#input-email')

// por atributo
$('input[name="search"]')

// por clase + tag
$('button.btn-primary')

// por texto (más frágil, evitar si es posible)
$('=Add to Cart')
```
