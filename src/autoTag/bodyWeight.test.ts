import { describe, expect, it } from 'vitest';
import { applyBodyWeight, applyBodyWeightToPlan, ensureSuperBody } from '@/autoTag/bodyWeight';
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

  it('主 tag 只加权；角色 tag 补齐超级肥美词后再加权（NAI V5）', () => {
    applyBodyWeightToPlan(plan, true);
    expect(plan.images[0].tag).toBe('1girl, 2::large breasts, wide hips::, smile');
    expect(plan.images[0].characters[0].tag).toBe(
      'girl, 2::huge ass, thick thighs::, looking at viewer, 2::large breasts, curvy, plump, belly, wide hips, long legs, mature female::',
    );
  });

  it('单串模式在整条 tag 上补齐超级肥美词并加权', () => {
    const single: ImagePlan['images'] = [
      {
        position: 'P1',
        sourceLine: 0,
        tag: '1girl, long hair, smile',
        nl: '',
        negative: '',
        size: 'portrait',
        characters: [],
      },
    ];
    applyBodyWeightToPlan({ images: single }, false);
    expect(single[0].tag).toBe(
      '1girl, long hair, smile, 2::large breasts, curvy, plump, belly, wide hips, huge ass, thick thighs, long legs, mature female::',
    );
  });

  it('男性角色不补超级肥美词', () => {
    expect(ensureSuperBody('boy, short hair, smile')).toBe('boy, short hair, smile');
  });

  it('单串里男女都有时不补（无法绑定到具体角色）', () => {
    expect(ensureSuperBody('1girl, 1boy, smile')).toBe('1girl, 1boy, smile');
    expect(ensureSuperBody('2girls, 1boy, smile')).toBe('2girls, 1boy, smile');
  });

  it('女性角色缺词时补齐，已有的不重复', () => {
    expect(ensureSuperBody('girl, large breasts, smile')).toBe(
      'girl, large breasts, smile, curvy, plump, belly, wide hips, huge ass, thick thighs, long legs, mature female',
    );
  });
});
