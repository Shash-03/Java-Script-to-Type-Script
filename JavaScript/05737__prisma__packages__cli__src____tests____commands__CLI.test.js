"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const config_1 = require("@prisma/config");
const get_platform_1 = require("@prisma/get-platform");
const CLI_1 = require("../../CLI");
const Validate_1 = require("../../Validate");
const ctx = get_platform_1.jestContext.new().add((0, get_platform_1.jestConsoleContext)()).assemble();
function createCLI(download = jest.fn()) {
    return CLI_1.CLI.new({
        // init: Init.new(),
        // migrate: MigrateCommand.new({
        //   diff: MigrateDiff.new(),
        //   dev: MigrateDev.new(),
        //   status: MigrateStatus.new(),
        //   resolve: MigrateResolve.new(),
        //   reset: MigrateReset.new(),
        //   deploy: MigrateDeploy.new(),
        // }),
        // db: DbCommand.new({
        //   pull: DbPull.new(),
        //   push: DbPush.new(),
        //   // drop: DbDrop.new(),
        //   seed: DbSeed.new(),
        // }),
        // dev: Dev.new(),
        // generate: Generate.new(),
        // version: Version.new(),
        validate: Validate_1.Validate.new(),
        // format: Format.new(),
        // telemetry: Telemetry.new(),
    }, ['version', 'init', 'migrate', 'db', 'dev', 'generate', 'validate', 'format', 'telemetry'], download);
}
describe('CLI', () => {
    const download = jest.fn();
    let cliInstance;
    beforeEach(() => {
        cliInstance = createCLI(download);
    });
    afterEach(() => {
        download.mockClear();
    });
    describe('ensureNeededBinariesExist', () => {
        it('should download schema engine', async () => {
            ctx.fixture('ensure-needed-binaries-exist');
            await cliInstance.parse(['validate', '--schema', './using-query-compiler.prisma'], (0, config_1.defaultTestConfig)());
            expect(download).toHaveBeenCalledWith(expect.objectContaining({
                binaries: {
                    'schema-engine': expect.any(String),
                },
            }));
        });
    });
    it('no params should return help', async () => {
        const spy = jest.spyOn(cliInstance, 'help').mockImplementation(() => 'Help Me');
        await cliInstance.parse([], (0, config_1.defaultTestConfig)());
        expect(spy).toHaveBeenCalledTimes(1);
        spy.mockRestore();
    });
    it('wrong flag', async () => {
        const spy = jest.spyOn(cliInstance, 'help').mockImplementation(() => 'Help Me');
        await cliInstance.parse(['--something'], (0, config_1.defaultTestConfig)());
        expect(spy).toHaveBeenCalledTimes(1);
        spy.mockRestore();
    });
    it('help flag', async () => {
        const spy = jest.spyOn(cliInstance, 'help').mockImplementation(() => 'Help Me');
        await cliInstance.parse(['--help'], (0, config_1.defaultTestConfig)());
        expect(spy).toHaveBeenCalledTimes(1);
        spy.mockRestore();
    });
    it('unknown command', async () => {
        await expect(cliInstance.parse(['doesnotexist'], (0, config_1.defaultTestConfig)())).resolves.toThrow();
    });
});
