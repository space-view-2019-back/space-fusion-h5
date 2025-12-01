# RegularFrameParseConfig

## Properties

| Name                                   | Type                                    | Description | Notes                             |
| -------------------------------------- | --------------------------------------- | ----------- | --------------------------------- |
| **frameRegex**                         | **string**                              |             | [optional] [default to undefined] |
| **checkSumDataType**                   | **string**                              |             | [optional] [default to undefined] |
| **calcSignByte**                       | **boolean**                             |             | [optional] [default to undefined] |
| **fixedPkgCode**                       | **string**                              |             | [optional] [default to undefined] |
| **satelliteTimeBaseTime**              | **string**                              |             | [optional] [default to undefined] |
| **frameByteLen**                       | **number**                              |             | [optional] [default to undefined] |
| **frameHeader**                        | **string**                              |             | [optional] [default to undefined] |
| **identifier**                         | **string**                              |             | [optional] [default to undefined] |
| **frameMatchIdentifier**               | **string**                              |             | [optional] [default to undefined] |
| **fixedPackageDataByteStart**          | **number**                              |             | [optional] [default to undefined] |
| **fixedPackageDataByteLen**            | **number**                              |             | [optional] [default to undefined] |
| **frameCountByteStart**                | **number**                              |             | [optional] [default to undefined] |
| **frameCountByteLen**                  | **number**                              |             | [optional] [default to undefined] |
| **firstPackageHeaderPointerByteStart** | **number**                              |             | [optional] [default to undefined] |
| **firstPackageHeaderPointerByteLen**   | **number**                              |             | [optional] [default to undefined] |
| **dataByteStart**                      | **number**                              |             | [optional] [default to undefined] |
| **dataByteLen**                        | **number**                              |             | [optional] [default to undefined] |
| **checksumByteStart**                  | **number**                              |             | [optional] [default to undefined] |
| **checksumByteLen**                    | **number**                              |             | [optional] [default to undefined] |
| **aesParseConfig**                     | [**AesParseConfig**](AesParseConfig.md) |             | [optional] [default to undefined] |

## Example

```typescript
import { RegularFrameParseConfig } from './api'

const instance: RegularFrameParseConfig = {
  frameRegex,
  checkSumDataType,
  calcSignByte,
  fixedPkgCode,
  satelliteTimeBaseTime,
  frameByteLen,
  frameHeader,
  identifier,
  frameMatchIdentifier,
  fixedPackageDataByteStart,
  fixedPackageDataByteLen,
  frameCountByteStart,
  frameCountByteLen,
  firstPackageHeaderPointerByteStart,
  firstPackageHeaderPointerByteLen,
  dataByteStart,
  dataByteLen,
  checksumByteStart,
  checksumByteLen,
  aesParseConfig,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
