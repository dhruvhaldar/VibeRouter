import handler from './api/calculate.js';

function mockRes() {
    const res = {};
    res.status = (code) => {
        res.statusCode = code;
        return res;
    };
    res.json = (data) => {
        res.data = data;
        return res;
    };
    return res;
}

function runTest(name, reqBody, expectedStatus, expectedError) {
    const req = { method: 'POST', body: reqBody };
    const res = mockRes();
    handler(req, res);
    if (res.statusCode !== expectedStatus) {
        console.error(`❌ ${name} failed: Expected status ${expectedStatus}, got ${res.statusCode}`);
        return false;
    }
    if (expectedError && res.data.error !== expectedError) {
        console.error(`❌ ${name} failed: Expected error "${expectedError}", got "${res.data.error}"`);
        return false;
    }
    console.log(`✅ ${name} passed`);
    return true;
}

let allPassed = true;

allPassed &= runTest('Valid locations', {
    locations: [
        { name: 'City 1', lat: 10, lon: 20 },
        { name: 'City 2', lat: 30, lon: 40 }
    ]
}, 200);

allPassed &= runTest('Missing lat/lon', {
    locations: [
        { name: 'City 1', lat: 10 },
        { name: 'City 2', lat: 30, lon: 40 }
    ]
}, 400, 'All locations must have valid numeric lat and lon properties.');

allPassed &= runTest('Invalid lat/lon (NaN)', {
    locations: [
        { name: 'City 1', lat: NaN, lon: 20 },
        { name: 'City 2', lat: 30, lon: 40 }
    ]
}, 400, 'All locations must have valid numeric lat and lon properties.');

allPassed &= runTest('Invalid lat/lon (string)', {
    locations: [
        { name: 'City 1', lat: "10", lon: 20 },
        { name: 'City 2', lat: 30, lon: 40 }
    ]
}, 400, 'All locations must have valid numeric lat and lon properties.');

allPassed &= runTest('Missing locations', {}, 400, 'Need at least 2 locations to form a route.');

allPassed &= runTest('Less than 2 locations', {
    locations: [
        { name: 'City 1', lat: 10, lon: 20 }
    ]
}, 400, 'Need at least 2 locations to form a route.');

if (allPassed) {
    console.log('\nAll tests passed! 🎉');
} else {
    console.error('\nSome tests failed. 😢');
    process.exit(1);
}
