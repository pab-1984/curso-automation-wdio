const BasePage = require('./base.page')

class SearchPage {
    get productItems()      { return $$('.product-thumb') }
    get productNames()      { return $$('.caption h4 a') }
    get noResultsMessage()  { return $('#content p') }
    get sortDropdown()      { return $('#input-sort') }

    async getProductCount() {
        const items = await this.productItems
        return items.length
    }

    async getProductNames() {
        const links = await this.productNames
        const names = []
        for (const link of links) {
            names.push(await link.getText())
        }
        return names
    }

    async addToCartByIndex(index = 0) {
        const items = await this.productItems
        const addBtn = await items[index].$('.button-group > button:first-child')
        await addBtn.click()
    }

    async addToCartByName(productName) {
        const names = await this.productNames
        for (let i = 0; i < names.length; i++) {
            const text = await names[i].getText()
            if (text.includes(productName)) {
                const item = await this.productItems
                const addBtn = await item[i].$('.button-group > button:first-child')
                await addBtn.click()
                return
            }
        }
        throw new Error(`Producto "${productName}" no encontrado en los resultados`)
    }

    async clickProductByName(productName) {
        const names = await this.productNames
        for (const link of names) {
            const text = await link.getText()
            if (text.includes(productName)) {
                await link.click()
                return
            }
        }
        throw new Error(`Producto "${productName}" no encontrado`)
    }

    async open(searchTerm = '') {
        return BasePage.open(`/index.php?route=product/search&search=${searchTerm}`)
    }
}

module.exports = new SearchPage()
