import Constants from "expo-constants";
import { File } from "expo-file-system";
import { Platform } from "react-native";
import { ReceiptAnalysis, validateAnalysis } from "./receiptValidation";
// AI flow: ReceiptForm -> this upload service -> backend/index.ts -> utils/gemini.ts.
// The app knows the backend address; the secret Gemini key stays on the backend.
// On a physical phone, localhost means the phone, so use the computer LAN address
// for local testing or an HTTPS backend address for deployment.
const endpoint = process.env.EXPO_PUBLIC_RECEIPT_AI_URL;
// This flag only checks that an address exists, not that the server is reachable.
export const AI_ENABLED = Boolean(endpoint);
/** Upload a photo and return checked receipt fields; this does not save a receipt.
 * uri is the photo location, and accessToken is the signed-in Supabase session token.
 */
export async function analyzeReceipt(
  uri: string,
  accessToken?: string,
): Promise<ReceiptAnalysis> {
  if (!endpoint)
    throw new Error("Set up the receipt analysis server before enabling AI.");
  // Cancel the client request after 45 seconds. This does not guarantee that
  // work already started by the backend or Google will stop.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 45000);
  try {
    // FormData packages a file for an HTTP upload. The field name "image"
    // must match the backend multer setting: .single("image").
    const form = new FormData();
    if (Platform.OS === "web") {
      // A browser reads the photo URL into a Blob (an object holding file contents).
      const blob = await (await fetch(uri)).blob();
      form.append("image", blob, "receipt.jpg");
    } else {
      // Native Expo fetch needs a readable file, not just { uri, name, type }.
      // File exposes the photo bytes; a TypeScript "as Blob" cast cannot do that.
      // This is what prevents "Unsupported FormDataPart implementation" on iPhone.
      const file = new File(uri);
      form.append("image", file);
    }
    // Bearer identifies the user to our backend; it is not the Gemini API key.
    // Leave Content-Type unset so fetch adds the multipart boundary automatically.
    const headers: Record<string, string> = {};
    if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
    const response = await fetch(endpoint, {
      method: "POST",
      headers,
      body: form,
      signal: controller.signal,
    });
    // Reject non-JSON responses before decoding them. A preview/login page
    // at the wrong URL can otherwise cause a confusing JSON parsing failure.
    const contentType = response.headers.get("content-type") || "";
    if (
      !contentType.includes("application/json") &&
      !contentType.includes("+json")
    ) {
      throw new Error(
        "OCR server returned HTML instead of JSON. Make sure EXPO_PUBLIC_RECEIPT_AI_URL points to your deployed Cloud Run URL (not ais-dev preview).",
      );
    }
    // fetch can succeed at connecting even when the server returns an error.
    // Surface the backend message for HTTP failures such as 401, 413, or 502.
    if (!response.ok) {
      const payload = await response.json().catch(() => null);
      throw new Error(
        typeof payload?.error === "string"
          ? payload.error
          : "Receipt analysis is unavailable. Please enter the details manually.",
      );
    }
    // JSON alone is not proof of valid fields; check the returned values too.
    return validateAnalysis(await response.json());
  } catch (error) {
    if (controller.signal.aborted) {
      throw new Error(
        "Receipt scan timed out. Check that your device can reach the receipt server, then tap Re-scan with AI.",
      );
    }
    throw error;
  } finally {
    // Always remove the timer, including after a failed request.
    clearTimeout(timer);
  }
}
// Separate, currently unused alternative: ML Kit reads text on the device.
// Unlike Gemini auto-fill, this returns raw text, not structured receipt fields.
export async function recognizeReceiptText(uri: string): Promise<string> {
  if (Platform.OS === "web" || Constants.executionEnvironment === "storeClient")
    throw new Error(
      "On-device text recognition needs an Android or iOS development build. Manual entry works here.",
    );
  // Load the native module only when requested in a supported custom build.
  const { default: TextRecognition } =
    await import("@react-native-ml-kit/text-recognition");
  const result = await TextRecognition.recognize(uri);
  return result.text;
}
