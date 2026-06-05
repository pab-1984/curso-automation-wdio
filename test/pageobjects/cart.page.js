const BasePage = require('./base.page')

class CartPage {
    get cartRows()       { return $$('#content table tbody tr') }
    get btnCheckout()    { return $('a.btn.btn-primary[href*="checkout"]') }
    get emptyMessage()   { return $('#content > p') }

    async getItemCount() {
        const rows = await this.cartRows
        return rows.length
    }

    async getItemNames() {
        const rows = await this.cartRows
        const names = []
        for (const row of rows) {
            names.push(await row.$('td.text-left > a').getText())
        }
        return names
    }

    async getItemQuantity(rowIndex = 0) {
        const rows = await this.cartRows
        const input = await rows[rowIndex].$('input.form-control')
        return parseInt(await input.getValue())
    }

    async updateQuantity(rowIndex, newQty) {
        const rows = await this.cartRows
        const input = await rows[rowIndex].$('input.form-control')
        await input.clearValue()
        await input.setValue(String(newQty))
        const updateBtn = await rows[rowIndex].$('button.btn-primary')
        await updateBtn.click()
    }

    async removeItem(rowIndex = 0) {
        const rows = await this.cartRows
        const removeBtn = await rows[rowIndex].$('button.btn-danger')
        await removeBtn.click()
    }

    async checkout() {
        await this.btnCheckout.click()
    }

    async isEmpty() {
        const msg = await this.emptyMessage
        return msg.isExisting()
    }

    async open() {
        return BasePage.open('/index.php?route=checkout/cart')
    }
}

module.exports = new CartPage()
