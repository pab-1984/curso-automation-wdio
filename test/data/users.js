// Credenciales de prueba para opencart.abstracta.us
// IMPORTANTE: registrar este usuario en el sitio antes de correr los tests
// Ir a: https://opencart.abstracta.us/index.php?route=account/register

const users = {
    valid: {
        email: 'test.curso@ejemplo.com',    // <-- reemplazar con el email registrado
        password: 'Test1234!'               // <-- reemplazar con la password usada
    },
    invalid: {
        email: 'usuario.inexistente@ejemplo.com',
        password: 'passwordIncorrecta'
    }
}

module.exports = users
