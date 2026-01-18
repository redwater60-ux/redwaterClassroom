
export interface Student {
  id: string;
  name: string;
  avatar: string;
}

export interface ClassData {
  id: string;
  name: string;
  students: Student[];
}

export interface GameTask {
  id: string;
  type: 'truth' | 'dare' | 'duel';
  content: string;
  level: number; // 1-12 stars (Yu-Gi-Oh style)
}

export type ViewMode = 'setup' | 'pick' | 'group' | 'game' | 'duel';

/**
 * 使用 adventurer 風格，其角色設計更具備吉卜力動畫的冒險與溫馨感。
 */
const AVATAR_STYLE = 'adventurer';

/**
 * 吉卜力配色方案：森之綠、天空藍、落日橙、晨曦黃、雲朵白
 */
const GHIBLI_PALETTE = [
  'b6e3f4', // 晴空
  'c0aede', // 紫陽花
  'd1d4f9', // 薰衣草
  'ffd5dc', // 櫻花
  'ffdfbf', // 晚霞
  'c8e6c9', // 森綠
  'fff9c4'  // 暖陽
];

const GHIBLI_SEEDS = [
  "Totoro", "Kiki", "Sheeta", "Pazu", "Chihiro", "Haku", "Howl", "Sophie",
  "San", "Ashitaka", "Nausicaa", "Satsuki", "Mei", "Jiji", "Calcifer", "Baron",
  "Arrietty", "Ponyo", "Sosuke", "Umi", "Shun", "Seita", "Setsuko", "Taeko"
];

export const CHIBI_AVATARS = GHIBLI_SEEDS.map((seed, i) => 
  `https://api.dicebear.com/7.x/${AVATAR_STYLE}/svg?seed=${seed}&backgroundColor=${GHIBLI_PALETTE[i % GHIBLI_PALETTE.length]}&backgroundType=gradientLinear&randomizeIds=true`
);

export const getRandomAvatar = () => {
  const randomSeed = Math.random().toString(36).substring(2, 11);
  const bgColor = GHIBLI_PALETTE[Math.floor(Math.random() * GHIBLI_PALETTE.length)];
  const rotation = Math.floor(Math.random() * 360);
  
  return `https://api.dicebear.com/7.x/${AVATAR_STYLE}/svg?seed=${randomSeed}&backgroundColor=${bgColor}&backgroundType=gradientLinear&backgroundRotation=${rotation}&randomizeIds=true`;
};
