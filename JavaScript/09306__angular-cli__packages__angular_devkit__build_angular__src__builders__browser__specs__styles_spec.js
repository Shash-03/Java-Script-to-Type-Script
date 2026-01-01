"use strict";
/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@angular-devkit/core");
const test_utils_1 = require("../../../testing/test-utils");
describe('Browser Builder styles', () => {
    const extensionsWithImportSupport = ['css', 'scss', 'less'];
    const extensionsWithVariableSupport = ['scss', 'less'];
    const imgSvg = `
    <svg width="100" height="100" xmlns="http://www.w3.org/2000/svg">
      <circle cx="50" cy="50" r="40" stroke="green" stroke-width="4" fill="yellow" />
    </svg>
  `;
    const target = { project: 'app', target: 'build' };
    let architect;
    beforeEach(async () => {
        await test_utils_1.host.initialize().toPromise();
        architect = (await (0, test_utils_1.createArchitect)(test_utils_1.host.root())).architect;
    });
    afterEach(async () => test_utils_1.host.restore().toPromise());
    it('supports global styles', async () => {
        const styles = [
            'src/input-style.css',
            { input: 'src/lazy-style.css', bundleName: 'lazy-style', inject: false },
            { input: 'src/pre-rename-style.css', bundleName: 'renamed-style' },
            { input: 'src/pre-rename-lazy-style.css', bundleName: 'renamed-lazy-style', inject: false },
        ];
        const cssMatches = {
            'styles.css': '.input-style',
            'lazy-style.css': '.lazy-style',
            'renamed-style.css': '.pre-rename-style',
            'renamed-lazy-style.css': '.pre-rename-lazy-style',
        };
        const cssIndexMatches = {
            'index.html': '<link rel="stylesheet" href="styles.css">' +
                '<link rel="stylesheet" href="renamed-style.css">',
        };
        test_utils_1.host.writeMultipleFiles({
            'src/string-style.css': '.string-style { color: red }',
            'src/input-style.css': '.input-style { color: red }',
            'src/lazy-style.css': '.lazy-style { color: red }',
            'src/pre-rename-style.css': '.pre-rename-style { color: red }',
            'src/pre-rename-lazy-style.css': '.pre-rename-lazy-style { color: red }',
        });
        const { files } = await (0, test_utils_1.browserBuild)(architect, test_utils_1.host, target, { styles });
        // Check css files were created.
        for (const cssFileName of Object.keys(cssMatches)) {
            expect(await files[cssFileName]).toMatch(cssMatches[cssFileName]);
        }
        // Check check index has styles in the right order.
        for (const cssIndexFileName of Object.keys(cssIndexMatches)) {
            expect(await files[cssIndexFileName]).toMatch(cssIndexMatches[cssIndexFileName]);
        }
    });
    it('supports empty styleUrls in components', async () => {
        test_utils_1.host.writeMultipleFiles({
            './src/app/app.component.ts': `
        import { Component } from '@angular/core';

        @Component({
          selector: 'app-root',
          standalone: false,
          templateUrl: './app.component.html',
          styleUrls: []
        })
        export class AppComponent {
          title = 'app';
        }
      `,
        });
        await (0, test_utils_1.browserBuild)(architect, test_utils_1.host, target);
    });
    it('supports autoprefixer with inline component styles in JIT mode', async () => {
        test_utils_1.host.writeMultipleFiles({
            './src/app/app.component.ts': `
        import { Component } from '@angular/core';

        @Component({
          selector: 'app-root',
          standalone: false,
          templateUrl: './app.component.html',
          styles: ['div { mask-composite: add; }'],
        })
        export class AppComponent {
          title = 'app';
        }
      `,
            '.browserslistrc': `
        Safari 15.4
        Edge 104
        Firefox 91
      `,
        });
        const { files } = await (0, test_utils_1.browserBuild)(architect, test_utils_1.host, target, { aot: false });
        expect(await files['main.js']).toContain('-webkit-mask-composite');
    });
    it('supports autoprefixer with inline component styles in AOT mode', async () => {
        test_utils_1.host.writeMultipleFiles({
            './src/app/app.component.ts': `
        import { Component } from '@angular/core';

        @Component({
          selector: 'app-root',
          standalone: false,
          templateUrl: './app.component.html',
          styles: ['div { mask-composite: add; }'],
        })
        export class AppComponent {
          title = 'app';
        }
      `,
            '.browserslistrc': `
        Safari 15.4
        Edge 104
        Firefox 91
      `,
        });
        const { files } = await (0, test_utils_1.browserBuild)(architect, test_utils_1.host, target, { aot: true });
        expect(await files['main.js']).toContain('-webkit-mask-composite');
    });
    it('supports autoprefixer with inline template styles in AOT mode', async () => {
        test_utils_1.host.writeMultipleFiles({
            './src/app/app.component.html': `
        <style>div { mask-composite: add; }</style>
        <div>{{ title }}</div>
      `,
            './src/app/app.component.ts': `
        import { Component } from '@angular/core';

        @Component({
          selector: 'app-root',
          standalone: false,
          templateUrl: './app.component.html',
          styles: 'div { font-weight: 500; }',
        })
        export class AppComponent {
          title = 'app';
        }
      `,
            '.browserslistrc': `
        Safari 15.4
        Edge 104
        Firefox 91
      `,
        });
        const { files } = await (0, test_utils_1.browserBuild)(architect, test_utils_1.host, target, { aot: true });
        expect(await files['main.js']).toContain('-webkit-mask-composite');
    });
    extensionsWithImportSupport.forEach((ext) => {
        it(`supports imports in ${ext} files`, async () => {
            test_utils_1.host.writeMultipleFiles({
                [`src/styles.${ext}`]: `
          @import './imported-styles.${ext}';
          body { background-color: #00f; }
        `,
                [`src/imported-styles.${ext}`]: 'p { background-color: #f00; }',
                [`src/app/app.component.${ext}`]: `
          @import './imported-component-styles.${ext}';
          .outer {
            .inner {
              background: #fff;
            }
          }
        `,
                [`src/app/imported-component-styles.${ext}`]: 'h1 { background: #000; }',
            });
            const matches = {
                'styles.css': new RegExp(
                // The global style should be there
                /p\s*{\s*background-color: #f00;\s*}(.|\n|\r)*/.source +
                    // The global style via import should be there
                    /body\s*{\s*background-color: #00f;\s*}/.source),
                'styles.css.map': /"mappings":".+"/,
                'main.js': new RegExp(
                // The component style should be there
                /h1(.|\n|\r)*background:\s*#000(.|\n|\r)*/.source +
                    // The component style via import should be there
                    /.outer(.|\n|\r)*.inner(.|\n|\r)*background:\s*#[fF]+/.source),
            };
            const overrides = {
                aot: true,
                sourceMap: true,
                styles: [`src/styles.${ext}`],
            };
            test_utils_1.host.replaceInFile('src/app/app.component.ts', './app.component.css', `./app.component.${ext}`);
            const { files } = await (0, test_utils_1.browserBuild)(architect, test_utils_1.host, target, overrides);
            for (const fileName of Object.keys(matches)) {
                expect(await files[fileName]).toMatch(matches[fileName]);
            }
        });
    });
    extensionsWithImportSupport.forEach((ext) => {
        it(`supports material imports in ${ext} files`, async () => {
            test_utils_1.host.writeMultipleFiles({
                [`src/styles.${ext}`]: `
          @import "@angular/material/prebuilt-themes/indigo-pink.css";
        `,
                [`src/app/app.component.${ext}`]: `
          @import "@angular/material/prebuilt-themes/indigo-pink.css";
        `,
            });
            test_utils_1.host.replaceInFile('src/app/app.component.ts', './app.component.css', `./app.component.${ext}`);
            const overrides = {
                styles: [{ input: `src/styles.${ext}` }],
            };
            await (0, test_utils_1.browserBuild)(architect, test_utils_1.host, target, overrides);
        });
    });
    extensionsWithVariableSupport.forEach((ext) => {
        it(`supports ${ext} includePaths`, async () => {
            let variableAssignment = '';
            let variablereference = '';
            if (ext === 'scss') {
                variableAssignment = '$primary-color:';
                variablereference = '$primary-color';
            }
            else if (ext === 'less') {
                variableAssignment = '@primary-color:';
                variablereference = '@primary-color';
            }
            test_utils_1.host.writeMultipleFiles({
                [`src/style-paths/variables.${ext}`]: `${variableAssignment} #f00;`,
                [`src/styles.${ext}`]: `
          @import 'variables';
          h1 { color: ${variablereference}; }
        `,
                [`src/app/app.component.${ext}`]: `
          @import 'variables';
          h2 { color: ${variablereference}; }
        `,
            });
            const matches = {
                'styles.css': /h1\s*{\s*color: #f00;\s*}/,
                'main.js': /h2\s*{\s*color: #f00;\s*}/,
            };
            test_utils_1.host.replaceInFile('src/app/app.component.ts', './app.component.css', `./app.component.${ext}`);
            const overrides = {
                styles: [`src/styles.${ext}`],
                stylePreprocessorOptions: {
                    includePaths: ['src/style-paths'],
                },
            };
            const { files } = await (0, test_utils_1.browserBuild)(architect, test_utils_1.host, target, overrides);
            for (const [fileName, match] of Object.entries(matches)) {
                expect(await files[fileName]).toMatch(match);
            }
        });
    });
    it(`supports font-awesome imports`, async () => {
        // font-awesome mock to avoid having an extra dependency.
        test_utils_1.host.writeMultipleFiles({
            'node_modules/font-awesome/scss/font-awesome.scss': `
        * { color: red }
      `,
        });
        test_utils_1.host.writeMultipleFiles({
            'src/styles.scss': `
        @import "font-awesome/scss/font-awesome";
      `,
        });
        const overrides = { styles: [`src/styles.scss`] };
        await (0, test_utils_1.browserBuild)(architect, test_utils_1.host, target, overrides);
    });
    it(`uses autoprefixer`, async () => {
        test_utils_1.host.writeMultipleFiles({
            'src/styles.css': core_1.tags.stripIndents `
        @import url(imported-styles.css);
        /* normal-comment */
        /*! important-comment */
        div { mask-composite: add; }`,
            'src/imported-styles.css': core_1.tags.stripIndents `
        /* normal-comment */
        /*! important-comment */
        section { mask-composite: add; }`,
            '.browserslistrc': `
        Safari 15.4
        Edge 104
        Firefox 91
      `,
        });
        const overrides = { optimization: false };
        const { files } = await (0, test_utils_1.browserBuild)(architect, test_utils_1.host, target, overrides);
        const content = await files['styles.css'];
        expect(content).toContain(core_1.tags.stripIndents `
      /* normal-comment */
      /*! important-comment */
      section { -webkit-mask-composite: source-over; mask-composite: add; }`);
        // Check separately because Webpack may add source file comments inbetween the rules
        expect(content).toContain(core_1.tags.stripIndents `
      /* normal-comment */
      /*! important-comment */
      div { -webkit-mask-composite: source-over; mask-composite: add; }`);
    });
    it(`minimizes css`, async () => {
        test_utils_1.host.writeMultipleFiles({
            'src/styles.css': core_1.tags.stripIndents `
        /* normal-comment */
        /*! important-comment */
        div { flex: 1 }`,
        });
        const overrides = { optimization: true };
        const { files } = await (0, test_utils_1.browserBuild)(architect, test_utils_1.host, target, overrides);
        expect(await files['styles.css']).toContain('/*! important-comment */');
    });
    // TODO: consider making this a unit test in the url processing plugins.
    it(`supports baseHref/deployUrl in resource urls`, async () => {
        // Use a large image for the relative ref so it cannot be inlined.
        test_utils_1.host.copyFile('src/spectrum.png', './src/assets/global-img-relative.png');
        test_utils_1.host.copyFile('src/spectrum.png', './src/assets/component-img-relative.png');
        test_utils_1.host.writeMultipleFiles({
            'src/styles.css': `
        h1 { background: url('/assets/global-img-absolute.svg'); }
        h2 { background: url('./assets/global-img-relative.png'); }
      `,
            'src/app/app.component.css': `
        h3 { background: url('/assets/component-img-absolute.svg'); }
        h4 { background: url('../assets/component-img-relative.png'); }
      `,
            'src/assets/global-img-absolute.svg': imgSvg,
            'src/assets/component-img-absolute.svg': imgSvg,
        });
        let { files } = await (0, test_utils_1.browserBuild)(architect, test_utils_1.host, target, { aot: true });
        // Check base paths are correctly generated.
        let styles = await files['styles.css'];
        let main = await files['main.js'];
        expect(styles).toContain(`url('/assets/global-img-absolute.svg')`);
        expect(styles).toContain(`url('global-img-relative.png')`);
        expect(main).toContain(`url('/assets/component-img-absolute.svg')`);
        expect(main).toContain(`url('component-img-relative.png')`);
        expect(test_utils_1.host.scopedSync().exists((0, core_1.normalize)('dist/assets/global-img-absolute.svg'))).toBe(true);
        expect(test_utils_1.host.scopedSync().exists((0, core_1.normalize)('dist/global-img-relative.png'))).toBe(true);
        expect(test_utils_1.host.scopedSync().exists((0, core_1.normalize)('dist/assets/component-img-absolute.svg'))).toBe(true);
        expect(test_utils_1.host.scopedSync().exists((0, core_1.normalize)('dist/component-img-relative.png'))).toBe(true);
        // Check urls with deploy-url scheme are used as is.
        files = (await (0, test_utils_1.browserBuild)(architect, test_utils_1.host, target, {
            baseHref: '/base/',
            deployUrl: 'http://deploy.url/',
        })).files;
        styles = await files['styles.css'];
        main = await files['main.js'];
        expect(styles).toContain(`url('/assets/global-img-absolute.svg')`);
        expect(main).toContain(`url('/assets/component-img-absolute.svg')`);
        // Check urls with base-href scheme are used as is (with deploy-url).
        files = (await (0, test_utils_1.browserBuild)(architect, test_utils_1.host, target, {
            baseHref: 'http://base.url/',
            deployUrl: 'deploy/',
        })).files;
        styles = await files['styles.css'];
        main = await files['main.js'];
        expect(styles).toContain(`url('/assets/global-img-absolute.svg')`);
        expect(main).toContain(`url('/assets/component-img-absolute.svg')`);
        // Check urls with deploy-url and base-href scheme only use deploy-url.
        files = (await (0, test_utils_1.browserBuild)(architect, test_utils_1.host, target, {
            baseHref: 'http://base.url/',
            deployUrl: 'http://deploy.url/',
        })).files;
        styles = await files['styles.css'];
        main = await files['main.js'];
        expect(styles).toContain(`url('/assets/global-img-absolute.svg')`);
        expect(main).toContain(`url('/assets/component-img-absolute.svg')`);
        // Check with schemeless base-href and deploy-url flags.
        files = (await (0, test_utils_1.browserBuild)(architect, test_utils_1.host, target, {
            baseHref: '/base/',
            deployUrl: 'deploy/',
        })).files;
        styles = await files['styles.css'];
        main = await files['main.js'];
        expect(styles).toContain(`url('/assets/global-img-absolute.svg')`);
        expect(main).toContain(`url('/assets/component-img-absolute.svg')`);
        // Check with identical base-href and deploy-url flags.
        files = (await (0, test_utils_1.browserBuild)(architect, test_utils_1.host, target, {
            baseHref: '/base/',
            deployUrl: '/base/',
        })).files;
        styles = await files['styles.css'];
        main = await files['main.js'];
        expect(styles).toContain(`url('/assets/global-img-absolute.svg')`);
        expect(main).toContain(`url('/assets/component-img-absolute.svg')`);
        // Check with only base-href flag.
        files = (await (0, test_utils_1.browserBuild)(architect, test_utils_1.host, target, {
            baseHref: '/base/',
        })).files;
        styles = await files['styles.css'];
        main = await files['main.js'];
        expect(styles).toContain(`url('/assets/global-img-absolute.svg')`);
        expect(main).toContain(`url('/assets/component-img-absolute.svg')`);
        // NOTE: Timeout for large amount of builds in test. Test should be split up when refactored.
    }, 4 * 60 * 1000);
    it(`supports inline javascript in less`, async () => {
        const overrides = { styles: [`src/styles.less`] };
        test_utils_1.host.writeMultipleFiles({
            'src/styles.less': `
        .myFunction() {
          @functions: ~\`(function () {
            return '';
          })()\`;
        }
        .myFunction();
      `,
        });
        await (0, test_utils_1.browserBuild)(architect, test_utils_1.host, target, overrides);
    });
    it('causes equal failure for tilde url()', async () => {
        test_utils_1.host.writeMultipleFiles({
            'src/styles.css': `
        body {
          background-image: url('~does-not-exist.jpg');
        }
      `,
        });
        const run = await architect.scheduleTarget(target, { optimization: true });
        await expectAsync(run.result).toBeResolvedTo(jasmine.objectContaining({ success: false }));
        await run.stop();
    });
    it('causes equal failure for tilde-slash url()', async () => {
        test_utils_1.host.writeMultipleFiles({
            'src/styles.css': `
        body {
          background-image: url('~/does-not-exist.jpg');
        }
      `,
        });
        const run = await architect.scheduleTarget(target, { optimization: true });
        await expectAsync(run.result).toBeResolvedTo(jasmine.objectContaining({ success: false }));
        await run.stop();
    });
    it('supports Protocol-relative Url', async () => {
        test_utils_1.host.writeMultipleFiles({
            'src/styles.css': `
        body {
          background-image: url('//cdn.com/classic-bg.jpg');
        }
      `,
        });
        const overrides = { optimization: true };
        const { files } = await (0, test_utils_1.browserBuild)(architect, test_utils_1.host, target, overrides);
        expect(await files['styles.css']).toContain('background-image:url(//cdn.com/classic-bg.jpg)');
    });
    it('supports fonts with space in filename', async () => {
        test_utils_1.host.writeMultipleFiles({
            'src/styles.css': `
        @font-face {
          font-family: "Font Awesome";
          src: url("./assets/fa solid-900.woff2") format("woff2");
        }

        body {
          font-family: "Font Awesome";
        }
      `,
            'src/assets/fa solid-900.woff2': '',
        });
        const { output } = await (0, test_utils_1.browserBuild)(architect, test_utils_1.host, target);
        expect(output.success).toBe(true);
    });
    extensionsWithImportSupport.forEach((ext) => {
        it(`retains declarations order in ${ext} files when using @import`, async () => {
            test_utils_1.host.writeMultipleFiles({
                [`src/styles-one.${ext}`]: core_1.tags.stripIndents `
            .one {
              color: #fff;
            }
          `,
                [`src/styles-two.${ext}`]: core_1.tags.stripIndents `
            .two {
              color: #fff;
            }
          `,
                // LESS doesn't support css imports by default.
                // See: https://github.com/less/less.js/issues/3188#issuecomment-374690630
                [`src/styles-three.${ext}`]: core_1.tags.stripIndents `
            @import ${ext === 'less' ? ' (css) ' : ''}url("https://fonts.googleapis.com/css?family=Roboto:400");
            .three {
              color: #fff;
            }
          `,
            });
            const overrides = {
                styles: [`src/styles-one.${ext}`, `src/styles-two.${ext}`, `src/styles-three.${ext}`],
            };
            const { files } = await (0, test_utils_1.browserBuild)(architect, test_utils_1.host, target, overrides);
            expect(await files['styles.css']).toMatch(/\.one(.|\n|\r)*\.two(.|\n|\r)*\.three/);
        });
        it(`adjusts relative resource URLs when using @import in ${ext} (global)`, async () => {
            test_utils_1.host.copyFile('src/spectrum.png', './src/more-styles/images/global-img-relative.png');
            test_utils_1.host.writeMultipleFiles({
                [`src/styles-one.${ext}`]: core_1.tags.stripIndents `
            @import "more-styles/styles-two.${ext}";
          `,
                [`src/more-styles/styles-two.${ext}`]: core_1.tags.stripIndents `
            .two {
              background-image: url(images/global-img-relative.png);
            }
          `,
            });
            const overrides = {
                sourceMap: false,
                styles: [`src/styles-one.${ext}`],
            };
            const { files } = await (0, test_utils_1.browserBuild)(architect, test_utils_1.host, target, overrides);
            expect(await files['styles.css']).toContain("'global-img-relative.png'");
        });
        it(`adjusts relative resource URLs when using @import in ${ext} (component)`, async () => {
            test_utils_1.host.copyFile('src/spectrum.png', './src/app/images/component-img-relative.png');
            test_utils_1.host.writeMultipleFiles({
                [`src/app/styles/component-styles.${ext}`]: `
            div { background-image: url(../images/component-img-relative.png); }
          `,
                [`src/app/app.component.${ext}`]: `
            @import "styles/component-styles.${ext}";
          `,
            });
            test_utils_1.host.replaceInFile('src/app/app.component.ts', './app.component.css', `./app.component.${ext}`);
            const overrides = {
                sourceMap: false,
            };
            await (0, test_utils_1.browserBuild)(architect, test_utils_1.host, target, overrides);
        });
    });
    it('should minify colors based on browser support', async () => {
        test_utils_1.host.writeMultipleFiles({
            'src/styles.css': `
        div { box-shadow: 0 3px 10px, rgba(0, 0, 0, 0.15); }
      `,
        });
        let result = await (0, test_utils_1.browserBuild)(architect, test_utils_1.host, target, { optimization: true });
        expect(await result.files['styles.css']).toContain('#00000026');
        await test_utils_1.host.restore().toPromise();
        await test_utils_1.host.initialize().toPromise();
        architect = (await (0, test_utils_1.createArchitect)(test_utils_1.host.root())).architect;
        // Edge 17 doesn't support #rrggbbaa colors
        // https://github.com/angular/angular-cli/issues/21594#:~:text=%23rrggbbaa%20hex%20color%20notation
        // While this browser is un-supported, this is used as a base case to test that the underlying
        // logic to pass the list of supported browsers to the css optimizer works.
        test_utils_1.host.writeMultipleFiles({
            'src/styles.css': `
        div { box-shadow: 0 3px 10px, rgba(0, 0, 0, 0.15); }
      `,
            '.browserslistrc': `edge 18`,
        });
        result = await (0, test_utils_1.browserBuild)(architect, test_utils_1.host, target, { optimization: true });
        expect(await result.files['styles.css']).toContain('rgba(0,0,0,.15)');
    }, 80000);
    it('works when using the same css file in `styles` and `stylesUrl`', async () => {
        test_utils_1.host.writeMultipleFiles({
            'src/styles.css': `
        div { color: red }
      `,
            './src/app/app.component.ts': `
        import { Component } from '@angular/core';

        @Component({
          selector: 'app-root',
          standalone: false,
          templateUrl: './app.component.html',
          styleUrls: ['../styles.css']
        })
        export class AppComponent {
          title = 'app';
        }
      `,
        });
        await (0, test_utils_1.browserBuild)(architect, test_utils_1.host, target, { styles: ['src/styles.css'] });
    });
    it('works when Data URI has escaped quote', async () => {
        const svgData = `"data:image/svg+xml;charset=utf-8,<svg width=/"16/" height=/"15/"></svg>"`;
        test_utils_1.host.writeMultipleFiles({
            'src/styles.css': `
        div { background: url(${svgData}) }
      `,
        });
        const result = await (0, test_utils_1.browserBuild)(architect, test_utils_1.host, target, { styles: ['src/styles.css'] });
        expect(await result.files['styles.css']).toContain(svgData);
    });
    it('works when Data URI has parenthesis', async () => {
        const svgData = '"data:image/svg+xml;charset=utf-8,<svg>' +
            `<mask id='clip'><g><circle mask='url(%23clip)' cx='11.5' cy='11.5' r='9.25'/><use xlink:href='#text' mask='url(#clip)'/></g>` +
            '</svg>"';
        test_utils_1.host.writeMultipleFiles({
            'src/styles.css': `
        div { background: url(${svgData}) }
      `,
        });
        const result = await (0, test_utils_1.browserBuild)(architect, test_utils_1.host, target, { styles: ['src/styles.css'] });
        expect(await result.files['styles.css']).toContain(svgData);
    });
});
