export interface RtoCode {
  state: string;
  stateCode: string;
  district: string;
  code: string;
}

export const RTO_CODES: RtoCode[] = [
  { state: 'Maharashtra', stateCode: 'MH', district: 'Mumbai West', code: '01' },
  { state: 'Maharashtra', stateCode: 'MH', district: 'Mumbai East', code: '02' },
  { state: 'Maharashtra', stateCode: 'MH', district: 'Mumbai Central', code: '03' },
  { state: 'Maharashtra', stateCode: 'MH', district: 'Thane', code: '04' },
  { state: 'Maharashtra', stateCode: 'MH', district: 'Pune', code: '12' },
  { state: 'Maharashtra', stateCode: 'MH', district: 'Nashik', code: '15' },
  { state: 'Maharashtra', stateCode: 'MH', district: 'Nagpur', code: '31' },
  { state: 'Maharashtra', stateCode: 'MH', district: 'Aurangabad', code: '20' },
  { state: 'Delhi', stateCode: 'DL', district: 'New Delhi', code: '01' },
  { state: 'Delhi', stateCode: 'DL', district: 'New Delhi', code: '02' },
  { state: 'Delhi', stateCode: 'DL', district: 'New Delhi', code: '03' },
  { state: 'Delhi', stateCode: 'DL', district: 'New Delhi', code: '08' },
  { state: 'Karnataka', stateCode: 'KA', district: 'Bengaluru Central', code: '01' },
  { state: 'Karnataka', stateCode: 'KA', district: 'Bengaluru West', code: '02' },
  { state: 'Karnataka', stateCode: 'KA', district: 'Bengaluru East', code: '03' },
  { state: 'Karnataka', stateCode: 'KA', district: 'Bengaluru South', code: '04' },
  { state: 'Karnataka', stateCode: 'KA', district: 'Mysuru', code: '09' },
  { state: 'Karnataka', stateCode: 'KA', district: 'Mangaluru', code: '19' },
  { state: 'Tamil Nadu', stateCode: 'TN', district: 'Chennai Central', code: '01' },
  { state: 'Tamil Nadu', stateCode: 'TN', district: 'Chennai West', code: '02' },
  { state: 'Tamil Nadu', stateCode: 'TN', district: 'Chennai East', code: '09' },
  { state: 'Tamil Nadu', stateCode: 'TN', district: 'Coimbatore', code: '38' },
  { state: 'Tamil Nadu', stateCode: 'TN', district: 'Madurai', code: '58' },
  { state: 'Tamil Nadu', stateCode: 'TN', district: 'Salem', code: '30' },
  { state: 'Telangana', stateCode: 'TS', district: 'Hyderabad Central', code: '07' },
  { state: 'Telangana', stateCode: 'TS', district: 'Hyderabad East', code: '08' },
  { state: 'Telangana', stateCode: 'TS', district: 'Hyderabad West', code: '09' },
  { state: 'Telangana', stateCode: 'TS', district: 'Hyderabad South', code: '10' },
  { state: 'Telangana', stateCode: 'TS', district: 'Warangal', code: '21' },
  { state: 'Gujarat', stateCode: 'GJ', district: 'Ahmedabad', code: '01' },
  { state: 'Gujarat', stateCode: 'GJ', district: 'Surat', code: '05' },
  { state: 'Gujarat', stateCode: 'GJ', district: 'Vadodara', code: '06' },
  { state: 'Gujarat', stateCode: 'GJ', district: 'Rajkot', code: '03' },
  { state: 'Uttar Pradesh', stateCode: 'UP', district: 'Lucknow', code: '32' },
  { state: 'Uttar Pradesh', stateCode: 'UP', district: 'Kanpur', code: '78' },
  { state: 'Uttar Pradesh', stateCode: 'UP', district: 'Noida', code: '16' },
  { state: 'Uttar Pradesh', stateCode: 'UP', district: 'Ghaziabad', code: '14' },
  { state: 'Uttar Pradesh', stateCode: 'UP', district: 'Varanasi', code: '65' },
  { state: 'Uttar Pradesh', stateCode: 'UP', district: 'Agra', code: '80' },
  { state: 'West Bengal', stateCode: 'WB', district: 'Kolkata', code: '01' },
  { state: 'West Bengal', stateCode: 'WB', district: 'Kolkata North', code: '02' },
  { state: 'West Bengal', stateCode: 'WB', district: 'Kolkata South', code: '03' },
  { state: 'Rajasthan', stateCode: 'RJ', district: 'Jaipur', code: '14' },
  { state: 'Rajasthan', stateCode: 'RJ', district: 'Jodhpur', code: '19' },
  { state: 'Rajasthan', stateCode: 'RJ', district: 'Udaipur', code: '27' },
  { state: 'Kerala', stateCode: 'KL', district: 'Thiruvananthapuram', code: '01' },
  { state: 'Kerala', stateCode: 'KL', district: 'Kochi', code: '07' },
  { state: 'Kerala', stateCode: 'KL', district: 'Kozhikode', code: '11' },
  { state: 'Punjab', stateCode: 'PB', district: 'Chandigarh', code: '65' },
  { state: 'Punjab', stateCode: 'PB', district: 'Ludhiana', code: '10' },
  { state: 'Punjab', stateCode: 'PB', district: 'Amritsar', code: '02' },
  { state: 'Haryana', stateCode: 'HR', district: 'Gurugram', code: '26' },
  { state: 'Haryana', stateCode: 'HR', district: 'Faridabad', code: '51' },
  { state: 'Bihar', stateCode: 'BR', district: 'Patna', code: '01' },
  { state: 'Odisha', stateCode: 'OD', district: 'Bhubaneswar', code: '02' },
  { state: 'Madhya Pradesh', stateCode: 'MP', district: 'Bhopal', code: '04' },
  { state: 'Madhya Pradesh', stateCode: 'MP', district: 'Indore', code: '09' },
  { state: 'Assam', stateCode: 'AS', district: 'Guwahati', code: '01' },
  { state: 'Chhattisgarh', stateCode: 'CG', district: 'Raipur', code: '04' },
  { state: 'Andhra Pradesh', stateCode: 'AP', district: 'Vijayawada', code: '16' },
  { state: 'Goa', stateCode: 'GA', district: 'Panaji', code: '01' },
  { state: 'Uttarakhand', stateCode: 'UK', district: 'Dehradun', code: '07' },
  { state: 'Jharkhand', stateCode: 'JH', district: 'Ranchi', code: '01' },
];

const codeIndex = new Map<string, RtoCode>();
for (const rto of RTO_CODES) {
  const key = rto.stateCode + rto.code;
  if (!codeIndex.has(key)) codeIndex.set(key, rto);
}

export function lookupPlatePrefix(plate: string): RtoCode | null {
  const normalized = plate.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  if (normalized.length < 4) return null;
  const stateCode = normalized.slice(0, 2);
  const districtCode = normalized.slice(2, 4);
  return codeIndex.get(stateCode + districtCode) ?? null;
}

export function deriveCity(plate: string): string | null {
  const rto = lookupPlatePrefix(plate);
  return rto ? `${rto.district}, ${rto.state}` : null;
}

export function deriveCityShort(plate: string): string | null {
  const rto = lookupPlatePrefix(plate);
  if (!rto) return null;
  const district = rto.district.replace(/ (Central|West|East|South|North)$/, '');
  return `${district}, ${rto.state}`;
}