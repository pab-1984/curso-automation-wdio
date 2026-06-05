exports.config = {
    runner: 'local',

    specs: ['./test/specs/**/*.spec.js'],
    exclude: [],

    maxInstances: 1,

    capabilities: [{
        browserName: 'chrome',
        'goog:chromeOptions': {
            args: [
                // '--headless',      // descomentar para correr sin UI
                // '--disable-gpu',
                '--window-size=1280,800'
            ]
        }
    }],

    logLevel: 'warn',
    bail: 0,

    baseUrl: 'https://opencart.abstracta.us',

    waitforTimeout: 10000,
    connectionRetryTimeout: 120000,
    connectionRetryCount: 3,

    services: ['chromedriver'],

    framework: 'mocha',
    reporters: ['spec'],

    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
}
