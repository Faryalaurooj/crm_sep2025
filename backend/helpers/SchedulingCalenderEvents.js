import { getGraphClient } from "./graphClient";

export async function createEvent(subject, content, startDateTime, endDateTime, attendees) {
  const client = await getGraphClient();

  const event = {
    subject,
    body: { contentType: "HTML", content },
    start: { dateTime: startDateTime, timeZone: "UTC" },
    end: { dateTime: endDateTime, timeZone: "UTC" },
    attendees: attendees.map(email => ({ emailAddress: { address: email }, type: "required" })),
  };

  await client.api("/users/{userPrincipalName}/events") // replace {userPrincipalName} with signed-in user's email
    .post(event);
}
