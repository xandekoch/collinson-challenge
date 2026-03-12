import { setDefaultResultOrder } from 'dns';
setDefaultResultOrder('ipv4first');

import { getCityForecast } from './src/services/meteo.service';

async function test() {
  try {
    const res1 = await getCityForecast('Moscou');
    console.log('res 1 success:', res1.name);
    const res2 = await getCityForecast('Moscou');
    console.log('res 2 success:', res2.name);
  } catch(e) {
    console.error('Error occurred:', e);
  }
}

test();
