import { ConfidentialClientApplication } from "@azure/msal-node";

const msalConfig = {
  auth: {
    clientId: process.env.AZURE_CLIENT_ID,
    authority: `https://login.microsoftonline.com/${process.env.AZURE_TENANT_ID}`,
    clientSecret: process.env.AZURE_CLIENT_SECRET,
  }
};

export const cca = new ConfidentialClientApplication(msalConfig);

export async function getAccessToken() {
  const tokenRequest = {
    scopes: ["https://graph.microsoft.com/.default"], // app-level permissions
  };

  try {
    const response = await cca.acquireTokenByClientCredential(tokenRequest);
    return response.accessToken;
  } catch (err) {
    console.error("Failed to acquire token:", err);
    throw err;
  }
}
