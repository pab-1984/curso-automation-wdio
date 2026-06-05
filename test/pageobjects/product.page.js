const BasePage = require('./base.page')

class ProductPage {
    get productName()   { return $('#content h1') }
    get price()         { return $('.price-new, .price:not(.price-tax)') }
    get quantity()      { return $('#input-quantity') }
    get btnAddToCart()  { return $('#button-cart') }
    get alertSuccess()  { return $('.alert-success') }

    async getName() {
        return this.productName.getText()
    }

    async getPrice() {
        return this.price.getText()
    }

    async setQuantity(qty) {
        await this.quantity.clearValue()
        await this.quantity.setValue(String(qty))
    }

    async addToCart() {
        await this.btnAddToCart.click()
        // esperar la confirmación de éxito
        await this.alertSuccess.waitForDisplayed({ timeout: 5000 })
    }

    async open(productId) {
        return BasePage.open(`/index.php?route=product/product&product_id=${productId}`)
    }
}

module.exports = new ProductPage()
