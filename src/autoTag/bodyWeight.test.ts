import { describe, expect, it } from 'vitest';
import { applyBodyWeight, applyBodyWeightToPlan } from '@/autoTag/bodyWeight';
import type { ImagePlan } from '@/autoTag/protocol';

describe('applyBodyWeight', () => {
  it('把裸写的体型词包进 2:: 并相邻合成一组', () => {
    const out = applyBodyWeight('girl, large breasts, curvy, plump, wide hips, looking at viewer');
    expect(out).toBe('girl, 2::large breasts, curvy, plump, wide hips::, looking at viewer');
  });

  it('体重词之间夹了别的 tag 时分成两组', () => {
    const out = applyBodyWeight('girl, large breasts, smiling, thick thighs');
    expect(out).toBe('girl, 2::large breasts::, smiling, 2::thick thighs::');
  });

  it('已有权重块原样保留，不会二次包裹', () => {
    const out = applyBodyWeight('girl, 2::large breasts, curvy::, wide hips, smile');
    expect(out).toBe('girl, 2::large breasts, curvy::, 2::wide hips::, smile');
  });

  it('大小写不敏感', () => {
    expect(applyBodyWeight('Large Breasts, Curvy')).toBe('2::Large Breasts, Curvy::');
  });

  it('不在表里的词（含 small breasts）原样保留', () => {
    expect(applyBodyWeight('girl, small breasts, slim, thin thighs, smile')).toBe(
      'girl, small breasts, slim, thin thighs, smile',
    );
  });

  it('空串直接返回', () => {
    expect(applyBodyWeight('')).toBe('');
  });
});

describe('applyBodyWeightToPlan', () => {
  const images: ImagePlan['images'] = [
    {
      position: 'P1',
      sourceLine: 0,
      tag: '1girl, large breasts, wide hips, smile',
      nl: '',
      negative: '',
      size: 'portrait',
      characters: [{ name: '小雪', tag: 'girl, huge ass, thick thighs, looking at viewer', nl: '' }],
    },
  ];
  const plan: Pick<ImagePlan, 'images'> = { images };

  it('主 tag 与角色 tag 都加权', () => {
    applyBodyWeightToPlan(plan);
    expect(plan.images[0].tag).toBe('1girl, 2::large breasts, wide hips::, smile');
    expect(plan.images[0].characters[0].tag).toBe(
      'girl, 2::huge ass, thick thighs::, looking at viewer',
    );
  });
});
