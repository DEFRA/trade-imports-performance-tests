import { describe, expect, test } from 'vitest'

import {
  EXTERNAL_CALLS,
  EXTERNAL_CALL_METRIC_NAMES,
  EXTERNAL_CALL_STATISTICS,
  PAGE_REQUEST_METRIC_NAMES
} from './external-calls.js'
import { STUBBED_INTEGRATIONS } from './stub-profiles.js'
import { unfrozenPaths } from '../test-support/unfrozen-paths.js'

const defraIdRows = (service) => [
  {
    service,
    dependency: 'defra-id',
    operation: 'openid-configuration',
    interfaceId: null
  },
  {
    service,
    dependency: 'defra-id',
    operation: 'jwks',
    interfaceId: 'SYN-12'
  },
  {
    service,
    dependency: 'defra-id',
    operation: 'token-exchange',
    interfaceId: 'SYN-11'
  },
  {
    service,
    dependency: 'defra-id',
    operation: 'token-refresh',
    interfaceId: 'SYN-13'
  }
]

describe('EXTERNAL_CALLS', () => {
  test('is the 16 calls to systems outside the INS boundary that the report reads, in order', () => {
    expect(EXTERNAL_CALLS).toEqual([
      ...defraIdRows('trade-imports-ins-frontend'),
      ...defraIdRows('trade-imports-animals-frontend'),
      ...defraIdRows('trade-imports-plants-frontend'),
      {
        service: 'trade-imports-reference-data',
        dependency: 'trade-token',
        operation: 'client-credentials-token',
        interfaceId: 'SYN-19'
      },
      {
        service: 'trade-imports-reference-data',
        dependency: 'mdm',
        operation: 'get-countries',
        interfaceId: 'SYN-19'
      },
      {
        service: 'trade-imports-reference-data',
        dependency: 'mdm',
        operation: 'get-ports-of-entry',
        interfaceId: 'SYN-19'
      },
      {
        service: 'trade-imports-dynamics-gateway',
        dependency: 'azure-service-bus',
        operation: 'send-message',
        interfaceId: null
      }
    ])
    expect(EXTERNAL_CALLS).toHaveLength(16)
  })

  test('has no two rows with the same service, dependency and operation', () => {
    const keys = EXTERNAL_CALLS.map(
      ({ service, dependency, operation }) =>
        `${service}/${dependency}/${operation}`
    )

    expect(new Set(keys).size).toBe(keys.length)
  })

  test('names only stubbed integrations, never SNS, SQS or cdp-uploader', () => {
    const integrations = STUBBED_INTEGRATIONS.map(
      ({ integration }) => integration
    )

    for (const { dependency } of EXTERNAL_CALLS) {
      expect(integrations).toContain(dependency)
    }
  })

  test('freezes the list and every row inside it', () => {
    expect(unfrozenPaths(EXTERNAL_CALLS)).toEqual([])
  })
})

describe('EXTERNAL_CALL_METRIC_NAMES', () => {
  test('names the dotted duration and failure metrics and the dependency and operation dimensions', () => {
    expect(EXTERNAL_CALL_METRIC_NAMES).toEqual({
      duration: 'external.call.duration',
      failure: 'external.call.failure',
      dependency: 'dependency',
      operation: 'operation'
    })
  })

  test('is frozen', () => {
    expect(unfrozenPaths(EXTERNAL_CALL_METRIC_NAMES)).toEqual([])
  })
})

describe('PAGE_REQUEST_METRIC_NAMES', () => {
  test('names the dotted backend call and session resolution metrics and the request.kind dimension', () => {
    expect(PAGE_REQUEST_METRIC_NAMES).toEqual({
      dimension: { Name: 'request.kind', Value: 'page' },
      backendCalls: 'page.request.backend.calls',
      sessionResolutions: 'page.request.session.resolutions'
    })
  })

  test('freezes the names and the dimension inside them', () => {
    expect(unfrozenPaths(PAGE_REQUEST_METRIC_NAMES)).toEqual([])
  })
})

describe('EXTERNAL_CALL_STATISTICS', () => {
  test('reads p50, p95, p99 and the call count from the duration and the error rate from the failure metric', () => {
    expect(
      EXTERNAL_CALL_STATISTICS.map(({ key, metric, stat }) => [
        key,
        metric,
        stat
      ])
    ).toEqual([
      ['p50Ms', 'duration', 'p50'],
      ['p95Ms', 'duration', 'p95'],
      ['p99Ms', 'duration', 'p99'],
      ['calls', 'duration', 'SampleCount'],
      ['errorRate', 'failure', 'Average']
    ])
  })
})
