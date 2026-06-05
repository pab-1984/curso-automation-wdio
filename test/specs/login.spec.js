const LoginPage = require('../pageobjects/login.page')
const users = require('../data/users')

describe('Login', () => {

    beforeEach(async () => {
        await LoginPage.open()
    })

    it('deberia loguearse con credenciales validas', async () => {
        await LoginPage.login(users.valid.email, users.valid.password)

        const url = await browser.getUrl()
        expect(url).toContain('route=account/account')
    })

    it('deberia mostrar error con password incorrecta', async () => {
        await LoginPage.login(users.valid.email, 'passwordIncorrecta123')

        const alert = await LoginPage.alertDanger
        await expect(alert).toBeDisplayed()
        await expect(alert).toHaveText(expect.stringContaining('Warning'))
    })

    it('deberia mostrar error con email inexistente', async () => {
        await LoginPage.login(users.invalid.email, users.invalid.password)

        const alert = await LoginPage.alertDanger
        await expect(alert).toBeDisplayed()
    })

    it('deberia mantener el campo email con el valor ingresado tras un error', async () => {
        await LoginPage.login(users.invalid.email, 'cualquierPassword')

        const emailValue = await LoginPage.inputEmail.getValue()
        expect(emailValue).toBe(users.invalid.email)
    })

})
