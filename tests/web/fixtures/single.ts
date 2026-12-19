import { vi } from 'vitest';

vi.mock('../../../src/episodes/builtin', () => import('./episode'));
