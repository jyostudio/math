/** 程序化生成 API：随机流、噪声、几何采样与分布。 */
export { Random, Sampling, Distribution } from './random.js';
export type { RandomAlgorithm, RandomSeed, RandomState } from './random.js';
export { Noise, PerlinNoise, SimplexNoise } from './noise.js';
export type { FractalOptions } from './noise.js';
export { NoiseBatch, type NoiseBatchOptions, type NoisePointOptions } from './compute/noise.js';
