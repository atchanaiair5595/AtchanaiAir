// ดึงพยากรณ์อากาศโคราช (ร้านอัชนัยแอร์ สาขา มทส.) จาก MET Norway แล้วเขียนเป็น weather.json
// ใช้งานโดย GitHub Actions ทุก 2 ชั่วโมง · ข้อมูล CC BY 4.0 MET Norway
import { writeFileSync } from 'node:fs';

const LAT = 14.858, LON = 102.029;
const URL = `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${LAT}&lon=${LON}`;
const res = await fetch(URL, { headers: { 'User-Agent': 'atchanaiair-korat.com weather widget atchanaiair@gmail.com' } });
if (!res.ok) { console.error('MET error', res.status); process.exit(0); } // ไม่ทำให้ workflow ล้ม ใช้ไฟล์เดิมต่อ
const data = await res.json();
const ts = data.properties.timeseries;
const now = ts[0];
const next12 = ts.slice(0, 13).map(t => t.data.instant.details.air_temperature);
const next24 = ts.slice(0, 25).map(t => t.data.instant.details.air_temperature);
const rain6h = ts.slice(0, 6).reduce((s, t) => s + (t.data.next_1_hours?.details?.precipitation_amount || 0), 0);
const out = {
  updated: new Date().toISOString(),
  time: now.time,
  temp: Math.round(now.data.instant.details.air_temperature * 10) / 10,
  rh: Math.round(now.data.instant.details.relative_humidity),
  symbol: now.data.next_1_hours?.summary?.symbol_code || now.data.next_6_hours?.summary?.symbol_code || '',
  rain6h: Math.round(rain6h * 10) / 10,
  tmax12: Math.max(...next12),
  tmin12: Math.min(...next12),
  tmax24: Math.max(...next24),
  tmin24: Math.min(...next24),
  source: 'MET Norway (CC BY 4.0)'
};
writeFileSync('weather.json', JSON.stringify(out) + '\n');
console.log(out);
