const ProductPage = require('../pageobjects/product.page')
const CartPage = require('../pageobjects/cart.page')
const products = require('../data/products')

describe('Carrito de compras', () => {

    before(async () => {
        // agregar dos productos distintos antes de los tests
        await ProductPage.open(products.macbook.id)
        await ProductPage.addToCart()

        await ProductPage.open(products.iphone.id)
        await ProductPage.addToCart()

        await CartPage.open()
    })

    it('deberia mostrar los productos agregados', async () => {
        const count = await CartPage.getItemCount()
        expect(count).toBe(2)
    })

    it('deberia mostrar los nombres correctos de los productos', async () => {
        const names = await CartPage.getItemNames()
        expect(names).toEqual(
            expect.arrayContaining([products.macbook.name, products.iphone.name])
        )
    })

    it('deberia mostrar la cantidad inicial en 1 para cada producto', async () => {
        const qty = await CartPage.getItemQuantity(0)
        expect(qty).toBe(1)
    })

    it('deberia navegar al checkout al hacer click en el boton', async () => {
        await CartPage.checkout()

        const url = await browser.getUrl()
        expect(url).toContain('route=checkout')
    })

})
