/** Render extension contracts and the serializable 3.0 ordered graph model. */
export interface Frame { data: Uint8ClampedArray; width: number; height: number; timestampUs: number; }
export interface RenderContext { timeUs: number; seed: number; signal?: AbortSignal; }
export interface FrameSource { frames(signal?: AbortSignal): AsyncIterable<Frame>; close(): void; }
export interface EffectNode<P = Record<string, unknown>> { id: string; type: string; enabled: boolean; opacity: number; parameters: P; process(frame: Frame, context: RenderContext): Frame | Promise<Frame>; }
export interface ParameterTrack { nodeId: string; parameter: string; keyframes: Array<{timeUs: number; value: number; easing: 'linear' | 'step'}>; }
export interface Exporter { mimeType: string; export(frame: Frame, context: RenderContext): Promise<Blob>; }
export interface StackNodeBase { id: string; name?: string; enabled: boolean; opacity: number; maskRef: string | null; }
export type StackNode =
 | (StackNodeBase & { kind: 'group'; layer: boolean; blend: string; settings: OrderedGraph })
 | (StackNodeBase & { kind: 'composition'; type: string; layer?: boolean; blend?: string; params: Record<string, unknown> })
 | (StackNodeBase & { kind: 'pattern'; settings: Record<string, unknown>; legacy?: boolean })
 | (StackNodeBase & { kind: 'effect'; effect: Record<string, unknown> })
 | (StackNodeBase & { kind: 'mix'; mix: number; blend: 'normal' | 'multiply' | 'screen' | 'overlay' | 'soft-light' | 'difference' })
 | (StackNodeBase & { kind: 'adjustment'; type: 'tone' | 'curves' | 'saturation' | 'balance' | 'exposure'; params: Record<string, number> });
/** Without graph, array order is execution order. With graph, the array is display order only. */
export interface OrderedGraph { flowVersion: 3; nodes: StackNode[]; graph?: ConnectionGraph; }

/** null image input is transparent; null mask means full coverage. */
export interface ConnectionGraph { version: 1; outputSize?: {width: number; height: number}; inputs: Record<string, {a: string | null; b?: string | null; mask: string | null}>; output: string | null; positions: Record<string, {x: number; y: number}>; }
