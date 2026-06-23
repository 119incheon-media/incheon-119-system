/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface RegionData {
  id: string;
  name: string;
  fire: number;
  rescue: number;
  ems: number;
  phone: string;
  lat: number;
  lng: number;
}

export interface Incident {
  id: string;
  type: 'fire' | 'rescue' | 'ems';
  status: '출동중' | '진합중' | '완료';
  title: string;
  regionId: string;
  regionName: string;
  location: string;
  time: string; // HH:mm:ss format
  description: string;
}

export interface SafetyGuide {
  id: string;
  category: 'fire' | 'earthquake' | 'cpr';
  title: string;
  description: string;
  steps: string[];
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export const INCHEON_REGIONS: RegionData[] = [
  { id: 'ganghwa', name: '강화군', fire: 2, rescue: 4, ems: 18, phone: '032-930-5119', lat: 37.746, lng: 126.484 },
  { id: 'seo', name: '서구', fire: 4, rescue: 15, ems: 62, phone: '032-569-5119', lat: 37.545, lng: 126.675 },
  { id: 'gyeyang', name: '계양구', fire: 1, rescue: 7, ems: 31, phone: '032-541-5119', lat: 37.538, lng: 126.737 },
  { id: 'bupyeong', name: '부평구', fire: 2, rescue: 10, ems: 48, phone: '032-511-5119', lat: 37.507, lng: 126.721 },
  { id: 'namdong', name: '남동구', fire: 3, rescue: 12, ems: 55, phone: '032-465-5119', lat: 37.447, lng: 126.731 },
  { id: 'michuhol', name: '미추홀구', fire: 2, rescue: 8, ems: 42, phone: '032-862-5119', lat: 37.463, lng: 126.650 },
  { id: 'yeonsu', name: '연수구', fire: 1, rescue: 6, ems: 38, phone: '032-810-5119', lat: 37.410, lng: 126.678 },
  { id: 'jung', name: '중구', fire: 0, rescue: 2, ems: 15, phone: '032-760-5119', lat: 37.473, lng: 126.621 },
  { id: 'jung-yeongjong', name: '중구(영종)', fire: 1, rescue: 5, ems: 24, phone: '032-751-5119', lat: 37.487, lng: 126.495 },
  { id: 'ongjin', name: '옹진군', fire: 0, rescue: 1, ems: 5, phone: '032-886-5119', lat: 37.446, lng: 126.628 },
];

export const INITIAL_INCIDENTS: Incident[] = [
  {
    id: 'inc-1',
    type: 'fire',
    status: '진합중',
    title: '서구 가좌동 상가 주방 화재',
    regionId: 'seo',
    regionName: '서구',
    location: '가좌동 122-4번지 상가 2층',
    time: '23:45:12',
    description: '음식점 주방 후드 과열 추정 화재. 소방 인력 42명, 장비 14대 투입 및 초기 진화 완료 후 잔불 정리 중.'
  },
  {
    id: 'inc-2',
    type: 'ems',
    status: '완료',
    title: '부평구 부평역 인근 만성 동통 환자 이송',
    regionId: 'bupyeong',
    regionName: '부평구',
    location: '부평역 광장 인근 상가 앞',
    time: '23:30:45',
    description: '호흡곤란을 호소하는 60대 남성 응급처치 후 가톨릭대학교 인천성모병원 안전 이송 완료.'
  },
  {
    id: 'inc-3',
    type: 'rescue',
    status: '출동중',
    title: '강화군 선원면 엘리베이터 갇힘 사고',
    regionId: 'ganghwa',
    regionName: '강화군',
    location: '선원면 창리 아파트 103동 2라인',
    time: '23:55:00',
    description: '승강기 내부 탑승객 2인 갇힘 신고 접수되어 강화소방서 구조대 긴급 출동 완료 및 개방 작업 중.'
  },
  {
    id: 'inc-4',
    type: 'ems',
    status: '완료',
    title: '남동구 구월동 욕실 미끄러짐 낙상 환자 이송',
    regionId: 'namdong',
    regionName: '남동구',
    location: '구월동 다세대주택',
    time: '22:15:10',
    description: '샤워 중 미끄러져 대퇴부 부상이 의심되는 70대 여성 부목 고정 후 인근 대학병원으로 안전하게 이송.'
  },
  {
    id: 'inc-5',
    type: 'fire',
    status: '완료',
    title: '계양구 효성동 차량 엔진룸 화재',
    regionId: 'gyeyang',
    regionName: '계양구',
    location: '효성동 도로상',
    time: '21:05:32',
    description: '주행 중 보닛에서 연기가 확인되어 정차 후 신고. 소방 선착대 도착 후 7분 만에 완전 진화. 인명 피해 없음.'
  }
];

export const SAFETY_QUICK_GUIDES: SafetyGuide[] = [
  {
    id: 'guide-1',
    category: 'fire',
    title: '소화기 올바른 사용 원칙',
    description: '소화기 사용법 4단계 기본 요령을 숙지하여 초기 진화를 적극 도모합니다.',
    steps: [
      '안전핀 뽑기: 소화기를 바닥에 안정적으로 두고 안전핀을 세차게 뽑습니다.',
      '노즐 조준: 바람을 등진 뒤, 화재 방향(불길의 아랫부분)으로 노즐을 지향합니다.',
      '손잡이 움켜쥐기: 손잡이를 강하게 움켜쥐어 소화 약재를 방출합니다.',
      '빗자루 쓰듯 분사: 불길의 주변을 빗자루로 쓸 듯이 골고루 비벼가며 살포합니다.'
    ]
  },
  {
    id: 'guide-2',
    category: 'earthquake',
    title: '대응 수칙 및 피난 행동 요령',
    description: '강한 흔들림이 발생하는 순간 침착하게 대응하여 신체 부상을 방지합니다.',
    steps: [
      '탁자 아래로 피하기: 튼튼한 탁자나 테이블 아래로 들어가 머리를 감싸고 다리를 꼭 잡습니다.',
      '탈출구 확보: 문을 열어 낙하물 등으로 문이 삐뚤어져 갇히는 상황을 미연에 방지합니다.',
      '낙하물 유의: 가방이나 손으로 머리를 보호하며 계단으로 신속히 이동합니다 (엘리베이터 금지).',
      '넓은 공간으로 대표: 낙하 위험이 없는 공원, 운동장 등 안전한 공터로 이동해 대기합니다.'
    ]
  },
  {
    id: 'guide-3',
    category: 'cpr',
    title: '심폐소생술(CPR) 핵심 순서',
    description: '심정지 골든타임 4분 내 처치를 시행하여 소중한 생명을 소생시킵니다.',
    steps: [
      '반응 확인: 환자의 어깨를 가볍게 두드리며 소리 내어 의식 유무를 면밀히 살핍니다.',
      '구호 요청: 주변 특정인을 지목해 119 신고 및 자동심장충격기(AED) 수거를 요청합니다.',
      '호흡 평가: 환자의 구강 및 흉부 움직임을 10초 이내로 관찰해 정상 호흡을 확인합니다.',
      '가슴 압박: 양손을 깍지 끼고 흉골 중앙부를 약 5cm 깊이로 분당 100~120회 빠르게 압박합니다.'
    ]
  }
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question: '소화기를 비치해 두는 가장 적절한 장소와 방법은 무엇인가요?',
    options: [
      '화재 위험이 가장 높은 구석진 깊은 다락방 안쪽',
      '신속한 접근이 가능하고 눈에 잘 보이는 현관 또는 거실',
      '직사광선과 비가 직접 들이치는 외부 야외 정원 마당',
      '겨울철 기온이 매우 낮아 꽁꽁 얼어붙을 수 있는 세탁실 베란다 깊숙한 곳'
    ],
    answerIndex: 1,
    explanation: '소화기는 화재 발생 시 초기에 손쉽게 사용할 수 있도록 통행에 지장이 없고 잘 보이는 현관이나 거실 등 다목적 공용 장소에 설치해야 합니다.'
  },
  {
    id: 2,
    question: '화재로 인해 연기가 자욱하고 시야 확보가 어려운 상황에서 올바른 대피 자세는?',
    options: [
      '공기가 위쪽으로 뜨기 때문에 허리와 고개를 꼿꼿이 세우고 달린다.',
      '코와 입을 물 묻힌 수건 등으로 막고, 최대한 낮은 자세로 벽을 짚고 대피한다.',
      '연기를 빨리 환기하기 위해 모든 베란다 창문을 남김없이 열어젖힌 채 그대로 누워 대기한다.',
      '상황실 승인을 대기하며 방 중앙에 편안한 자세로 가부좌해 앉아 있는다.'
    ],
    answerIndex: 1,
    explanation: '뜨거운 연기와 유독가스는 천장 위로 확산되므로, 물 묻힌 젖은 수건으로 코와 입을 철저히 밀폐 차단하고, 바닥에서 약 30cm 이내의 신선한 공기층을 따라 낮은 자세로 벽을 손으로 짚고 신속히 대피합니다.'
  },
  {
    id: 3,
    question: '심폐소생술(CPR) 상황 시 이상적인 가슴 압박 압박 깊이와 목표 속도(BPM)는?',
    options: [
      '깊이 1cm 이내, 분당 60회 속도로 가볍게 톡톡 친다.',
      '깊이 약 5cm, 분당 100회에서 120회 속도로 강하고 빠르게 압박한다.',
      '깊이 10cm 이상, 분당 200회로 사정없이 세차게 두드린다.',
      '상체 충격 방지를 위해 손바닥으로 등을 넓게 두드린다.'
    ],
    answerIndex: 1,
    explanation: '성인의 심폐소생술 시 양손을 깍지 끼고 환자 흉부 중앙부(흉골 하부 절반)를 약 5cm 깊이로 수직으로 체중을 실어 분당 100~120회 일정한 리듬을 유지해 강하고 빠르게 압박해야 합니다.'
  },
  {
    id: 4,
    question: '주방 요리 중 식용유에 불이 붙었을 때 절대 사용해서는 안 되는 물질은?',
    options: [
      '소화 능력이 있는 주방 소화기 및 베이킹소다',
      '화재 표면을 신속히 덮을 수 있는 젖은 수건, 큰 냄비 뚜껑',
      '싱크대 수도꼭지의 생수나 양동이에 가득 채운 일반 수돗물',
      '식용유의 온도 강하를 유도하는 잎 채소류(배추, 상추 등) 대량 투입'
    ],
    answerIndex: 2,
    explanation: '식용유 유화재에 일반 물을 뿌리게 되면, 끓는 기름방울이 사방으로 순식간에 폭발적으로 확산 비산하여 화재를 넓게 촉발시킴과 동시에 치명적인 화상을 유발할 수 있어 절대 금지됩니다.'
  }
];
