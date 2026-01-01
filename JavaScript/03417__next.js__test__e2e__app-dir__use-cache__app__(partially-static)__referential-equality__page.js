"use strict";
/* eslint-disable no-self-compare */
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = Page;
async function getObject(arg) {
    'use cache';
    return { arg };
}
async function getObjectWithBoundArgs(arg) {
    async function getCachedObject() {
        'use cache';
        return { arg };
    }
    return getCachedObject();
}
async function Page() {
    return (<>
      <h2>With normal args</h2>
      <p>
        Two <span style={{ whiteSpace: 'pre' }}>"use cache"</span> invocations
        with the same arg return the same result:{' '}
        <strong id="same-arg">
          {String((await getObject(1)) === (await getObject(1)))}
        </strong>
      </p>
      <p>
        Two <span style={{ whiteSpace: 'pre' }}>"use cache"</span> invocations
        with different args return different results:{' '}
        <strong id="different-args">
          {String((await getObject(1)) !== (await getObject(2)))}
        </strong>
      </p>

      <h2>With bound args</h2>
      <p>
        Two <span style={{ whiteSpace: 'pre' }}>"use cache"</span> invocations
        with the same bound arg return the same result:{' '}
        <strong id="same-bound-arg">
          {String((await getObjectWithBoundArgs(1)) ===
            (await getObjectWithBoundArgs(1)))}
        </strong>
      </p>
      <p>
        Two <span style={{ whiteSpace: 'pre' }}>"use cache"</span> invocations
        with different bound args return different results:{' '}
        <strong id="different-bound-args">
          {String((await getObjectWithBoundArgs(1)) !==
            (await getObjectWithBoundArgs(2)))}
        </strong>
      </p>
    </>);
}
