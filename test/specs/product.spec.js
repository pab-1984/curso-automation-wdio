const ProductPage = require('../pageobjects/product.page')
const CartPage = require('../pageobjects/cart.page')
const products = require('../data/products')

describe('Detalle de producto', () => {

    beforeEach(async () => {
        await ProductPage.open(products.macbook.id)
    })

    it('deberia mostrar el nombre del producto', async () => {
        const name = await ProductPage.getName()
        expect(name).toBe(products.macbook.name)
    })

    it('deberia mostrar un precio mayor a cero', async () => {
        const price = await ProductPage.getPrice()
        // el precio viene con formato "$xxx.xx"
        const numericPrice = parseFloat(price.replace(/[^0-9.]/g, ''))
        expect(numericPrice).toBeGreaterThan(0)
    })

    it('deberia agregar el producto al carrito y mostrar confirmacion', async () => {
        await ProductPage.addToCart()

        const alert = await ProductPage.alertSuccess
        await expect(alert).toBeDisplayed()
        await expect(alert).toHaveText(expect.stringContaining('Success'))
    })

    it('deberia reflejar el producto en el resumen del carrito del header', async () => {
        await ProductPage.addToCart()

        const cartText = await require('../pageobjects/base.page').getCartSummaryText()
        expect(cartText).not.toContain('0 item(s)')
    })

})
