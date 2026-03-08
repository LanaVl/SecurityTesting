targetScope = 'subscription'

// parameters
param location string = 'westeurope'
param serverFarmName string
param serverFarmWindowsName string
param frontendAppName string
param backendAppName string
param resourceGroupName string
param keyVaultName string

resource myResourceGroup 'Microsoft.Resources/resourceGroups@2021-04-01' = {
  name: resourceGroupName
  location: location
}


// Import the necessary modules
module serverfarm 'br/public:avm/res/web/serverfarm:0.2.0' = {
  dependsOn: [
    myResourceGroup
  ]
  name: serverFarmName
  scope: resourceGroup(resourceGroupName)
  params: {
    // Required parameters
    name: serverFarmName
    kind: 'Linux'
    location: location
    skuCapacity: 1
    skuName: 'F1'
  }
}

module serverfarmWindows 'br/public:avm/res/web/serverfarm:0.2.0' = {
  dependsOn: [
    myResourceGroup
  ]
  name: serverFarmWindowsName
  scope: resourceGroup(resourceGroupName)
  params: {
    // Required parameters
    name: serverFarmWindowsName
    kind: 'App'
    location: location
    skuCapacity: 1
    skuName: 'F1'
  }
}

module frontendApp 'br/public:avm/res/web/site:0.12.0' = {
  name: frontendAppName
  scope: resourceGroup(resourceGroupName)
  params: {
    kind: 'app'
    name: frontendAppName
    serverFarmResourceId: serverfarmWindows.outputs.resourceId
    location: location
    siteConfig: {
      appSettings: [
        {
          name: 'WEBSITES_ENABLE_APP_SERVICE_STORAGE'
          value: 'false'
        }
      ]
      ftpsState: 'FtpsOnly'
      minTlsVersion: '1.2'
    }
  }
}

module backendApp 'br/public:avm/res/web/site:0.12.0' = {
  name: backendAppName
  scope: resourceGroup(resourceGroupName)
  params: {
    // Required parameters
    kind: 'app,linux'
    name: backendAppName
    serverFarmResourceId: serverfarm.outputs.resourceId
    location: location
    siteConfig: {
      appSettings: [
        {
          name: 'WEBSITES_ENABLE_APP_SERVICE_STORAGE'
          value: 'false'
        }
      ]
      ftpsState: 'FtpsOnly'
      minTlsVersion: '1.2'
      linuxFxVersion: 'NODE|20-lts'
      appCommandLine: 'npm start'
    }
  }
}

module vault 'br/public:avm/res/key-vault/vault:0.11.0' = {
  name: keyVaultName
  scope: resourceGroup(resourceGroupName)
  params: {
    name: keyVaultName
  }
}
