"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const assert_1 = __importDefault(require("assert"));
const resources_js_1 = require("../../../../base/common/resources.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const uuid_js_1 = require("../../../../base/common/uuid.js");
const mock_js_1 = require("../../../../base/test/common/mock.js");
const testConfigurationService_js_1 = require("../../../configuration/test/common/testConfigurationService.js");
const extensionGalleryService_js_1 = require("../../common/extensionGalleryService.js");
const fileService_js_1 = require("../../../files/common/fileService.js");
const inMemoryFilesystemProvider_js_1 = require("../../../files/common/inMemoryFilesystemProvider.js");
const log_js_1 = require("../../../log/common/log.js");
const product_js_1 = __importDefault(require("../../../product/common/product.js"));
const marketplace_js_1 = require("../../../externalServices/common/marketplace.js");
const storage_js_1 = require("../../../storage/common/storage.js");
const telemetry_js_1 = require("../../../telemetry/common/telemetry.js");
const extensions_js_1 = require("../../../extensions/common/extensions.js");
const telemetryUtils_js_1 = require("../../../telemetry/common/telemetryUtils.js");
const utils_js_1 = require("../../../../base/test/common/utils.js");
class EnvironmentServiceMock extends (0, mock_js_1.mock)() {
    constructor(serviceMachineIdResource) {
        super();
        this.serviceMachineIdResource = serviceMachineIdResource;
        this.isBuilt = true;
    }
}
suite('Extension Gallery Service', () => {
    const disposables = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    let fileService, environmentService, storageService, productService, configurationService;
    setup(() => {
        const serviceMachineIdResource = (0, resources_js_1.joinPath)(uri_js_1.URI.file('tests').with({ scheme: 'vscode-tests' }), 'machineid');
        environmentService = new EnvironmentServiceMock(serviceMachineIdResource);
        fileService = disposables.add(new fileService_js_1.FileService(new log_js_1.NullLogService()));
        const fileSystemProvider = disposables.add(new inMemoryFilesystemProvider_js_1.InMemoryFileSystemProvider());
        disposables.add(fileService.registerProvider(serviceMachineIdResource.scheme, fileSystemProvider));
        storageService = disposables.add(new storage_js_1.InMemoryStorageService());
        configurationService = new testConfigurationService_js_1.TestConfigurationService({ [telemetry_js_1.TELEMETRY_SETTING_ID]: telemetry_js_1.TelemetryConfiguration.ON });
        configurationService.updateValue(telemetry_js_1.TELEMETRY_SETTING_ID, telemetry_js_1.TelemetryConfiguration.ON);
        productService = { _serviceBrand: undefined, ...product_js_1.default, enableTelemetry: true };
    });
    test('marketplace machine id', async () => {
        const headers = await (0, marketplace_js_1.resolveMarketplaceHeaders)(product_js_1.default.version, productService, environmentService, configurationService, fileService, storageService, telemetryUtils_js_1.NullTelemetryService);
        assert_1.default.ok(headers['X-Market-User-Id']);
        assert_1.default.ok((0, uuid_js_1.isUUID)(headers['X-Market-User-Id']));
        const headers2 = await (0, marketplace_js_1.resolveMarketplaceHeaders)(product_js_1.default.version, productService, environmentService, configurationService, fileService, storageService, telemetryUtils_js_1.NullTelemetryService);
        assert_1.default.strictEqual(headers['X-Market-User-Id'], headers2['X-Market-User-Id']);
    });
    test('sorting single extension version without target platform', async () => {
        const actual = [aExtensionVersion('1.1.2')];
        const expected = [...actual];
        (0, extensionGalleryService_js_1.sortExtensionVersions)(actual, extensions_js_1.TargetPlatform.DARWIN_X64);
        assert_1.default.deepStrictEqual(actual, expected);
    });
    test('sorting single extension version with preferred target platform', async () => {
        const actual = [aExtensionVersion('1.1.2', extensions_js_1.TargetPlatform.DARWIN_X64)];
        const expected = [...actual];
        (0, extensionGalleryService_js_1.sortExtensionVersions)(actual, extensions_js_1.TargetPlatform.DARWIN_X64);
        assert_1.default.deepStrictEqual(actual, expected);
    });
    test('sorting single extension version with not compatible target platform', async () => {
        const actual = [aExtensionVersion('1.1.2', extensions_js_1.TargetPlatform.DARWIN_ARM64)];
        const expected = [...actual];
        (0, extensionGalleryService_js_1.sortExtensionVersions)(actual, extensions_js_1.TargetPlatform.WIN32_X64);
        assert_1.default.deepStrictEqual(actual, expected);
    });
    test('sorting multiple extension versions without target platforms', async () => {
        const actual = [aExtensionVersion('1.2.4'), aExtensionVersion('1.1.3'), aExtensionVersion('1.1.2'), aExtensionVersion('1.1.1')];
        const expected = [...actual];
        (0, extensionGalleryService_js_1.sortExtensionVersions)(actual, extensions_js_1.TargetPlatform.WIN32_ARM64);
        assert_1.default.deepStrictEqual(actual, expected);
    });
    test('sorting multiple extension versions with target platforms - 1', async () => {
        const actual = [aExtensionVersion('1.2.4', extensions_js_1.TargetPlatform.DARWIN_ARM64), aExtensionVersion('1.2.4', extensions_js_1.TargetPlatform.WIN32_ARM64), aExtensionVersion('1.2.4', extensions_js_1.TargetPlatform.LINUX_ARM64), aExtensionVersion('1.1.3'), aExtensionVersion('1.1.2'), aExtensionVersion('1.1.1')];
        const expected = [actual[1], actual[0], actual[2], actual[3], actual[4], actual[5]];
        (0, extensionGalleryService_js_1.sortExtensionVersions)(actual, extensions_js_1.TargetPlatform.WIN32_ARM64);
        assert_1.default.deepStrictEqual(actual, expected);
    });
    test('sorting multiple extension versions with target platforms - 2', async () => {
        const actual = [aExtensionVersion('1.2.4'), aExtensionVersion('1.2.3', extensions_js_1.TargetPlatform.DARWIN_ARM64), aExtensionVersion('1.2.3', extensions_js_1.TargetPlatform.WIN32_ARM64), aExtensionVersion('1.2.3', extensions_js_1.TargetPlatform.LINUX_ARM64), aExtensionVersion('1.1.2'), aExtensionVersion('1.1.1')];
        const expected = [actual[0], actual[3], actual[1], actual[2], actual[4], actual[5]];
        (0, extensionGalleryService_js_1.sortExtensionVersions)(actual, extensions_js_1.TargetPlatform.LINUX_ARM64);
        assert_1.default.deepStrictEqual(actual, expected);
    });
    test('sorting multiple extension versions with target platforms - 3', async () => {
        const actual = [aExtensionVersion('1.2.4'), aExtensionVersion('1.1.2'), aExtensionVersion('1.1.1'), aExtensionVersion('1.0.0', extensions_js_1.TargetPlatform.DARWIN_ARM64), aExtensionVersion('1.0.0', extensions_js_1.TargetPlatform.WIN32_ARM64)];
        const expected = [actual[0], actual[1], actual[2], actual[4], actual[3]];
        (0, extensionGalleryService_js_1.sortExtensionVersions)(actual, extensions_js_1.TargetPlatform.WIN32_ARM64);
        assert_1.default.deepStrictEqual(actual, expected);
    });
    function aExtensionVersion(version, targetPlatform) {
        return { version, targetPlatform };
    }
    function aPreReleaseExtensionVersion(version, targetPlatform) {
        return {
            version,
            targetPlatform,
            properties: [{ key: 'Microsoft.VisualStudio.Code.PreRelease', value: 'true' }]
        };
    }
    suite('filterLatestExtensionVersionsForTargetPlatform', () => {
        test('should return empty array for empty input', () => {
            const result = (0, extensionGalleryService_js_1.filterLatestExtensionVersionsForTargetPlatform)([], extensions_js_1.TargetPlatform.WIN32_X64, [extensions_js_1.TargetPlatform.WIN32_X64]);
            assert_1.default.deepStrictEqual(result, []);
        });
        test('should return single version when only one version provided', () => {
            const versions = [aExtensionVersion('1.0.0', extensions_js_1.TargetPlatform.WIN32_X64)];
            const allTargetPlatforms = [extensions_js_1.TargetPlatform.WIN32_X64];
            const result = (0, extensionGalleryService_js_1.filterLatestExtensionVersionsForTargetPlatform)(versions, extensions_js_1.TargetPlatform.WIN32_X64, allTargetPlatforms);
            assert_1.default.deepStrictEqual(result, versions);
        });
        test('should include both release and pre-release versions for same platform', () => {
            const version1 = aExtensionVersion('1.0.0', extensions_js_1.TargetPlatform.WIN32_X64);
            const version2 = aPreReleaseExtensionVersion('0.9.0', extensions_js_1.TargetPlatform.WIN32_X64); // Different version number
            const versions = [version1, version2];
            const allTargetPlatforms = [extensions_js_1.TargetPlatform.WIN32_X64];
            const result = (0, extensionGalleryService_js_1.filterLatestExtensionVersionsForTargetPlatform)(versions, extensions_js_1.TargetPlatform.WIN32_X64, allTargetPlatforms);
            // Should include both since they have different version numbers
            assert_1.default.strictEqual(result.length, 2);
            assert_1.default.strictEqual(result[0], version1);
            assert_1.default.strictEqual(result[1], version2);
        });
        test('should include one version per target platform for release versions', () => {
            const version1 = aExtensionVersion('1.0.0', extensions_js_1.TargetPlatform.WIN32_X64);
            const version2 = aExtensionVersion('1.0.0', extensions_js_1.TargetPlatform.DARWIN_X64);
            const version3 = aExtensionVersion('1.0.0', extensions_js_1.TargetPlatform.LINUX_X64);
            const versions = [version1, version2, version3];
            const allTargetPlatforms = [extensions_js_1.TargetPlatform.WIN32_X64, extensions_js_1.TargetPlatform.DARWIN_X64, extensions_js_1.TargetPlatform.LINUX_X64];
            const result = (0, extensionGalleryService_js_1.filterLatestExtensionVersionsForTargetPlatform)(versions, extensions_js_1.TargetPlatform.WIN32_X64, allTargetPlatforms);
            // Should include all three versions: WIN32_X64 (compatible, first of type) + DARWIN_X64 & LINUX_X64 (non-compatible)
            assert_1.default.strictEqual(result.length, 3);
            assert_1.default.ok(result.includes(version1)); // Compatible with target platform
            assert_1.default.ok(result.includes(version2)); // Non-compatible, included
            assert_1.default.ok(result.includes(version3)); // Non-compatible, included
        });
        test('should separate release and pre-release versions', () => {
            const releaseVersion = aExtensionVersion('1.0.0', extensions_js_1.TargetPlatform.WIN32_X64);
            const preReleaseVersion = aPreReleaseExtensionVersion('1.1.0', extensions_js_1.TargetPlatform.WIN32_X64);
            const versions = [releaseVersion, preReleaseVersion];
            const allTargetPlatforms = [extensions_js_1.TargetPlatform.WIN32_X64];
            const result = (0, extensionGalleryService_js_1.filterLatestExtensionVersionsForTargetPlatform)(versions, extensions_js_1.TargetPlatform.WIN32_X64, allTargetPlatforms);
            // Should include both since they are different types (release vs pre-release)
            assert_1.default.strictEqual(result.length, 2);
            assert_1.default.ok(result.includes(releaseVersion));
            assert_1.default.ok(result.includes(preReleaseVersion));
        });
        test('should include both release and pre-release versions for same platform with different version numbers', () => {
            const preRelease1 = aPreReleaseExtensionVersion('1.1.0', extensions_js_1.TargetPlatform.WIN32_X64);
            const release2 = aExtensionVersion('1.0.0', extensions_js_1.TargetPlatform.WIN32_X64); // Different version number
            const versions = [preRelease1, release2];
            const allTargetPlatforms = [extensions_js_1.TargetPlatform.WIN32_X64];
            const result = (0, extensionGalleryService_js_1.filterLatestExtensionVersionsForTargetPlatform)(versions, extensions_js_1.TargetPlatform.WIN32_X64, allTargetPlatforms);
            // Should include both since they have different version numbers
            assert_1.default.strictEqual(result.length, 2);
            assert_1.default.strictEqual(result[0], preRelease1);
            assert_1.default.strictEqual(result[1], release2);
        });
        test('should handle versions without target platform (UNDEFINED)', () => {
            const version1 = aExtensionVersion('1.0.0'); // No target platform specified
            const version2 = aExtensionVersion('0.9.0'); // No target platform specified
            const versions = [version1, version2];
            const allTargetPlatforms = [extensions_js_1.TargetPlatform.WIN32_X64];
            const result = (0, extensionGalleryService_js_1.filterLatestExtensionVersionsForTargetPlatform)(versions, extensions_js_1.TargetPlatform.WIN32_X64, allTargetPlatforms);
            // Should only include the first version since they both have UNDEFINED platform
            assert_1.default.strictEqual(result.length, 1);
            assert_1.default.strictEqual(result[0], version1);
        });
        test('should handle mixed release and pre-release versions across multiple platforms', () => {
            const releaseWin = aExtensionVersion('1.0.0', extensions_js_1.TargetPlatform.WIN32_X64);
            const releaseMac = aExtensionVersion('1.0.0', extensions_js_1.TargetPlatform.DARWIN_X64);
            const preReleaseWin = aPreReleaseExtensionVersion('1.1.0', extensions_js_1.TargetPlatform.WIN32_X64);
            const preReleaseMac = aPreReleaseExtensionVersion('1.1.0', extensions_js_1.TargetPlatform.DARWIN_X64);
            const versions = [releaseWin, releaseMac, preReleaseWin, preReleaseMac];
            const allTargetPlatforms = [extensions_js_1.TargetPlatform.WIN32_X64, extensions_js_1.TargetPlatform.DARWIN_X64];
            const result = (0, extensionGalleryService_js_1.filterLatestExtensionVersionsForTargetPlatform)(versions, extensions_js_1.TargetPlatform.WIN32_X64, allTargetPlatforms);
            // Should include: WIN32_X64 compatible (release + prerelease) + DARWIN_X64 non-compatible (all versions)
            assert_1.default.strictEqual(result.length, 4);
            assert_1.default.ok(result.includes(releaseWin)); // Compatible release
            assert_1.default.ok(result.includes(releaseMac)); // Non-compatible, included
            assert_1.default.ok(result.includes(preReleaseWin)); // Compatible pre-release
            assert_1.default.ok(result.includes(preReleaseMac)); // Non-compatible, included
        });
        test('should handle complex scenario with multiple versions and platforms', () => {
            const versions = [
                aExtensionVersion('2.0.0', extensions_js_1.TargetPlatform.WIN32_X64),
                aExtensionVersion('2.0.0', extensions_js_1.TargetPlatform.DARWIN_X64),
                aPreReleaseExtensionVersion('2.1.0', extensions_js_1.TargetPlatform.WIN32_X64),
                aPreReleaseExtensionVersion('2.1.0', extensions_js_1.TargetPlatform.LINUX_X64),
                aExtensionVersion('2.0.0'), // No platform specified
                aPreReleaseExtensionVersion('2.1.0'), // Pre-release, no platform specified
            ];
            const allTargetPlatforms = [extensions_js_1.TargetPlatform.WIN32_X64, extensions_js_1.TargetPlatform.DARWIN_X64, extensions_js_1.TargetPlatform.LINUX_X64];
            const result = (0, extensionGalleryService_js_1.filterLatestExtensionVersionsForTargetPlatform)(versions, extensions_js_1.TargetPlatform.WIN32_X64, allTargetPlatforms);
            // Expected for WIN32_X64 target platform:
            // - Compatible (WIN32_X64 + UNDEFINED): release (2.0.0 WIN32_X64) and pre-release (2.1.0 WIN32_X64)
            // - Non-compatible: DARWIN_X64 release, LINUX_X64 pre-release
            // Total: 4 versions (1 compatible release + 1 compatible pre-release + 2 non-compatible)
            assert_1.default.strictEqual(result.length, 4);
            // Check specific versions are included
            assert_1.default.ok(result.includes(versions[0])); // 2.0.0 WIN32_X64 (compatible release)
            assert_1.default.ok(result.includes(versions[1])); // 2.0.0 DARWIN_X64 (non-compatible)
            assert_1.default.ok(result.includes(versions[2])); // 2.1.0 WIN32_X64 (compatible pre-release)
            assert_1.default.ok(result.includes(versions[3])); // 2.1.0 LINUX_X64 (non-compatible)
        });
        test('should keep only first compatible version when specific platform comes before undefined', () => {
            // Test how UNDEFINED platform interacts with specific platforms
            const versions = [
                aExtensionVersion('1.0.0', extensions_js_1.TargetPlatform.WIN32_X64),
                aExtensionVersion('1.0.0'), // UNDEFINED platform - compatible with all
            ];
            const allTargetPlatforms = [extensions_js_1.TargetPlatform.WIN32_X64, extensions_js_1.TargetPlatform.DARWIN_X64];
            const result = (0, extensionGalleryService_js_1.filterLatestExtensionVersionsForTargetPlatform)(versions, extensions_js_1.TargetPlatform.WIN32_X64, allTargetPlatforms);
            // Both are compatible with WIN32_X64, first one should be included (specific platform preferred)
            assert_1.default.strictEqual(result.length, 1);
            assert_1.default.ok(result.includes(versions[0])); // WIN32_X64 should be included (specific platform)
        });
        test('should handle higher version with specific platform vs lower version with universal platform', () => {
            // Scenario: newer version for specific platform vs older version with universal compatibility
            const higherVersionSpecificPlatform = aExtensionVersion('2.0.0', extensions_js_1.TargetPlatform.WIN32_X64);
            const lowerVersionUniversal = aExtensionVersion('1.5.0'); // UNDEFINED/universal platform
            const versions = [higherVersionSpecificPlatform, lowerVersionUniversal];
            const allTargetPlatforms = [extensions_js_1.TargetPlatform.WIN32_X64, extensions_js_1.TargetPlatform.DARWIN_X64];
            const result = (0, extensionGalleryService_js_1.filterLatestExtensionVersionsForTargetPlatform)(versions, extensions_js_1.TargetPlatform.WIN32_X64, allTargetPlatforms);
            // Both are compatible with WIN32_X64, but only the first release version should be included
            assert_1.default.strictEqual(result.length, 1);
            assert_1.default.ok(result.includes(higherVersionSpecificPlatform)); // First compatible release
            assert_1.default.ok(!result.includes(lowerVersionUniversal)); // Filtered (second compatible release)
        });
        test('should handle lower version with specific platform vs higher version with universal platform', () => {
            // Reverse scenario: older version for specific platform vs newer version with universal compatibility
            const lowerVersionSpecificPlatform = aExtensionVersion('1.0.0', extensions_js_1.TargetPlatform.WIN32_X64);
            const higherVersionUniversal = aExtensionVersion('2.0.0'); // UNDEFINED/universal platform
            const versions = [lowerVersionSpecificPlatform, higherVersionUniversal];
            const allTargetPlatforms = [extensions_js_1.TargetPlatform.WIN32_X64, extensions_js_1.TargetPlatform.DARWIN_X64];
            const result = (0, extensionGalleryService_js_1.filterLatestExtensionVersionsForTargetPlatform)(versions, extensions_js_1.TargetPlatform.WIN32_X64, allTargetPlatforms);
            // Both are compatible with WIN32_X64, but only the first release version should be included
            assert_1.default.strictEqual(result.length, 1);
            assert_1.default.ok(result.includes(lowerVersionSpecificPlatform)); // First compatible release
            assert_1.default.ok(!result.includes(higherVersionUniversal)); // Filtered (second compatible release)
        });
        test('should handle multiple specific platforms vs universal platform with version differences', () => {
            // Complex scenario with multiple platforms and universal compatibility
            const versions = [
                aExtensionVersion('2.0.0', extensions_js_1.TargetPlatform.WIN32_X64), // Highest version, specific platform
                aExtensionVersion('1.9.0', extensions_js_1.TargetPlatform.DARWIN_X64), // Lower version, different specific platform
                aExtensionVersion('1.8.0'), // Lowest version, universal platform
            ];
            const allTargetPlatforms = [extensions_js_1.TargetPlatform.WIN32_X64, extensions_js_1.TargetPlatform.DARWIN_X64, extensions_js_1.TargetPlatform.LINUX_X64];
            const result = (0, extensionGalleryService_js_1.filterLatestExtensionVersionsForTargetPlatform)(versions, extensions_js_1.TargetPlatform.WIN32_X64, allTargetPlatforms);
            // Should include:
            // - 2.0.0 WIN32_X64 (specific target platform match - replaces UNDEFINED if it came first)
            // - 1.9.0 DARWIN_X64 (non-compatible, included)
            assert_1.default.strictEqual(result.length, 2);
            assert_1.default.ok(result.includes(versions[0])); // 2.0.0 WIN32_X64
            assert_1.default.ok(result.includes(versions[1])); // 1.9.0 DARWIN_X64
        });
        test('should include universal platform when no specific platforms conflict', () => {
            // Test where universal platform is included because no specific platforms conflict
            const universalVersion = aExtensionVersion('1.0.0'); // UNDEFINED/universal platform
            const specificVersion = aExtensionVersion('1.0.0', extensions_js_1.TargetPlatform.LINUX_ARM64);
            const versions = [universalVersion, specificVersion];
            const allTargetPlatforms = [extensions_js_1.TargetPlatform.WIN32_X64, extensions_js_1.TargetPlatform.DARWIN_X64]; // Note: LINUX_ARM64 not in target platforms
            const result = (0, extensionGalleryService_js_1.filterLatestExtensionVersionsForTargetPlatform)(versions, extensions_js_1.TargetPlatform.WIN32_X64, allTargetPlatforms);
            // Universal is compatible with WIN32_X64, specific version is not compatible
            // So we should get: universal (first compatible release) + specific (non-compatible)
            assert_1.default.strictEqual(result.length, 2);
            assert_1.default.ok(result.includes(universalVersion)); // Compatible with WIN32_X64
            assert_1.default.ok(result.includes(specificVersion)); // Non-compatible, included
        });
        test('should include all non-compatible platform versions', () => {
            const version1 = aExtensionVersion('1.0.0', extensions_js_1.TargetPlatform.WIN32_X64);
            const version2 = aExtensionVersion('1.0.0', extensions_js_1.TargetPlatform.DARWIN_X64);
            const version3 = aPreReleaseExtensionVersion('1.1.0', extensions_js_1.TargetPlatform.LINUX_X64);
            const versions = [version1, version2, version3];
            const allTargetPlatforms = [extensions_js_1.TargetPlatform.WIN32_X64, extensions_js_1.TargetPlatform.DARWIN_X64, extensions_js_1.TargetPlatform.LINUX_X64];
            const result = (0, extensionGalleryService_js_1.filterLatestExtensionVersionsForTargetPlatform)(versions, extensions_js_1.TargetPlatform.WIN32_X64, allTargetPlatforms);
            assert_1.default.ok(result.includes(version2)); // Non-compatible, included
            assert_1.default.ok(result.includes(version3)); // Non-compatible, included
        });
        test('should prefer specific target platform over undefined when same version exists for both', () => {
            const undefinedVersion = aExtensionVersion('1.0.0'); // UNDEFINED platform, appears first
            const specificVersion = aExtensionVersion('1.0.0', extensions_js_1.TargetPlatform.WIN32_X64); // Specific platform, appears second
            const versions = [undefinedVersion, specificVersion];
            const allTargetPlatforms = [extensions_js_1.TargetPlatform.WIN32_X64];
            const result = (0, extensionGalleryService_js_1.filterLatestExtensionVersionsForTargetPlatform)(versions, extensions_js_1.TargetPlatform.WIN32_X64, allTargetPlatforms);
            // Should return the specific platform version (WIN32_X64), not the undefined one
            assert_1.default.strictEqual(result.length, 1);
            assert_1.default.strictEqual(result[0], specificVersion);
            assert_1.default.ok(!result.includes(undefinedVersion));
        });
        test('should replace undefined pre-release with specific platform pre-release', () => {
            const undefinedPreRelease = aPreReleaseExtensionVersion('1.0.0'); // UNDEFINED platform pre-release, appears first
            const specificPreRelease = aPreReleaseExtensionVersion('1.0.0', extensions_js_1.TargetPlatform.WIN32_X64); // Specific platform pre-release, appears second
            const versions = [undefinedPreRelease, specificPreRelease];
            const allTargetPlatforms = [extensions_js_1.TargetPlatform.WIN32_X64];
            const result = (0, extensionGalleryService_js_1.filterLatestExtensionVersionsForTargetPlatform)(versions, extensions_js_1.TargetPlatform.WIN32_X64, allTargetPlatforms);
            // Should return the specific platform pre-release, not the undefined one
            assert_1.default.strictEqual(result.length, 1);
            assert_1.default.strictEqual(result[0], specificPreRelease);
            assert_1.default.ok(!result.includes(undefinedPreRelease));
        });
        test('should handle explicit UNIVERSAL platform', () => {
            const universalVersion = aExtensionVersion('1.0.0', extensions_js_1.TargetPlatform.UNIVERSAL);
            const specificVersion = aExtensionVersion('1.0.0', extensions_js_1.TargetPlatform.WIN32_X64);
            const versions = [universalVersion, specificVersion];
            const allTargetPlatforms = [extensions_js_1.TargetPlatform.WIN32_X64];
            const result = (0, extensionGalleryService_js_1.filterLatestExtensionVersionsForTargetPlatform)(versions, extensions_js_1.TargetPlatform.WIN32_X64, allTargetPlatforms);
            // Should return the specific platform version, not the universal one
            assert_1.default.strictEqual(result.length, 1);
            assert_1.default.strictEqual(result[0], specificVersion);
            assert_1.default.ok(!result.includes(universalVersion));
        });
        test('should handle both release and pre-release with replacement', () => {
            // Both release and pre-release starting with undefined and then getting specific platform
            const undefinedRelease = aExtensionVersion('1.0.0'); // UNDEFINED release
            const specificRelease = aExtensionVersion('1.0.0', extensions_js_1.TargetPlatform.WIN32_X64); // Specific release
            const undefinedPreRelease = aPreReleaseExtensionVersion('1.1.0'); // UNDEFINED pre-release
            const specificPreRelease = aPreReleaseExtensionVersion('1.1.0', extensions_js_1.TargetPlatform.WIN32_X64); // Specific pre-release
            const versions = [undefinedRelease, undefinedPreRelease, specificRelease, specificPreRelease];
            const allTargetPlatforms = [extensions_js_1.TargetPlatform.WIN32_X64];
            const result = (0, extensionGalleryService_js_1.filterLatestExtensionVersionsForTargetPlatform)(versions, extensions_js_1.TargetPlatform.WIN32_X64, allTargetPlatforms);
            // Should return both specific platform versions
            assert_1.default.strictEqual(result.length, 2);
            assert_1.default.ok(result.includes(specificRelease));
            assert_1.default.ok(result.includes(specificPreRelease));
            assert_1.default.ok(!result.includes(undefinedRelease));
            assert_1.default.ok(!result.includes(undefinedPreRelease));
        });
        test('should not replace when specific platform is for different platform', () => {
            const undefinedVersion = aExtensionVersion('1.0.0'); // UNDEFINED, compatible with WIN32_X64
            const specificVersionDarwin = aExtensionVersion('1.0.0', extensions_js_1.TargetPlatform.DARWIN_X64); // Specific for DARWIN, not compatible with WIN32_X64
            const versions = [undefinedVersion, specificVersionDarwin];
            const allTargetPlatforms = [extensions_js_1.TargetPlatform.WIN32_X64, extensions_js_1.TargetPlatform.DARWIN_X64];
            const result = (0, extensionGalleryService_js_1.filterLatestExtensionVersionsForTargetPlatform)(versions, extensions_js_1.TargetPlatform.WIN32_X64, allTargetPlatforms);
            // Should return undefined version (compatible with WIN32_X64) and specific DARWIN version (non-compatible, always included)
            assert_1.default.strictEqual(result.length, 2);
            assert_1.default.ok(result.includes(undefinedVersion));
            assert_1.default.ok(result.includes(specificVersionDarwin));
        });
        test('should handle replacement with non-compatible versions in between', () => {
            const undefinedVersion = aExtensionVersion('1.0.0'); // UNDEFINED, compatible with WIN32_X64
            const nonCompatibleVersion = aExtensionVersion('0.9.0', extensions_js_1.TargetPlatform.LINUX_ARM64); // Non-compatible platform
            const specificVersion = aExtensionVersion('1.0.0', extensions_js_1.TargetPlatform.WIN32_X64); // Specific for WIN32_X64
            const versions = [undefinedVersion, nonCompatibleVersion, specificVersion];
            const allTargetPlatforms = [extensions_js_1.TargetPlatform.WIN32_X64, extensions_js_1.TargetPlatform.DARWIN_X64];
            const result = (0, extensionGalleryService_js_1.filterLatestExtensionVersionsForTargetPlatform)(versions, extensions_js_1.TargetPlatform.WIN32_X64, allTargetPlatforms);
            // Should return specific WIN32_X64 version (replacing undefined) and non-compatible LINUX_ARM64 version
            assert_1.default.strictEqual(result.length, 2);
            assert_1.default.ok(result.includes(specificVersion));
            assert_1.default.ok(result.includes(nonCompatibleVersion));
            assert_1.default.ok(!result.includes(undefinedVersion));
        });
    });
});
