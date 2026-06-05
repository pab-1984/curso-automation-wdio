const BasePage = require('../pageobjects/base.page')
const SearchPage = require('../pageobjects/search.page')
const products = require('../data/products')

describe('Busqueda de productos', () => {

    it('deberia mostrar resultados al buscar desde el header', async () => {
        await BasePage.open('/')
        await BasePage.searchFor(products.macbook.searchTerm)

        const count = await SearchPage.getProductCount()
        expect(count).toBeGreaterThan(0)
    })

    it('deberia mostrar productos que coincidan con el termino buscado', async () => {
        await SearchPage.open(products.macbook.searchTerm)

        const names = await SearchPage.getProductNames()
        const allMatch = names.every(name =>
            name.toLowerCase().includes(products.macbook.searchTerm)
        )
        expect(allMatch).toBe(true)
    })

    it('deberia mostrar mensaje cuando no hay resultados', async () => {
        await SearchPage.open('productoinexistentexyz123')

        const count = await SearchPage.getProductCount()
        expect(count).toBe(0)
    })

    it('deberia navegar al detalle del producto al hacer click en el nombre', async () => {
        await SearchPage.open(products.macbook.searchTerm)
        await SearchPage.clickProductByName(products.macbook.name)

        const url = await browser.getUrl()
        expect(url).toContain('route=product/product')
    })

})
