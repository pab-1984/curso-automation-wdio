# Tutorial: Page Object Model y funciones básicas de WebdriverIO

## ¿Qué es el Page Object Model?

El Page Object Model (POM) es un patrón de diseño que organiza el código de testing en dos capas separadas:

```
┌─────────────────────────────────────────────────────┐
│  SPECS  (test/specs/)                               │
│  "¿Qué debe hacer la app?"                          │
│  login.spec.js → "el usuario se loguea exitosamente"│
└────────────────────┬────────────────────────────────┘
                     │ usa
┌────────────────────▼────────────────────────────────┐
│  PAGE OBJECTS  (test/pageobjects/)                  │
│  "¿Cómo interactuar con la página?"                 │
│  login.page.js → selectores + acciones del login    │
└─────────────────────────────────────────────────────┘
```

### ¿Por qué usarlo?

Imaginá que el botón de login cambia su selector. **Sin POM** tenés que buscar y cambiar ese selector en cada test que lo use. **Con POM** lo cambiás en un solo lugar.

**Sin POM** — el selector está repetido en cada test:
```javascript
// test A
await $('input[value="Login"]').click()

// test B
await $('input[value="Login"]').click()

// test C
await $('input[value="Login"]').click()
```

**Con POM** — el selector vive en un solo lugar:
```javascript
// login.page.js
get btnLogin() { return $('input[value="Login"]') }

// tests A, B y C usan LoginPage.btnLogin.click()
```

---

## Estructura de un Page Object

Un Page Object tiene dos partes: **getters** (los elementos) y **métodos** (las acciones).

```javascript
// test/pageobjects/login.page.js

const BasePage = require('./base.page')

class LoginPage {

    // ─── GETTERS: definen los elementos de la página ───────────────

    get inputEmail()    { return $('#input-email') }
    get inputPassword() { return $('#input-password') }
    get btnLogin()      { return $('input[type="submit"][value="Login"]') }
    get alertDanger()   { return $('.alert-danger') }

    // ─── MÉTODOS: definen las acciones que se pueden hacer ─────────

    async login(email, password) {
        await this.inputEmail.setValue(email)
        await this.inputPassword.setValue(password)
        await this.btnLogin.click()
    }

    async open() {
        return BasePage.open('/index.php?route=account/login')
    }
}

// exportar una instancia (no la clase)
module.exports = new LoginPage()
```

### ¿Por qué usar `get` en lugar de variables normales?

```javascript
// ❌ variable — el elemento se busca UNA sola vez al cargar el archivo
this.btnLogin = $('input[value="Login"]')

// ✅ getter — el elemento se busca CADA VEZ que se accede
get btnLogin() { return $('input[value="Login"]') }
```

Con un getter, si la página recarga o navega, el elemento se vuelve a buscar en el DOM actual. Con una variable, podría quedar apuntando a un elemento que ya no existe.

---

## Cómo se usa un Page Object en un test

```javascript
// test/specs/login.spec.js

const LoginPage = require('../pageobjects/login.page')

describe('Login', () => {

    beforeEach(async () => {
        await LoginPage.open()              // navega a la página
    })

    it('deberia loguearse correctamente', async () => {
        await LoginPage.login('user@test.com', 'password123')

        const url = await browser.getUrl()
        expect(url).toContain('route=account/account')
    })

})
```

El test no sabe nada de selectores. Solo llama métodos del Page Object.

---

## Funciones básicas de WebdriverIO

### Navegación

```javascript
// ir a una URL completa
await browser.url('https://opencart.abstracta.us')

// ir a una ruta relativa (usa el baseUrl del wdio.conf.js)
await browser.url('/index.php?route=account/login')

// obtener la URL actual
const url = await browser.getUrl()

// navegar hacia atrás
await browser.back()

// recargar la página
await browser.refresh()
```

---

### Hacer clic

