import { beforeAll, describe, expect, it, vi } from 'vitest';

const worker = { onmessage: null as any, postMessage: vi.fn() };
beforeAll(async () => {
  vi.stubGlobal('self', worker);
  await import('../src/workers/dxfParser.worker');
});
function parse(entities: string) {
  worker.postMessage.mockClear();
  worker.onmessage({ data: {
    fileName: 'survey.dxf',
    text: `0\nSECTION\n2\nENTITIES\n${entities}0\nENDSEC\n0\nEOF\n`,
  }});
  expect(worker.postMessage).toHaveBeenCalledTimes(1);
  return worker.postMessage.mock.calls[0][0];
}
describe('real DXF worker integration', () => {
  it('returns line coordinates, layer counts and survey extents', () => {
    const result = parse('0\nLINE\n8\nSurvey\n10\n-12\n20\n4\n11\n30\n21\n18\n');
    expect(result.type).toBe('result');
    expect(result.payload.fileName).toBe('survey.dxf');
    expect(result.payload.entityCount).toBe(1);
    expect(result.payload.bounds).toEqual({ minX: -12, minY: 4, maxX: 30, maxY: 18 });
    expect(result.payload.layers).toEqual([expect.objectContaining({name: 'Survey', entityCount: 1, visible: true})]);
  });
  it('includes circle radius in bounds', () => {
    const result = parse('0\nCIRCLE\n8\n0\n10\n10\n20\n20\n40\n5\n');
    expect(result.type).toBe('result');
    expect(result.payload.entities[0]).toMatchObject({ center: { x: 10, y: 20 }, radius: 5 });
    expect(result.payload.bounds).toEqual({ minX: 5, minY: 15, maxX: 15, maxY: 25 });
  });
  it('handles an empty drawing with finite default extents', () => {
    const result = parse('');
    expect(result.type).toBe('result');
    expect(result.payload.entityCount).toBe(0);
    expect(result.payload.layers).toEqual([]);
    expect(result.payload.bounds).toEqual({ minX: 0, minY: 0, maxX: 100, maxY: 100 });
  });
  it.each(['__proto__', 'constructor', 'toString'])('preserves the DXF layer named %s', (layer) => {
    const result = parse(`0\nLINE\n8\n${layer}\n10\n0\n20\n0\n11\n2\n21\n3\n`);
    expect(result.type).toBe('result');
    expect(result.payload.layers).toEqual([
      expect.objectContaining({ name: layer, entityCount: 1, visible: true }),
    ]);
    expect(result.payload.entities[0].layer).toBe(layer);
  });

  it('preserves closed survey polyline vertices and negative-coordinate extents', () => {
    const result = parse('0\nLWPOLYLINE\n8\nBoundary\n90\n3\n70\n1\n10\n-20\n20\n-10\n10\n15\n20\n-10\n10\n0\n20\n25\n');
    expect(result.type).toBe('result');
    expect(result.payload.entityCount).toBe(1);
    expect(result.payload.entities[0]).toMatchObject({
      type: 'LWPOLYLINE', layer: 'Boundary', closed: true,
      vertices: [{ x: -20, y: -10 }, { x: 15, y: -10 }, { x: 0, y: 25 }],
    });
    expect(result.payload.bounds).toEqual({ minX: -20, minY: -10, maxX: 15, maxY: 25 });
  });
  it('counts mixed entities on shared layers without losing combined extents', () => {
    const result = parse('0\nLINE\n8\nSurvey\n10\n-12\n20\n4\n11\n30\n21\n18\n0\nCIRCLE\n8\nSurvey\n10\n10\n20\n20\n40\n5\n');
    expect(result.type).toBe('result');
    expect(result.payload.entityCount).toBe(2);
    expect(result.payload.layers).toEqual([expect.objectContaining({ name: 'Survey', entityCount: 2 })]);
    expect(result.payload.bounds).toEqual({ minX: -12, minY: 4, maxX: 30, maxY: 25 });
  });
  it('reports malformed worker input once and accepts a subsequent valid drawing', () => {
    worker.postMessage.mockClear();
    worker.onmessage({ data: { fileName: 'broken.dxf', text: null } });
    expect(worker.postMessage).toHaveBeenCalledTimes(1);
    expect(worker.postMessage.mock.calls[0][0]).toEqual({ type: 'error', message: expect.any(String) });
    const result = parse('0\nLINE\n8\nRecovered\n10\n1\n20\n2\n11\n3\n21\n4\n');
    expect(result.type).toBe('result');
    expect(result.payload.bounds).toEqual({ minX: 1, minY: 2, maxX: 3, maxY: 4 });
  });

  it('does not leak layers, entities or bounds between successive drawings', () => {
    const first = parse('0\nCIRCLE\n8\nOldSurvey\n10\n1000\n20\n2000\n40\n50\n');
    expect(first.payload.bounds).toEqual({ minX: 950, minY: 1950, maxX: 1050, maxY: 2050 });
    const second = parse('0\nLINE\n8\nNewSurvey\n10\n8\n20\n9\n11\n-4\n21\n-6\n');
    expect(second.type).toBe('result');
    expect(second.payload.entityCount).toBe(1);
    expect(second.payload.entities).toHaveLength(1);
    expect(second.payload.entities[0]).toMatchObject({ type: 'LINE', layer: 'NewSurvey' });
    expect(second.payload.layers).toEqual([expect.objectContaining({ name: 'NewSurvey', entityCount: 1 })]);
    expect(second.payload.bounds).toEqual({ minX: -4, minY: -6, maxX: 8, maxY: 9 });
    const empty = parse('');
    expect(empty.payload.entities).toEqual([]);
    expect(empty.payload.layers).toEqual([]);
    expect(empty.payload.bounds).toEqual({ minX: 0, minY: 0, maxX: 100, maxY: 100 });
  });

});
