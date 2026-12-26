const axios = require('axios');
const qs = require('./utils/qs');

async function main() {
  const required = ['ACCOUNT', 'PASSWORD', 'SCHOOL_ID', 'ADDRESS', 'ADDRESS_NAME', 'LATITUDE', 'LONGITUDE'];
  const missing = required.filter(name => !process.env[name]);
  if (missing.length) throw new Error('Missing configuration: ' + missing.join(', '));

  const now = new Date();
  const beijing = new Date(now.getTime() + 8 * 60 * 60 * 1000);
  const minutes = beijing.getUTCHours() * 60 + beijing.getUTCMinutes();
  if (minutes < 480 || minutes > 510) throw new Error('Outside the permitted 08:00–08:30 Beijing time window.');

  const options = { headers: qs.headers, timeout: 15000 };
  const login = await axios.post(qs.loginApi, qs.data, options);
  const token = login.data && login.data.data && login.data.data.token;
  if (!token) throw new Error('Login failed; check the account and school settings.');
  const result = await axios.post(qs.signApi(token), qs.signdata, options);
  const code = result.data && result.data.code;
  console.log('Sign-in response code:', code);
  if (code !== 20000) throw new Error('Sign-in was not confirmed; check the service response.');
  console.log('Sign-in request accepted. Verify the record in 习讯云.');
}

main().catch(error => {
  console.error(error.response ? 'Request failed with HTTP ' + error.response.status : error.message);
  process.exitCode = 1;
});
