import { vincentyInverse } from '../src/lib/map/geodetic-engine';
import { createHmac } from 'crypto';

function testGeodeticEngine() {
  const p1 = { latitude: 6.4281, longitude: 3.4219 };
  const p2 = { latitude: 6.4312, longitude: 3.4250 };
  const result = vincentyInverse(p1, p2);
  console.log('✅ Geodetic Engine: ' + result.distanceM.toFixed(2) + 'm');
}

function testCryptoSigning() {
  const secret = 'dev_session_token_secret_string';
  const data = JSON.stringify({ userId: 'test-user', lat: 6.4281, lng: 3.4219 });
  const hash = createHmac('sha256', secret).update(data).digest('hex');
  console.log('✅ Crypto Signing: ' + hash.substring(0, 8) + '...');
}

testGeodeticEngine();
testCryptoSigning();