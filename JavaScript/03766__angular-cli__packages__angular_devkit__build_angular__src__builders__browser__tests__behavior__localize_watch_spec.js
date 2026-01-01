"use strict";
/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
Object.defineProperty(exports, "__esModule", { value: true });
const index_1 = require("../../index");
const setup_1 = require("../setup");
(0, setup_1.describeBuilder)(index_1.buildWebpackBrowser, setup_1.BROWSER_BUILDER_INFO, (harness) => {
    describe('Behavior: "localize works in watch mode"', () => {
        beforeEach(() => {
            harness.useProject('test', {
                root: '.',
                sourceRoot: 'src',
                cli: {
                    cache: {
                        enabled: false,
                    },
                },
                i18n: {
                    locales: {
                        'fr': 'src/locales/messages.fr.xlf',
                    },
                },
            });
        });
        it('localize works in watch mode', async () => {
            harness.useTarget('build', {
                ...setup_1.BASE_OPTIONS,
                watch: true,
                localize: true,
            });
            await harness.writeFile('src/app/app.component.html', `
          <p id="hello" i18n="An introduction header for this sample">Hello {{ title }}! </p>
        `);
            await harness.writeFile('src/locales/messages.fr.xlf', TRANSLATION_FILE_CONTENT);
            await harness.executeWithCases([
                async ({ result }) => {
                    expect(result?.success).toBe(true);
                    harness.expectFile('dist/fr/main.js').content.toContain('Bonjour');
                    // Trigger rebuild
                    await harness.appendToFile('src/app/app.component.html', '\n\n');
                },
                ({ result }) => {
                    expect(result?.success).toBe(true);
                    harness.expectFile('dist/fr/main.js').content.toContain('Bonjour');
                },
            ]);
        });
    });
});
const TRANSLATION_FILE_CONTENT = `
  <?xml version="1.0" encoding="UTF-8" ?>
  <xliff version="1.2" xmlns="urn:oasis:names:tc:xliff:document:1.2">
    <file target-language="en-US" datatype="plaintext" original="ng2.template">
      <body>
        <trans-unit id="4286451273117902052" datatype="html">
          <target>Bonjour <x id="INTERPOLATION" equiv-text="{{ title }}"/>! </target>
          <context-group purpose="location">
            <context context-type="targetfile">src/app/app.component.html</context>
            <context context-type="linenumber">2,3</context>
          </context-group>
          <note priority="1" from="description">An introduction header for this sample</note>
        </trans-unit>
      </body>
    </file>
  </xliff>
`;
