export interface DistrictUdidStat {
  districtId: string;
  nameEn: string;
  nameTa: string;
  upTo3m: number;
  threeTo6m: number;
  over6m: number;
  totalPending: number;
  generated3m: number;
  avgDays: number;
}

export interface UdidPayload {
  sourceStatus: 'live-verified' | 'snapshot';
  portalReachable: boolean;
  portalLastModified: string | null;
  checkedAt: string;
  dataAsOfDate: string; // "23/12/2026" from swavlambancard.gov.in/dashboardchart
  sourceUrls: {
    dashboardChart: string;
    pendencyReport: string;
    statewiseReport: string;
  };
  allIndia: {
    male: number;
    female: number;
    other: number;
    total: number;
    noteEn: string;
    noteTa: string;
  };
  tamilNadu: {
    aggregated: {
      male: number;
      female: number;
      other: number;
      total: number;
    };
    statewiseReport: {
      totalCards: number;
      generated1Year: number;
      generated3Months: number;
    };
    pendencySummary: {
      upTo3m: number;
      threeTo6m: number;
      over6m: number;
      totalPending: number;
      generated3m: number;
      avgDays: number;
    };
  };
  districts: DistrictUdidStat[];
}

export const UDID_DISTRICT_STATS: DistrictUdidStat[] = [
  { districtId: 'ariyalur', nameEn: 'Ariyalur', nameTa: 'அரியலூர்', upTo3m: 33, threeTo6m: 1, over6m: 1, totalPending: 35, generated3m: 475, avgDays: 52 },
  { districtId: 'chengalpattu', nameEn: 'Chengalpattu', nameTa: 'செங்கல்பட்டு', upTo3m: 361, threeTo6m: 53, over6m: 154, totalPending: 568, generated3m: 755, avgDays: 99 },
  { districtId: 'chennai', nameEn: 'Chennai', nameTa: 'சென்னை', upTo3m: 375, threeTo6m: 245, over6m: 386, totalPending: 1006, generated3m: 2317, avgDays: 64 },
  { districtId: 'coimbatore', nameEn: 'Coimbatore', nameTa: 'கோயம்புத்தூர்', upTo3m: 336, threeTo6m: 307, over6m: 97, totalPending: 740, generated3m: 2173, avgDays: 121 },
  { districtId: 'cuddalore', nameEn: 'Cuddalore', nameTa: 'கடலூர்', upTo3m: 515, threeTo6m: 69, over6m: 63, totalPending: 647, generated3m: 966, avgDays: 147 },
  { districtId: 'dharmapuri', nameEn: 'Dharmapuri', nameTa: 'தருமபுரி', upTo3m: 193, threeTo6m: 24, over6m: 28, totalPending: 245, generated3m: 582, avgDays: 16 },
  { districtId: 'dindigul', nameEn: 'Dindigul', nameTa: 'திண்டுக்கல்', upTo3m: 437, threeTo6m: 33, over6m: 109, totalPending: 579, generated3m: 921, avgDays: 45 },
  { districtId: 'erode', nameEn: 'Erode', nameTa: 'ஈரோடு', upTo3m: 127, threeTo6m: 2, over6m: 15, totalPending: 144, generated3m: 2130, avgDays: 62 },
  { districtId: 'kallakurichi', nameEn: 'Kallakurichi', nameTa: 'கள்ளக்குறிச்சி', upTo3m: 172, threeTo6m: 22, over6m: 91, totalPending: 285, generated3m: 1413, avgDays: 117 },
  { districtId: 'kancheepuram', nameEn: 'Kancheepuram', nameTa: 'காஞ்சிபுரம்', upTo3m: 346, threeTo6m: 45, over6m: 27, totalPending: 418, generated3m: 1044, avgDays: 166 },
  { districtId: 'kanniyakumari', nameEn: 'Kanniyakumari', nameTa: 'கன்னியாகுமரி', upTo3m: 95, threeTo6m: 10, over6m: 1, totalPending: 106, generated3m: 849, avgDays: 24 },
  { districtId: 'karur', nameEn: 'Karur', nameTa: 'கரூர்', upTo3m: 107, threeTo6m: 34, over6m: 68, totalPending: 209, generated3m: 1026, avgDays: 123 },
  { districtId: 'krishnagiri', nameEn: 'Krishnagiri', nameTa: 'கிருஷ்ணகிரி', upTo3m: 213, threeTo6m: 9, over6m: 18, totalPending: 240, generated3m: 1065, avgDays: 291 },
  { districtId: 'madurai', nameEn: 'Madurai', nameTa: 'மதுரை', upTo3m: 205, threeTo6m: 85, over6m: 208, totalPending: 498, generated3m: 1245, avgDays: 82 },
  { districtId: 'mayiladuthurai', nameEn: 'Mayiladuthurai', nameTa: 'மயிலாடுதுறை', upTo3m: 2, threeTo6m: 0, over6m: 1, totalPending: 3, generated3m: 545, avgDays: 16 },
  { districtId: 'nagapattinam', nameEn: 'Nagapattinam', nameTa: 'நாகப்பட்டினம்', upTo3m: 88, threeTo6m: 11, over6m: 5, totalPending: 104, generated3m: 402, avgDays: 24 },
  { districtId: 'namakkal', nameEn: 'Namakkal', nameTa: 'நாமக்கல்', upTo3m: 89, threeTo6m: 25, over6m: 63, totalPending: 177, generated3m: 727, avgDays: 118 },
  { districtId: 'perambalur', nameEn: 'Perambalur', nameTa: 'பெரம்பலூர்', upTo3m: 10, threeTo6m: 8, over6m: 8, totalPending: 26, generated3m: 629, avgDays: 160 },
  { districtId: 'pudukkottai', nameEn: 'Pudukkottai', nameTa: 'புதுக்கோட்டை', upTo3m: 275, threeTo6m: 58, over6m: 100, totalPending: 433, generated3m: 741, avgDays: 47 },
  { districtId: 'ramanathapuram', nameEn: 'Ramanathapuram', nameTa: 'இராமநாதபுரம்', upTo3m: 199, threeTo6m: 34, over6m: 30, totalPending: 263, generated3m: 587, avgDays: 16 },
  { districtId: 'ranipet', nameEn: 'Ranipet', nameTa: 'இராணிப்பேட்டை', upTo3m: 8, threeTo6m: 0, over6m: 0, totalPending: 8, generated3m: 1911, avgDays: 88 },
  { districtId: 'salem', nameEn: 'Salem', nameTa: 'சேலம்', upTo3m: 1514, threeTo6m: 303, over6m: 187, totalPending: 2004, generated3m: 1925, avgDays: 51 },
  { districtId: 'sivaganga', nameEn: 'Sivaganga', nameTa: 'சிவகங்கை', upTo3m: 503, threeTo6m: 47, over6m: 180, totalPending: 730, generated3m: 544, avgDays: 10 },
  { districtId: 'tenkasi', nameEn: 'Tenkasi', nameTa: 'தென்காசி', upTo3m: 596, threeTo6m: 300, over6m: 331, totalPending: 1227, generated3m: 816, avgDays: 104 },
  { districtId: 'thanjavur', nameEn: 'Thanjavur', nameTa: 'தஞ்சாவூர்', upTo3m: 224, threeTo6m: 14, over6m: 17, totalPending: 255, generated3m: 860, avgDays: 106 },
  { districtId: 'nilgiris', nameEn: 'The Nilgiris', nameTa: 'நீலகிரி', upTo3m: 137, threeTo6m: 21, over6m: 53, totalPending: 211, generated3m: 130, avgDays: 35 },
  { districtId: 'theni', nameEn: 'Theni', nameTa: 'தேனி', upTo3m: 294, threeTo6m: 26, over6m: 39, totalPending: 359, generated3m: 822, avgDays: 57 },
  { districtId: 'tiruvallur', nameEn: 'Tiruvallur', nameTa: 'திருவள்ளூர்', upTo3m: 587, threeTo6m: 54, over6m: 142, totalPending: 783, generated3m: 1524, avgDays: 85 },
  { districtId: 'tiruvarur', nameEn: 'Tiruvarur', nameTa: 'திருவாரூர்', upTo3m: 84, threeTo6m: 25, over6m: 22, totalPending: 131, generated3m: 619, avgDays: 26 },
  { districtId: 'thoothukudi', nameEn: 'Thoothukudi', nameTa: 'தூத்துக்குடி', upTo3m: 361, threeTo6m: 138, over6m: 303, totalPending: 802, generated3m: 924, avgDays: 103 },
  { districtId: 'tiruchirappalli', nameEn: 'Tiruchirappalli', nameTa: 'திருச்சிராப்பள்ளி', upTo3m: 56, threeTo6m: 33, over6m: 93, totalPending: 182, generated3m: 1031, avgDays: 44 },
  { districtId: 'tirunelveli', nameEn: 'Tirunelveli', nameTa: 'திருநெல்வேலி', upTo3m: 130, threeTo6m: 20, over6m: 49, totalPending: 199, generated3m: 742, avgDays: 84 },
  { districtId: 'tirupathur', nameEn: 'Tirupathur', nameTa: 'திருப்பத்தூர்', upTo3m: 255, threeTo6m: 2, over6m: 3, totalPending: 260, generated3m: 1133, avgDays: 59 },
  { districtId: 'tiruppur', nameEn: 'Tiruppur', nameTa: 'திருப்பூர்', upTo3m: 144, threeTo6m: 13, over6m: 14, totalPending: 171, generated3m: 1219, avgDays: 128 },
  { districtId: 'tiruvannamalai', nameEn: 'Tiruvannamalai', nameTa: 'திருவண்ணாமலை', upTo3m: 1243, threeTo6m: 381, over6m: 417, totalPending: 2041, generated3m: 1399, avgDays: 73 },
  { districtId: 'vellore', nameEn: 'Vellore', nameTa: 'வேலூர்', upTo3m: 119, threeTo6m: 3, over6m: 8, totalPending: 130, generated3m: 1733, avgDays: 187 },
  { districtId: 'villupuram', nameEn: 'Villupuram', nameTa: 'விழுப்புரம்', upTo3m: 595, threeTo6m: 44, over6m: 102, totalPending: 741, generated3m: 2885, avgDays: 75 },
  { districtId: 'virudhunagar', nameEn: 'Virudhunagar', nameTa: 'விருதுநகர்', upTo3m: 544, threeTo6m: 37, over6m: 9, totalPending: 590, generated3m: 750, avgDays: 17 }
];

