class BasePage {
    // Header — disponible en todas las páginas
    get searchInput()   { return $('input[name="search"]') }
    get searchButton()  { return $('#search button') }
    get cartButton()    { return $('#cart > button') }
    get myAccountMenu() { return $('.dropdown [data-toggle="dropdown"]') }
    get loginMenuLink() { return $('a[href*="route=account/login"]') }
    get logoutMenuLink(){ return $('a[href*="route=account/logout"]') }

    async open(path = '') {
        return browser.url(path)
    }

    async searchFor(term) {
        await this.searchInput.setValue(term)
        await this.searchButton.click()
    }

    async openMyAccount() {
        await this.myAccountMenu.click()
    }

    async getCartSummaryText() {
        return this.cartButton.getText()
    }
}

module.exports = new BasePage()
