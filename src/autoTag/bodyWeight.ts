/**
 * 丰满体型词的 NAI 权重后处理。
 *
 * 规范里已经要求模型把体型词写成 `2::...::`，但模型经常只写裸词（提示词太长、
 * 指令被稀释）。这里在写回之前做一次确定性兜底：把裸写的体型词用 NAI 的精确
 * 权重语法 2.0 包成一组；已经带权重的块原样保留，绝不二次包裹。
 *
 * 只在 NAI 后端调用——ComfyUI 不认 `x::tag::` 语法。
 */

import type { ImagePlan } from '@/autoTag/protocol';

/** 与规范「丰满体型」条款里的 tag 组保持一致（不是丰满体型的词不要放进来）。 */
export const BODY_WEIGHT_TAGS: readonly string[] = [
  // 胸
  'large breasts',
  'cleavage',
  'underboob',
  'sideboob',
  'nipples',
  'areolae',
  'breast focus',
  // 腰腹
  'plump',
  'curvy',
  'belly',
  'midriff',
  'navel',
  'love handles',
  'muffin top',
  // 臀
  'wide hips',
  'huge ass',
  'hip focus',
  'ass focus',
  // 腿
  'thick thighs',
  'long legs',
  'thigh focus',
  'cellulite',
  // 脸
  'mature female',
  'mature eyes',
];

const BODY_WEIGHT_TAG_SET = new Set(BODY_WEIGHT_TAGS);

/** 女性角色识别：girl / 1girl / 2girls / woman / female（普通 tag 词边界） */
const FEMALE_WORD_RE = /\b(?:\d*girls?|woman|women|female)\b/i;

/** 男性角色识别：boy / 1boy / 2boys / man / men / male（普通 tag 词边界） */
const MALE_WORD_RE = /\b(?:\d*boys?|man|men|male)\b/i;

/**
 * 「超级肥美」默认体型词：任何女性角色缺了就补。
 * 与规范「超级肥美体型」条款一致的默认档（用户指定用 large，不用 huge）。
 */
export const SUPER_BODY_DEFAULT: readonly string[] = [
  'large breasts',
  'curvy',
  'plump',
  'belly',
  'wide hips',
  'huge ass',
  'thick thighs',
  'long legs',
  'mature female',
];

/**
 * 女性角色 tag 补齐超级肥美体型词；非女性、已有全部词的不动。
 * 同一条 tag 里既有女性词又有男性词（单串模式的 1girl, 1boy）时不补：
 * 单串里没法把体型词绑到某个人身上，补了会把男性角色也画成这个体型。
 */
export function ensureSuperBody(tag: string): string {
  if (!FEMALE_WORD_RE.test(tag)) return tag;
  if (MALE_WORD_RE.test(tag)) return tag;
  const lower = tag.toLowerCase();
  const missing = SUPER_BODY_DEFAULT.filter(t => !lower.includes(t));
  if (missing.length === 0) return tag;
  return `${tag}, ${missing.join(', ')}`;
}

/** NAI 权重块：`2::a, b::` / `-1.5::c::` —— 已带权重的原样保留。 */
const WEIGHT_BLOCK_RE = /-?\d*\.?\d+::[\s\S]*?::/g;
const PH_OPEN = '\u0001';
const PH_CLOSE = '\u0001';
const PH_RE = /^\u0001(\d+)\u0001$/;

/**
 * 给一条 tag 串里的体型词补上 `2::...::` 权重。
 *
 * - 只认整词（trim + 小写比较）；`small breasts` 不在表里，不会被加权。
 * - 相邻的多个体型词合成一组：`large breasts, curvy, plump` → `2::large breasts, curvy, plump::`。
 * - 已存在的权重块先遮蔽，处理完再还原，避免二次包裹。
 * - 输出统一用 `, ` 连接（与原串风格一致）。
 */
export function applyBodyWeight(tag: string): string {
  if (!tag) return tag;

  const blocks: string[] = [];
  const masked = tag.replace(WEIGHT_BLOCK_RE, block => {
    const index = blocks.length;
    blocks.push(block);
    return `${PH_OPEN}${index}${PH_CLOSE}`;
  });

  const out: string[] = [];
  let group: string[] = [];
  const flush = () => {
    if (group.length === 0) return;
    out.push(`2::${group.join(', ')}::`);
    group = [];
  };

  for (const raw of masked.split(',')) {
    const item = raw.trim();
    if (!item) continue;
    const ph = item.match(PH_RE);
    if (ph) {
      flush();
      out.push(blocks[Number(ph[1])]);
      continue;
    }
    if (BODY_WEIGHT_TAG_SET.has(item.toLowerCase())) {
      group.push(item);
    } else {
      flush();
      out.push(item);
    }
  }
  flush();
  return out.join(', ');
}

/** 对整份 ImagePlan 的每张图（含每个角色的 Character Prompt）做一次体型加权。 */
export function applyBodyWeightToPlan(
  plan: Pick<ImagePlan, 'images'>,
  naiCharPrompts = true,
): void {
  for (const image of plan.images) {
    if (image.layout) continue; // 漫画走 layout，没有 tag 串
    if (naiCharPrompts && image.characters.length > 0) {
      // NAI V5：外貌必须写在角色块里，Base 只加权、不补词
      for (const character of image.characters) {
        character.tag = applyBodyWeight(ensureSuperBody(character.tag));
      }
      image.tag = applyBodyWeight(image.tag);
    } else {
      // 单串（NAI 4 / 无角色块）：在整条 tag 上补齐 + 加权
      image.tag = applyBodyWeight(ensureSuperBody(image.tag));
      for (const character of image.characters) {
        character.tag = applyBodyWeight(ensureSuperBody(character.tag));
      }
    }
  }
}
