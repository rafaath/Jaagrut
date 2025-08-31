import { createAuth } from "./auth";

// Create a single auth instance for the server
const auth = createAuth();

// Export the handler for the API route
export async function reactStartHandler(request: Request) {
  return auth.handler(request);
}