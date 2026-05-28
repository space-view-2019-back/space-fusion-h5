# PackageGroup


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**pkgCode** | **string** |  | [optional] [default to undefined]
**pkg** | **boolean** |  | [optional] [default to undefined]
**pkgId** | **{ [key: string]: string; }** |  | [optional] [default to undefined]
**paramList** | [**Array&lt;PackageParamGroup&gt;**](PackageParamGroup.md) |  | [optional] [default to undefined]
**customParamMap** | **{ [key: string]: Array&lt;string&gt;; }** |  | [optional] [default to undefined]

## Example

```typescript
import { PackageGroup } from './api';

const instance: PackageGroup = {
    pkgCode,
    pkg,
    pkgId,
    paramList,
    customParamMap,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
