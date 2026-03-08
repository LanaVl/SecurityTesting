/**
 * Azure KeyVault Helper
 * Provides method for retrieving secrets from Azure Key Vault
 */
const { SecretClient } = require("@azure/keyvault-secrets");
const { ClientSecretCredential, DefaultAzureCredential } = require("@azure/identity");

/**
 * Retrieves a secret from Azure KeyVault
 * @param {string} keyVaultName - The name of the Key Vault
 * @param {string} secretName - The name of the secret to retrieve
 * @param {Object} options - Optional authentication parameters
 * @returns {Promise<string>} The secret value
 */
async function getSecret(keyVaultName, secretName, options = {}) {
  try {
    const vaultUrl = `https://${keyVaultName}.vault.azure.net`;
    let credential;
    
    // Use DefaultAzureCredential if no specific credentials are provided
    if (options.tenantId && options.clientId && options.clientSecret) {
      credential = new ClientSecretCredential(
        options.tenantId,
        options.clientId,
        options.clientSecret
      );
    } else {
      credential = new DefaultAzureCredential();
    }
    
    const client = new SecretClient(vaultUrl, credential);
    const secret = await client.getSecret(secretName);
    return secret.value;
  } catch (err) {
    console.error(`Failed to get secret "${secretName}": ${err.message}`);
    throw err;
  }
}

module.exports = { getSecret };