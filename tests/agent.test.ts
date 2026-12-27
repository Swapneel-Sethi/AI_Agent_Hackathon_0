import { describe, expect, it } from 'vitest';
import { runAgent } from '@/lib/agent/engine';
import { addDays, computeDeadline, detectScheme, toISODate } from '@/lib/agent/tools';
import { DEMO_CASES, getDemoCase } from '@/lib/data/demoCases';
import type { CaseInput } from '@/lib/agent/types';

const pensionInput = (): CaseInput => getDemoCase('pension')!.input();

describe('scheme detection', () => {
  it('detects NSP scholarship from letter text', () => {
    expect(detectScheme('Your scholarship application on NSP was rejected').scheme.id).toBe('nsp-scholarship');
  });
  it('detects ration card', () => {
    expect(detectScheme('ration card application rejected duplicate').scheme.id).toBe('ration-card');
  });
  it('falls back gracefully on empty text', () => {
    expect(detectScheme('').scheme.id).toBeDefined();
  });
});

describe('deadline math', () => {
  it('adds the indicative window', () => {
    expect(addDays('2026-12-18', 30)).toBe('2027-01-17');
  });
  it('formats ISO dates', () => {
    expect(toISODate(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
  it('computes tier from days left', () => {
    const input = pensionInput();
    const d = computeDeadline(input, runAgent(input).scheme);
    expect(d.windowDays).toBe(30);
    expect(d.daysLeft).toBeGreaterThan(0);
  });
});

describe('agent end-to-end on demo cases', () => {
  for (const demo of DEMO_CASES) {
    it(`resolves: ${demo.id}`, () => {
      const r = runAgent(demo.input());
      expect(r.scheme.id).toBe(demo.input().schemeId);
      expect(r.diagnoses.length).toBeGreaterThanOrEqual(1);
      expect(r.trace.length).toBeGreaterThanOrEqual(7);
      expect(r.reflections.length).toBeGreaterThanOrEqual(4);
      expect(r.letterEn).toContain(demo.input().applicantName.split(' ')[0]);
      expect(r.letterEn.toLowerCase()).toContain('appeal');
      expect(r.letterHi).toMatch(/[\u0900-\u097F]/); // Devanagari present
      expect(r.deadline.appealBy).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });
  }

  it('pension case diagnoses name mismatch + income expiry and lists missing income cert', () => {
    const r = runAgent(pensionInput());
    const labels = r.diagnoses.map((d) => d.label.toLowerCase()).join(' ');
    expect(labels).toContain('name mismatch');
    expect(r.audit.missingLabels.join(' ')).toMatch(/income/i);
    expect(r.audit.completeness).toBeLessThan(1);
    expect(r.parsed.applicationRef).toBe('WP-2026-48117');
    expect(r.letterEn).not.toContain('(Widow Pension (');
    expect(r.letterEn).not.toContain('Application/Reference No.: Application');
    expect(r.filingSteps.join(' ')).not.toContain('carryItems');
  });

  it('never throws on empty/garbage input', () => {
    const r = runAgent({
      text: '',
      applicantName: '',
      district: '',
      state: '',
      rejectionDate: '',
      schemeId: null,
      heldDocIds: [],
    });
    expect(r.diagnoses.length).toBeGreaterThanOrEqual(1);
    expect(r.letterEn.length).toBeGreaterThan(50);
  });
});