```javascript
// clic simple
await $('#button-cart').click()

// clic en un elemento encontrado con $$
const items = await $$('.product-thumb')
await items[0].click()

// doble clic
await $('#mi-elemento').doubleClick()

// clic derecho
await $('#mi-elemento').click({ button: 'right' })
```

---

### Escribir en campos de texto

```javascript
// escribir en un input (reemplaza el contenido actual)
await $('#input-email').setValue('usuario@test.com')

// agregar texto sin borrar lo que ya hay
await $('#input-email').addValue(' texto adicional')

// borrar el contenido de un campo
await $('#input-email').clearValue()

// ejemplo completo: limpiar y escribir
await $('#input-quantity').clearValue()
await $('#input-quantity').setValue('3')
```

---

### Leer texto de elementos

```javascript
// obtener el texto visible de un elemento
const titulo = await $('#content h1').getText()
console.log(titulo)  // "MacBook"

// obtener el valor de un input
const cantidad = await $('#input-quantity').getValue()
console.log(cantidad)  // "1"

// obtener un atributo HTML
const href = await $('a.logo').getAttribute('href')
console.log(href)  // "https://opencart.abstracta.us/"

// obtener una propiedad CSS
const color = await $('.btn-primary').getCSSProperty('background-color')
```

---

### Verificar estado de elementos

```javascript
// ¿el elemento existe en el DOM?
const existe = await $('.alert-danger').isExisting()

// ¿el elemento está visible?
const visible = await $('.alert-success').isDisplayed()

// ¿el elemento está habilitado?
const habilitado = await $('#button-cart').isEnabled()

// ¿el checkbox/radio está seleccionado?
const seleccionado = await $('#checkbox-agree').isSelected()

// esperar a que un elemento aparezca (timeout en ms)
await $('.alert-success').waitForDisplayed({ timeout: 5000 })

// esperar a que un elemento desaparezca
await $('.loading-spinner').waitForDisplayed({ reverse: true, timeout: 5000 })
```

---

### Trabajar con múltiples elementos (`$$`)

```javascript
// obtener todos los productos
const productos = await $$('.product-thumb')

// contar cuántos hay
console.log(productos.length)  // 3

// iterar sobre ellos
for (const producto of productos) {
    const nombre = await producto.$('.caption h4 a').getText()
    console.log(nombre)
}

// obtener solo el primero
const primero = (await $$('.product-thumb'))[0]

// buscar dentro de un elemento ($ relativo)
const producto = await $('.product-thumb')
const nombre = await producto.$('.caption h4 a').getText()
```

---

### Selects y dropdowns nativos

```javascript
// seleccionar por texto visible
await $('select#input-sort').selectByVisibleText('Name (A - Z)')

// seleccionar por valor del atributo value
await $('select#input-sort').selectByAttribute('value', 'pd.name-ASC')

// seleccionar por índice (0 = primera opción)
await $('select#input-sort').selectByIndex(1)

// obtener el texto de la opción seleccionada actualmente
const opcionActual = await $('select#input-sort').getValue()
```

---

### Manejo de alertas del browser

```javascript
// aceptar una alerta (OK)
await browser.acceptAlert()

// cancelar una alerta
await browser.dismissAlert()

// leer el texto de la alerta
const texto = await browser.getAlertText()

// escribir en un prompt
await browser.sendAlertText('mi respuesta')
```

---

### Teclado y acciones especiales

```javascript
// presionar una tecla especial
await $('#input-email').click()
await browser.keys('Tab')           // mover al siguiente campo
await browser.keys('Enter')         // confirmar
await browser.keys('Escape')        // cerrar modales

// limpiar campo con teclado
await $('#input-email').click()
await browser.keys(['Control', 'a'])  // Ctrl+A para seleccionar todo
await browser.keys('Delete')          // borrar

// scroll hasta un elemento
await $('#footer').scrollIntoView()

// scroll a una posición específica
await browser.scroll(0, 500)         // (x, y)
```

---

### Esperas explícitas

WebdriverIO espera automáticamente hasta `waitforTimeout` (definido en `wdio.conf.js`).
Pero a veces necesitás esperas personalizadas:

