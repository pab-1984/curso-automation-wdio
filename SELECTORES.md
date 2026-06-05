# Tutorial: Cómo encontrar selectores para tus tests

Un selector es la forma en que le decís a WebdriverIO **qué elemento del HTML querés interactuar**.
Antes de escribir un test, necesitás identificar el selector correcto para cada elemento.

---

## Herramienta principal: Chrome DevTools

Para abrir DevTools en cualquier página:
- Windows/Linux: `F12` o `Ctrl + Shift + I`
- Mac: `Cmd + Option + I`

---

## Método 1: Inspeccionar un elemento directamente

Es la forma más rápida. Sirve para elementos visibles en pantalla.

**Pasos:**

1. Abrí la página que querés testear
2. Hacé **clic derecho** sobre el elemento (botón, input, texto, etc.)
3. Seleccioná **"Inspeccionar"**
4. En el panel de DevTools se resalta el HTML correspondiente

![Ejemplo: clic derecho → Inspeccionar sobre el botón Login]

**Ejemplo práctico** — botón Login en `opencart.abstracta.us/index.php?route=account/login`:

Al inspeccionar el botón, vas a ver algo así en el HTML:

```html
<input type="submit" value="Login" class="btn btn-primary" />
```

De ese HTML podés extraer varios selectores posibles:

| Tipo de selector | Valor | Recomendación |
|-----------------|-------|---------------|
| Por tag + type | `input[type="submit"]` | ⚠️ frágil si hay varios submit |
| Por clase | `.btn.btn-primary` | ⚠️ frágil, varias clases compartidas |
| Por value | `input[value="Login"]` | ✅ específico para este botón |

---

## Método 2: Usar el selector de elementos (picker)

Más preciso que el clic derecho. Te permite apuntar al elemento con el mouse.

**Pasos:**

1. Abrí DevTools (`F12`)
2. Hacé clic en el ícono del cursor en la esquina superior izquierda de DevTools
   (o presioná `Ctrl + Shift + C`)
3. Pasá el mouse sobre el elemento que querés — se resalta en azul
4. Hacé clic sobre él
5. En el panel HTML aparece el elemento seleccionado

---

## Método 3: Verificar un selector desde la consola

Antes de usarlo en el código, podés probar si un selector funciona directo en el browser.

**Pasos:**

1. Abrí DevTools → pestaña **Console**
2. Escribí el selector con esta sintaxis:

```javascript
// para un solo elemento (como $ en WebdriverIO)
document.querySelector('.btn-primary')

// para múltiples elementos (como $$ en WebdriverIO)
document.querySelectorAll('.product-thumb')
```

3. Presioná Enter
4. Si el resultado es `null` → el selector es incorrecto
5. Si muestra un elemento o una NodeList → el selector funciona

**Ejemplo práctico** — verificar los productos en la página de búsqueda:

```javascript
// en la consola de DevTools, estando en la página de búsqueda:
document.querySelectorAll('.product-thumb')
// resultado esperado: NodeList(3) [div.product-thumb, div.product-thumb, ...]
```

> **Tip**: pasá el mouse sobre el resultado en la consola — Chrome resalta el elemento en la página.

---

## Método 4: Copiar el selector desde DevTools

DevTools puede generar el selector automáticamente. Útil como punto de partida.

**Pasos:**

1. Abrí DevTools e inspeccioná el elemento
2. En el panel HTML, hacé **clic derecho** sobre el tag del elemento
3. Seleccioná **Copy → Copy selector**

**Precaución**: los selectores generados automáticamente suelen ser muy largos y frágiles:

```css
/* selector generado automáticamente — muy frágil */
#content > div.row > div:nth-child(2) > div > div.caption > h4 > a

/* selector manual equivalente — mucho más estable */
.caption h4 a
```

Usá el selector copiado solo como referencia para entender la estructura, no directamente en el código.

---

## Qué mirar en el HTML para elegir un buen selector

Cuando inspeccionás un elemento, buscá en este orden:

### 1. Atributo `id` — el más estable

```html
<input id="input-email" type="text" />
```
```javascript
$('#input-email')   // ✅ ideal
```

Los IDs son únicos en la página. Si el elemento tiene uno, usalo.

### 2. Atributo `name` — muy estable en formularios

```html
<input type="text" name="search" />
```
```javascript
$('input[name="search"]')   // ✅ muy bueno para inputs
```

### 3. Atributo `data-*` — estable si el equipo lo mantiene

```html
<button data-testid="btn-login">Login</button>
```
```javascript
$('[data-testid="btn-login"]')   // ✅ el mejor si existe
```

Los atributos `data-testid` o `data-test` son puestos específicamente para testing y raramente cambian.

