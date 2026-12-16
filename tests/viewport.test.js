import {test} from 'node:test';import assert from 'node:assert/strict';import {fitSize,isResizeObserverWarning} from '../src/viewport.js';
test('fit preserves aspect and does not upscale',()=>{assert.deepEqual(fitSize(1200,1400,600,700),[600,700]);assert.deepEqual(fitSize(1200,1400,2400,2800),[1200,1400]);});
test('small viewport never overflows due to minimum scale',()=>assert.deepEqual(fitSize(8000,4000,100,50),[100,50]));
test('hidden and invalid viewports produce no geometry writes',()=>{assert.equal(fitSize(1200,1400,0,0),null);assert.equal(fitSize(1200,1400,400,500,'bad'),null);});
test('zoom and repeated fit remain stable',()=>{assert.deepEqual(fitSize(1200,1400,600,700,'2'),[2400,2800]);assert.deepEqual(fitSize(1200,1400,600,700),fitSize(1200,1400,600,700));});
test('only ResizeObserver loop warnings are filtered',()=>{assert.ok(isResizeObserverWarning('ResizeObserver loop completed with undelivered notifications.'));assert.ok(isResizeObserverWarning('ResizeObserver loop limit exceeded'));assert.equal(isResizeObserverWarning('Worker crashed'),false);});
