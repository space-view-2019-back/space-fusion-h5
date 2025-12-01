# AesParseConfig

## Properties

| Name                        | Type                                              | Description | Notes                             |
| --------------------------- | ------------------------------------------------- | ----------- | --------------------------------- |
| **lockParamInfoA**          | **string**                                        |             | [optional] [default to undefined] |
| **telemetryEncryptInfoA**   | **string**                                        |             | [optional] [default to undefined] |
| **instructionEncryptInfoA** | **string**                                        |             | [optional] [default to undefined] |
| **encryptSeqParamA**        | **string**                                        |             | [optional] [default to undefined] |
| **lockParamInfoB**          | **string**                                        |             | [optional] [default to undefined] |
| **telemetryEncryptInfoB**   | **string**                                        |             | [optional] [default to undefined] |
| **instructionEncryptInfoB** | **string**                                        |             | [optional] [default to undefined] |
| **encryptSeqParamB**        | **string**                                        |             | [optional] [default to undefined] |
| **lockParamCfgA**           | [**AesParamParseConfig**](AesParamParseConfig.md) |             | [optional] [default to undefined] |
| **telemetryEncryptCfgA**    | [**AesParamParseConfig**](AesParamParseConfig.md) |             | [optional] [default to undefined] |
| **instructionEncryptCfgA**  | [**AesParamParseConfig**](AesParamParseConfig.md) |             | [optional] [default to undefined] |
| **lockParamCfgB**           | [**AesParamParseConfig**](AesParamParseConfig.md) |             | [optional] [default to undefined] |
| **telemetryEncryptCfgB**    | [**AesParamParseConfig**](AesParamParseConfig.md) |             | [optional] [default to undefined] |
| **instructionEncryptCfgB**  | [**AesParamParseConfig**](AesParamParseConfig.md) |             | [optional] [default to undefined] |

## Example

```typescript
import { AesParseConfig } from './api'

const instance: AesParseConfig = {
  lockParamInfoA,
  telemetryEncryptInfoA,
  instructionEncryptInfoA,
  encryptSeqParamA,
  lockParamInfoB,
  telemetryEncryptInfoB,
  instructionEncryptInfoB,
  encryptSeqParamB,
  lockParamCfgA,
  telemetryEncryptCfgA,
  instructionEncryptCfgA,
  lockParamCfgB,
  telemetryEncryptCfgB,
  instructionEncryptCfgB,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
