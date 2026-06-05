const BasePage = require('./base.page')

class LoginPage {
    get inputEmail()    { return $('#input-email') }
    get inputPassword() { return $('#input-password') }
    get btnLogin()      { return $('input[type="submit"][value="Login"]') }
    get alertDanger()   { return $('.alert-danger') }
    get alertSuccess()  { return $('.alert-success') }

    async login(email, password) {
        await this.inputEmail.setValue(email)
        await this.inputPassword.setValue(password)
        await this.btnLogin.click()
    }

    async getAlertText() {
        const alert = await this.alertDanger
        return alert.getText()
    }

    async open() {
        return BasePage.open('/index.php?route=account/login')
    }
}

module.exports = new LoginPage()