export const UDID_BY_DISTRICT_ID: Record<string, DistrictUdidStat> = Object.fromEntries(
  UDID_DISTRICT_STATS.map((d) => [d.districtId, d])
);

export const BASE_UDID_PAYLOAD: UdidPayload = {
  sourceStatus: 'live-verified',
  portalReachable: true,
  portalLastModified: null,
  checkedAt: '',
  dataAsOfDate: '23/12/2026',
  sourceUrls: {
    dashboardChart: 'https://swavlambancard.gov.in/dashboardchart',
    pendencyReport: 'https://swavlambancard.gov.in/Pendencyreport',
    statewiseReport: 'https://swavlambancard.gov.in/statewisereportbarchart'
  },
  allIndia: {
    male: 9655692,
    female: 4956285,
    other: 2285,
    total: 14614263,
    noteEn: 'Portal footer total shown verbatim (14,614,263); sum of listed gender columns is 14,614,262.',
    noteTa: 'இணையதளத்தில் உள்ள மொத்த எண்ணிக்கை (14,614,263); பாலின கூட்டுத்தொகை 14,614,262.'
  },
  tamilNadu: {
    aggregated: {
      male: 715831,
      female: 410864,
      other: 143,
      total: 1126838
    },
    statewiseReport: {
      totalCards: 1033182,
      generated1Year: 147613,
      generated3Months: 41559
    },
    pendencySummary: {
      upTo3m: 11572,
      threeTo6m: 2536,
      over6m: 3442,
      totalPending: 17550,
      generated3m: 41559,
      avgDays: 80
    }
  },
  districts: UDID_DISTRICT_STATS
};
