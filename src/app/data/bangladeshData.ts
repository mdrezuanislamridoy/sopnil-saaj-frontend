// Bangladesh 8 Divisions with all 64 Districts
export interface District {
  name: string;
  bn: string;
}

export interface Division {
  name: string;
  bn: string;
  districts: District[];
}

export const BANGLADESH_DIVISIONS: Division[] = [
  {
    name: 'Dhaka',
    bn: 'ঢাকা',
    districts: [
      { name: 'Dhaka', bn: 'ঢাকা' },
      { name: 'Gazipur', bn: 'গাজীপুর' },
      { name: 'Narayanganj', bn: 'নারায়ণগঞ্জ' },
      { name: 'Narsingdi', bn: 'নরসিংদী' },
      { name: 'Manikganj', bn: 'মানিকগঞ্জ' },
      { name: 'Munshiganj', bn: 'মুন্সীগঞ্জ' },
      { name: 'Rajbari', bn: 'রাজবাড়ী' },
      { name: 'Madaripur', bn: 'মাদারীপুর' },
      { name: 'Shariatpur', bn: 'শরীয়তপুর' },
      { name: 'Gopalganj', bn: 'গোপালগঞ্জ' },
      { name: 'Faridpur', bn: 'ফরিদপুর' },
      { name: 'Kishoreganj', bn: 'কিশোরগঞ্জ' },
      { name: 'Tangail', bn: 'টাঙ্গাইল' },
    ],
  },
  {
    name: 'Chattogram',
    bn: 'চট্টগ্রাম',
    districts: [
      { name: 'Chattogram', bn: 'চট্টগ্রাম' },
      { name: "Cox's Bazar", bn: 'কক্সবাজার' },
      { name: 'Rangamati', bn: 'রাঙ্গামাটি' },
      { name: 'Bandarban', bn: 'বান্দরবান' },
      { name: 'Khagrachhari', bn: 'খাগড়াছড়ি' },
      { name: 'Feni', bn: 'ফেনী' },
      { name: 'Lakshmipur', bn: 'লক্ষ্মীপুর' },
      { name: 'Noakhali', bn: 'নোয়াখালী' },
      { name: 'Comilla', bn: 'কুমিল্লা' },
      { name: 'Chandpur', bn: 'চাঁদপুর' },
      { name: 'Brahmanbaria', bn: 'ব্রাহ্মণবাড়িয়া' },
    ],
  },
  {
    name: 'Rajshahi',
    bn: 'রাজশাহী',
    districts: [
      { name: 'Rajshahi', bn: 'রাজশাহী' },
      { name: 'Natore', bn: 'নাটোর' },
      { name: 'Naogaon', bn: 'নওগাঁ' },
      { name: 'Chapai Nawabganj', bn: 'চাঁপাই নবাবগঞ্জ' },
      { name: 'Pabna', bn: 'পাবনা' },
      { name: 'Sirajganj', bn: 'সিরাজগঞ্জ' },
      { name: 'Bogura', bn: 'বগুড়া' },
      { name: 'Joypurhat', bn: 'জয়পুরহাট' },
    ],
  },
  {
    name: 'Khulna',
    bn: 'খুলনা',
    districts: [
      { name: 'Khulna', bn: 'খুলনা' },
      { name: 'Bagerhat', bn: 'বাগেরহাট' },
      { name: 'Satkhira', bn: 'সাতক্ষীরা' },
      { name: 'Jessore', bn: 'যশোর' },
      { name: 'Narail', bn: 'নড়াইল' },
      { name: 'Magura', bn: 'মাগুরা' },
      { name: 'Jhenaidah', bn: 'ঝিনাইদাহ' },
      { name: 'Kushtia', bn: 'কুষ্টিয়া' },
      { name: 'Chuadanga', bn: 'চুয়াডাঙ্গা' },
      { name: 'Meherpur', bn: 'মেহেরপুর' },
    ],
  },
  {
    name: 'Barishal',
    bn: 'বরিশাল',
    districts: [
      { name: 'Barishal', bn: 'বরিশাল' },
      { name: 'Bhola', bn: 'ভোলা' },
      { name: 'Patuakhali', bn: 'পটুয়াখালী' },
      { name: 'Pirojpur', bn: 'পিরোজপুর' },
      { name: 'Jhalokathi', bn: 'ঝালকাঠি' },
      { name: 'Barguna', bn: 'বরগুনা' },
    ],
  },
  {
    name: 'Sylhet',
    bn: 'সিলেট',
    districts: [
      { name: 'Sylhet', bn: 'সিলেট' },
      { name: 'Moulvibazar', bn: 'মৌলভীবাজার' },
      { name: 'Habiganj', bn: 'হবিগঞ্জ' },
      { name: 'Sunamganj', bn: 'সুনামগঞ্জ' },
    ],
  },
  {
    name: 'Rangpur',
    bn: 'রংপুর',
    districts: [
      { name: 'Rangpur', bn: 'রংপুর' },
      { name: 'Dinajpur', bn: 'দিনাজপুর' },
      { name: 'Kurigram', bn: 'কুড়িগ্রাম' },
      { name: 'Gaibandha', bn: 'গাইবান্ধা' },
      { name: 'Nilphamari', bn: 'নীলফামারী' },
      { name: 'Lalmonirhat', bn: 'লালমনিরহাট' },
      { name: 'Thakurgaon', bn: 'ঠাকুরগাঁও' },
      { name: 'Panchagarh', bn: 'পঞ্চগড়' },
    ],
  },
  {
    name: 'Mymensingh',
    bn: 'ময়মনসিংহ',
    districts: [
      { name: 'Mymensingh', bn: 'ময়মনসিংহ' },
      { name: 'Jamalpur', bn: 'জামালপুর' },
      { name: 'Sherpur', bn: 'শেরপুর' },
      { name: 'Netrokona', bn: 'নেত্রকোণা' },
    ],
  },
];


export function getShippingCharge(district: string): number {
  if (!district) return 0;
  if (district === 'Dhaka') return 80;
  const dhakaAdjacent = ['Gazipur', 'Narayanganj', 'Narsingdi', 'Manikganj', 'Munshiganj'];
  if (dhakaAdjacent.includes(district)) return 100;
  return 150;
}

export function getShippingLabel(charge: number): string {
  if (charge === 80) return 'ঢাকা সিটি ডেলিভারি — ৳৮০';
  if (charge === 100) return 'ঢাকার আশেপাশে ডেলিভারি — ৳১০০';
  if (charge === 150) return 'সারাদেশে ডেলিভারি — ৳১৫০';
  return '';
}