### 4. Combinación de tag + atributo — específico y legible

```html
<button type="submit" class="btn btn-primary">Checkout</button>
```
```javascript
$('button[type="submit"]')      // ✅ si hay un solo submit en la página
$('a[href*="checkout"]')        // ✅ busca href que contenga "checkout"
```

### 5. Clases CSS — usar con cuidado

```html
<div class="product-thumb transition">...</div>
```
```javascript
$$('.product-thumb')            // ✅ si la clase es específica del componente
$('.btn.btn-primary')           // ⚠️ puede haber varios en la página
$('.transition')                // ❌ clase genérica, muy frágil
```

### 6. Estructura jerárquica — solo cuando es necesario

```html
<div id="search">
  <button class="btn btn-default">🔍</button>
</div>
```
```javascript
$('#search button')             // ✅ limita el scope al contenedor
$('.caption h4 a')              // ✅ legible y suficientemente específico
```

---

## Ejercicio práctico con opencart.abstracta.us

Abrí el sitio e intentá encontrar los selectores para estos elementos:

### 1. Campo de búsqueda en el header

1. Ir a `https://opencart.abstracta.us`
2. Clic derecho sobre el input de búsqueda → Inspeccionar
3. Deberías ver: `<input type="text" name="search" ... />`
4. Selector: `input[name="search"]`
5. Verificar en consola: `document.querySelector('input[name="search"]')`

### 2. Botón de búsqueda

1. Inspeccionar el botón con la lupa
2. Deberías ver que está dentro de `<div id="search">`
3. Selector: `#search button`
4. Verificar en consola: `document.querySelector('#search button')`

### 3. Productos en la lista

1. Ir a `https://opencart.abstracta.us/index.php?route=product/search&search=macbook`
2. Inspeccionar cualquier producto
3. Deberías ver la estructura: `div.product-thumb > div.caption > h4 > a`
4. Selector para todos los nombres: `'.caption h4 a'`
5. Verificar en consola: `document.querySelectorAll('.caption h4 a').length`

### 4. Botón "Add to Cart" de un producto

1. En la misma página de búsqueda, inspeccionar el botón Add to Cart
2. Buscar el atributo `onclick` — debería ser algo como `cart.add('43')`
3. Selector: `button[onclick*="cart.add"]`
4. O por posición dentro del grupo: `.button-group > button:first-child`

---

## Tabla de selectores del proyecto

Para referencia rápida, estos son todos los selectores usados en el proyecto:

### Header (todas las páginas)
| Elemento | Selector |
|---------|---------|
| Input de búsqueda | `input[name="search"]` |
| Botón buscar | `#search button` |
| Botón carrito | `#cart > button` |
| Menú Mi Cuenta | `.dropdown [data-toggle="dropdown"]` |

### Página de Login (`/index.php?route=account/login`)
| Elemento | Selector |
|---------|---------|
| Email | `#input-email` |
| Password | `#input-password` |
| Botón Login | `input[type="submit"][value="Login"]` |
| Mensaje de error | `.alert-danger` |

### Página de Búsqueda (`/index.php?route=product/search`)
| Elemento | Selector |
|---------|---------|
| Tarjeta de producto | `.product-thumb` |
| Nombre del producto | `.caption h4 a` |
| Botón Add to Cart | `.button-group > button:first-child` |

### Página de Producto (`/index.php?route=product/product`)
| Elemento | Selector |
|---------|---------|
| Nombre del producto | `#content h1` |
| Precio | `.price-new` |
| Cantidad | `#input-quantity` |
| Botón Add to Cart | `#button-cart` |
| Alerta de éxito | `.alert-success` |

### Carrito (`/index.php?route=checkout/cart`)
| Elemento | Selector |
|---------|---------|
| Filas de productos | `#content table tbody tr` |
| Nombre del ítem | `td.text-left > a` |
| Input de cantidad | `input.form-control` |
| Botón actualizar | `button.btn-primary` |
| Botón eliminar | `button.btn-danger` |
| Botón Checkout | `a.btn.btn-primary[href*="checkout"]` |

---

## Reglas de oro para elegir selectores

1. **Preferí IDs** (`#id`) cuando existan — son únicos y raramente cambian
2. **Usá atributos funcionales** (`name`, `type`, `href*=`) — describen el propósito
3. **Evitá el índice** (`:nth-child(3)`) — se rompe si cambia el orden visual
4. **Evitá clases de estilo** (`.col-md-3`, `.mt-2`) — cambian con rediseños
5. **Verificá siempre en la consola** antes de escribir el test
6. **Un buen selector es específico pero no frágil** — encuentra exactamente un elemento sin depender de la estructura visual