```javascript
// esperar que un elemento exista en el DOM
await $('.alert-success').waitForExist({ timeout: 5000 })

// esperar que sea visible
await $('.modal').waitForDisplayed({ timeout: 3000 })

// esperar que sea clickeable
await $('#button-cart').waitForClickable({ timeout: 5000 })

// esperar que contenga cierto texto
await $('.cart-total').waitUntil(
    async () => (await $('.cart-total').getText()).includes('1 item'),
    { timeout: 5000, timeoutMsg: 'el carrito no actualizó' }
)
```

---

## Ejemplo completo: agregar un producto al carrito

Este ejemplo muestra cómo todo se conecta en la práctica.

### Page Object

```javascript
// test/pageobjects/product.page.js

const BasePage = require('./base.page')

class ProductPage {

    get productName()   { return $('#content h1') }
    get btnAddToCart()  { return $('#button-cart') }
    get alertSuccess()  { return $('.alert-success') }
    get inputQuantity() { return $('#input-quantity') }

    async getName() {
        return this.productName.getText()
    }

    async setQuantity(qty) {
        await this.inputQuantity.clearValue()
        await this.inputQuantity.setValue(String(qty))
    }

    async addToCart() {
        await this.btnAddToCart.click()
        await this.alertSuccess.waitForDisplayed({ timeout: 5000 })
    }

    async open(productId) {
        return BasePage.open(`/index.php?route=product/product&product_id=${productId}`)
    }
}

module.exports = new ProductPage()
```

### Test que usa ese Page Object

```javascript
// test/specs/product.spec.js

const ProductPage = require('../pageobjects/product.page')

describe('Detalle de producto', () => {

    before(async () => {
        await ProductPage.open('43')   // MacBook
    })

    it('deberia mostrar el nombre del producto', async () => {
        const nombre = await ProductPage.getName()
        expect(nombre).toBe('MacBook')
    })

    it('deberia agregar el producto al carrito', async () => {
        await ProductPage.addToCart()

        const alerta = await ProductPage.alertSuccess
        await expect(alerta).toBeDisplayed()
    })

    it('deberia agregar 2 unidades al carrito', async () => {
        await ProductPage.setQuantity(2)
        await ProductPage.addToCart()

        const alerta = await ProductPage.alertSuccess
        await expect(alerta).toHaveText(expect.stringContaining('Success'))
    })

})
```

---

## Resumen de funciones más usadas

| Acción | Función |
|--------|---------|
| Navegar a URL | `browser.url('/ruta')` |
| Hacer clic | `$('#id').click()` |
| Escribir texto | `$('#id').setValue('texto')` |
| Borrar campo | `$('#id').clearValue()` |
| Leer texto | `$('#id').getText()` |
| Leer valor de input | `$('#id').getValue()` |
| ¿Existe? | `$('#id').isExisting()` |
| ¿Es visible? | `$('#id').isDisplayed()` |
| ¿Está habilitado? | `$('#id').isEnabled()` |
| Esperar visibilidad | `$('#id').waitForDisplayed({ timeout: 5000 })` |
| Obtener URL actual | `browser.getUrl()` |
| Seleccionar opción | `$('select').selectByVisibleText('texto')` |
| Cantidad de elementos | `(await $$('.clase')).length` |
| Iterar elementos | `for (const el of await $$('.clase')) { ... }` |

---

## Reglas del Page Object Model

1. **Un archivo por página** — `login.page.js` solo tiene lo del login
2. **Getters para elementos, métodos para acciones** — los getters devuelven `$()`, los métodos ejecutan pasos
3. **Los métodos son pasos de usuario** — `login(email, password)`, no `clickBotonLogin()`
4. **Los specs no usan `$()` directamente** — todo selector vive en el Page Object
5. **Los specs verifican resultados** — `expect(url).toContain(...)`, no interacciones
6. **`module.exports = new LoginPage()`** — exportar instancia, no clase
