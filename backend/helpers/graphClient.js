import { Client } from "@microsoft/microsoft-graph-client";
import { getAccessToken } from "./msalClient";
import "isomorphic-fetch";

export async function getGraphClient() {
  const token = await getAccessToken();
  return Client.init({
    authProvider: (done) => {
      done(null, token);
    }
  });
}
