import test from 'node:test';
import assert from 'node:assert/strict';
import {PERMISSIONS,allowedPages,hasPermission} from '../src/permissions.js';
test('permission codes map directly to sidebar pages',()=>{assert.deepEqual(allowedPages({permissions:['WEBINAR','BROKER','CAREER']}),['careers','webinars','brokers']);assert(hasPermission({permissions:['USER_MANAGEMENT']},'users'));assert(!hasPermission({permissions:['CAREER']},'users'));assert.equal(Object.keys(PERMISSIONS).length,10);assert.equal(allowedPages({role:'SUPER_ADMIN',permissions:Object.values(PERMISSIONS)}).length,10);});
